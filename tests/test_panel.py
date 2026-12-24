"""Offline tests: history store, engine hooks, panel API and the demo mode."""
import csv
import io
import json
import time

import pytest

from igmonitortoys import demo, engine, panel
from igmonitortoys.store import Store, classify


@pytest.fixture
def store(tmp_path):
    s = Store(tmp_path / "history.db")
    yield s
    s.close()


@pytest.fixture
def client(store, tmp_path, monkeypatch):
    """A panel on the real engine, with nothing that reaches the network."""
    for name in ("log_activity", "update_web_dashboard_data", "sync_target_usernames_from_dashboard", "create_web_dashboard_app",
                 "OUTPUT_DIR", "WEB_DASHBOARD_ENABLED", "WEB_DASHBOARD_TEMPLATE_DIR", "TARGET_USERNAMES", "print_cur_ts"):
        monkeypatch.setattr(engine, name, getattr(engine, name))
    monkeypatch.setattr(engine, "WEB_DASHBOARD_DATA", {"targets": {}, "activities": [], "config": {}, "session": {"username": None, "active": False}})
    monkeypatch.setattr(engine, "start_monitoring_for_target", lambda *a, **k: True)
    monkeypatch.chdir(tmp_path)
    engine.OUTPUT_DIR = str(tmp_path / "captures")
    engine.WEB_DASHBOARD_ENABLED = True
    engine.WEB_DASHBOARD_TEMPLATE_DIR = str(panel.HERE / "templates")
    panel.attach(engine, store)
    return engine.create_web_dashboard_app().test_client()


def lists(tmp_path, user, followers, followings):
    folder = tmp_path / "captures" / user / "json"
    folder.mkdir(parents=True)
    for kind, names in (("followers", followers), ("followings", followings)):
        (folder / f"instagram_{user}_{kind}.json").write_text(json.dumps([len(names), names]))


@pytest.mark.parametrize("message, expected", [
    ("Followers changed: 10 -> 12", ("followers", "10", "12")),
    ("Bio changed: a -> b -> c", ("bio", "a", "b -> c")),
    ("New reel detected", ("reel", None, None)),
    ("New story item: Video", ("story", None, None)),
    ("Added follower: sample.name", ("gained", None, "sample.name")),
    ("Profile picture saved", None),
    ("Check completed", None),
])
def test_classify(message, expected):
    assert classify(message) == expected


def test_snapshot_keeps_changes_and_a_heartbeat(store):
    now = int(time.time())
    assert store.snapshot("a", {"followers": 5, "posts": 1}, now)
    assert not store.snapshot("a", {"followers": 5}, now + 60)
    assert store.snapshot("a", {"followers": 6}, now + 120)
    assert store.snapshot("a", {"followers": 6}, now + 120 + 7 * 3600)
    assert not store.snapshot("a", {"status": "Waiting"}, now + 10**6)
    assert [(s["followers"], s["posts"]) for s in store.snapshots("a")] == [(5, 1), (6, 1), (6, 1)]


def test_search_treats_wildcards_as_text(store):
    store.event("a", "Bio changed: 100% -> x")
    store.event("a", "Bio changed: 1000 -> x")
    assert store.events(q="100%")[1] == 1


def test_engine_activity_becomes_history(client, store):
    client.post("/api/targets", json={"username": "https://www.instagram.com/Some.One/"})
    engine.log_activity("New post detected", user="some.one", level="update", details={"url": "https://www.instagram.com/p/x/"})
    engine.log_activity("Check completed", user="some.one")
    engine.update_ui_data(targets={"some.one": {"followers": 9, "following": 1, "posts": 2, "reels": 0, "is_private": True}})
    d = client.get("/api/x/target/some.one").get_json()
    assert [e["kind"] for e in d["events"]] == ["post"]
    assert d["events"][0]["url"].endswith("/p/x/")
    assert d["snapshots"][0]["followers"] == 9 and d["snapshots"][0]["is_private"] == 1


def test_targets_survive_a_restart(client, store):
    client.post("/api/targets", json={"username": "kept"})
    store.snapshot("kept", {"followers": 77, "posts": 3})
    engine.WEB_DASHBOARD_DATA["targets"].clear()
    panel.restore_targets(engine, store)
    assert engine.WEB_DASHBOARD_DATA["targets"]["kept"]["followers"] == 77
    client.delete("/api/targets/kept", json={})
    assert store.targets() == []


def test_history_failure_does_not_stop_the_engine(client, store, monkeypatch):
    monkeypatch.setattr(store, "event", lambda *a, **k: 1 / 0)
    engine.log_activity("New post detected", user="x")


def test_compare(client, store, tmp_path):
    for u in ("a", "b", "c"):
        client.post("/api/targets", json={"username": u})
    lists(tmp_path, "a", ["x", "y", "b"], ["b", "q"])
    lists(tmp_path, "b", ["y", "z"], ["q"])
    d = client.get("/api/x/compare?a=a&b=b").get_json()
    assert d["followers"]["names"] == ["y"] and d["followers"]["union"] == 4
    assert d["following"]["names"] == ["q"]
    assert d["a_follows_b"] and not d["b_follows_a"]
    assert client.get("/api/x/compare?a=a&b=c").get_json() == {"available": False, "missing": ["c"]}
    assert client.get("/api/x/compare?a=a&b=a").status_code == 400
    assert client.get("/api/x/compare?a=a&b=stranger").status_code == 404


def test_exports_escape_hostile_text(client, store):
    client.post("/api/targets", json={"username": "a"})
    store.event("a", "Bio changed: old -> <script>alert(1)</script>")
    store.event("a", "Bio changed: old -> =cmd()")
    page = client.get("/api/x/export?format=html").get_data(as_text=True)
    assert "<script>" not in page and "&lt;script&gt;" in page
    rows = list(csv.DictReader(io.StringIO(client.get("/api/x/export?format=csv").get_data(as_text=True))))
    assert not any(r["new"].startswith("=") for r in rows)
    assert len(client.get("/api/x/export?format=json").get_json()["events"]) == 2
    assert client.get("/api/x/export?format=exe").status_code == 400


def test_panel_refuses_other_sites(client):
    assert client.get("/api/x/overview", headers={"Host": "evil.example"}).status_code == 403
    assert client.post("/api/x/note", json={}, headers={"Origin": "https://evil.example"}).status_code == 403
    assert client.delete("/api/x/history/a", headers={"Sec-Fetch-Site": "cross-site"}, json={}).status_code == 403
    assert client.get("/api/x/avatar/..%2F..%2Fetc").status_code in (400, 404)


def test_saved_settings_do_not_start_monitoring(client, tmp_path):
    client.post("/api/targets", json={"username": "a"})
    assert client.post("/api/settings", json={"check_interval": 7200}).get_json()["success"]
    assert client.post("/api/x/save-settings", json={}).get_json()["success"]
    saved = {}
    exec((tmp_path / panel.CONFIG_NAME).read_text(), saved)
    assert saved["INSTA_CHECK_INTERVAL"] == 7200 and saved["TARGET_USERNAMES"] == []


def test_demo_data_is_obviously_made_up(store, tmp_path):
    demo.seed(store, tmp_path)
    assert all(t["username"].startswith("demo_") for t in store.targets())
    rows, total = store.events(limit=10**6)
    assert total > 200
    assert all((r["new"] or r["old"]).startswith("sample_") for r in rows if r["kind"] in ("gained", "lost", "followed"))
    assert max(r["ts"] for r in rows) <= time.time()


@pytest.mark.parametrize("raw, expected", [
    ("abc%3Adef", {"sessionid": "abc%3Adef"}),
    ("sessionid=abc; ds_user_id=42; csrftoken=x_y; other=1", {"sessionid": "abc", "ds_user_id": "42", "csrftoken": "x_y"}),
    ('[{"name": "sessionid", "value": "s1"}, {"name": "mid", "value": "m"}]', {"sessionid": "s1", "mid": "m"}),
    ("sessionid=bad value\r\nX: 1", {}),
    ("[not json", {}),
    (None, {}),
])
def test_cookie_formats(raw, expected):
    assert panel.parse_cookies(raw) == expected


def fake_bot(monkeypatch, user="research_acct"):
    saved = {}
    monkeypatch.setattr(engine, "save_checked_browser_session", lambda bot: saved.setdefault("user", user))
    for name in ("notify_session_refresh", "resume_recovered_account_targets"):
        monkeypatch.setattr(engine, name, lambda *a, **k: None)
    monkeypatch.setattr(engine, "SESSION_USERNAME", None)
    monkeypatch.setattr(engine, "SKIP_SESSION", True)
    return saved


def test_cookie_login(client, monkeypatch, tmp_path):
    saved = fake_bot(monkeypatch)
    r = client.post("/api/x/login/cookie", json={"cookie": "sessionid=abc; csrftoken=t"})
    assert r.get_json() == {"success": True, "username": "research_acct"} and saved
    assert engine.SESSION_USERNAME == "research_acct" and engine.SKIP_SESSION is False
    assert engine.WEB_DASHBOARD_DATA["session"]["active"]
    assert (tmp_path / panel.CONFIG_NAME).stat().st_mode & 0o077 == 0
    assert client.post("/api/x/login/cookie", json={"cookie": "csrftoken=t"}).status_code == 400


class Bot:
    def __init__(self, error=None):
        self.error, self.code = error, None

    def login(self, user, password):
        if self.error:
            raise self.error

    def two_factor_login(self, code):
        self.code = code


def test_password_login_with_two_factor(client, monkeypatch):
    fake_bot(monkeypatch)
    bot = Bot(engine.instaloader.exceptions.TwoFactorAuthRequiredException("2fa"))
    monkeypatch.setattr(engine, "instaloader_client", lambda **k: bot)
    r = client.post("/api/x/login/password", json={"username": "Research_Acct", "password": "pw"})
    assert r.get_json()["need_code"]
    assert client.post("/api/x/login/code", json={"username": "research_acct", "code": "12"}).status_code == 400
    r = client.post("/api/x/login/code", json={"username": "research_acct", "code": "123 456"})
    assert r.get_json()["success"] and bot.code == "123456"
    assert client.post("/api/x/login/code", json={"username": "research_acct", "code": "123456"}).status_code == 410


def test_password_login_errors(client, monkeypatch):
    fake_bot(monkeypatch)
    monkeypatch.setattr(engine, "instaloader_client", lambda **k: Bot(engine.instaloader.exceptions.BadCredentialsException("no")))
    assert client.post("/api/x/login/password", json={"username": "a_b", "password": "x"}).status_code == 401
    assert client.post("/api/x/login/password", json={"username": "a_b"}).status_code == 400
    assert engine.SESSION_USERNAME is None

