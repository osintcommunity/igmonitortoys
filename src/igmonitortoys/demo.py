"""Demo mode: made-up accounts and history, no requests to Instagram."""
import json
import random
import shutil
import tempfile
import threading
import time
from datetime import datetime
from pathlib import Path

DAY = 86400
#        name              followers  per day  following posts reels  note
ACCOUNTS = [
    ("demo_newsroom", 184200, 310, 412, 2310, 540, "Regional news desk. Watch for deleted or edited stories."),
    ("demo_transit", 52740, 45, 96, 1180, 72, "City transport operator. Service notices show up here first."),
    ("demo_festival", 23910, 420, 288, 640, 133, "Event organiser. Follower spike after the line-up post."),
    ("demo_museum", 76350, 60, 501, 1932, 210, ""),
    ("demo_airline", 318400, -95, 58, 2875, 388, "Brand account. Impersonators copy this profile photo."),
    ("demo_charity", 12480, 28, 735, 418, 46, ""),
]
CAPTIONS = ["Doors open at 10.", "Line 4 is back on schedule.", "New season, new gallery.", "Thank you to every volunteer.",
            "Tickets are live.", "Morning edition.", "Behind the scenes.", "Weather update for the coast.", "See you on Saturday."]
BIOS = [("Open daily 10:00-18:00", "Winter hours 11:00-17:00"), ("Official account", "Official account. We never DM for payment."),
        ("News from the coast", "News from the coast, 24/7")]
PHOTOS = Path(__file__).parent / "demo_media"
# Avatar first, then the account's own photos; every account also draws from SHARED
POOLS = {
    "demo_newsroom": [188, 122, 163, 164, 16],
    "demo_transit": [155, 182, 17, 122],
    "demo_festival": [158, 117, 174, 110],
    "demo_museum": [142, 134, 136, 164],
    "demo_airline": [10, 130, 174, 14, 162],
    "demo_charity": [106, 152, 102, 170],
}
SHARED = [15, 116, 118, 124, 128, 165, 168, 176, 179]


def photo(number):
    return PHOTOS / f"p{number}.jpg"


def seed(store, out_dir, now=None, days=45):
    rng = random.Random(11)
    now = int(now or time.time())
    people = [f"sample_{i:04d}" for i in range(1400)]
    for index, (name, followers, slope, following, posts, reels, note) in enumerate(ACCOUNTS):
        pool, deck = POOLS[name], []
        images, lists = out_dir / name / "images", out_dir / name / "json"
        images.mkdir(parents=True)
        lists.mkdir(parents=True)
        shutil.copyfile(photo(pool[0]), images / f"instagram_{name}_profile_pic.jpg")
        start = now - days * DAY
        store.add_target(name, start, note)
        count = followers - slope * days
        posted, reeled = posts - days, reels - days // 5
        for step in range(days * 4 + 1):
            ts = start + step * DAY // 4 - 600
            bump = 1.0
            if name == "demo_festival" and days * 4 - 48 <= step <= days * 4 - 36:
                bump = 7.0
            old = count
            count += round(slope / 4 * bump + rng.gauss(0, max(3, abs(slope) / 5)))
            store.snapshot(name, {"followers": count, "following": following, "posts": posted, "reels": reeled, "is_private": False}, ts)
            if step % 4 == index % 4 and step:
                store.event(name, f"Followers changed: {old} -> {count}", ts=ts)
            hour = datetime.fromtimestamp(ts).hour
            if rng.random() < (.34 if 8 <= hour <= 21 else .05):
                kind = rng.choices(("Post", "Reel", "Story Image"), (5, 2, 4))[0]
                when = ts + rng.randint(0, 5 * 3600)
                if when > now - 900:
                    continue
                path = images / f"{kind.split()[0].lower()}_{when}.jpg"
                if not deck:
                    # Deal the account's own photos and its share of SHARED in turn, so no two accounts post the same photo
                    deck = pool[1:] + SHARED[index::len(ACCOUNTS)]
                    rng.shuffle(deck)
                shutil.copyfile(photo(deck.pop()), path)
                store.media(name, {"type": kind, "timestamp_ts": when, "caption": rng.choice(CAPTIONS), "file_path": str(path)})
                if kind == "Story Image":
                    store.event(name, "New story detected", ts=when)
                else:
                    store.event(name, f"New {kind.lower()} detected", ts=when)
                    posted += kind == "Post"
                    reeled += kind == "Reel"
        pool = rng.sample(people, 620 + index * 30)
        followed = rng.sample(people, 190 + index * 25)
        for kind, names, total in (("followers", pool, len(pool)), ("followings", followed, len(followed))):
            (lists / f"instagram_{name}_{kind}.json").write_text(json.dumps([total, sorted(names)]))
        for _ in range(9):
            who, when = rng.choice(people), now - rng.randint(1800, 12 * DAY)
            store.event(name, rng.choice((f"Added follower: {who}", f"Removed follower: {who}", f"Added following: {who}")), ts=when)
    for name, (old, new), ago in (("demo_museum", BIOS[0], 5), ("demo_airline", BIOS[1], 2.2), ("demo_newsroom", BIOS[2], 9)):
        store.event(name, f"Bio changed: {old} -> {new}", ts=now - int(ago * DAY))
    store.event("demo_airline", "Profile picture changed", ts=now - int(2.1 * DAY))
    store.event("demo_charity", "Visibility changed: public", ts=now - 7 * DAY)


def simulate(engine, store):
    """Stand-in for the monitor: same states and events, no network."""
    rng = random.Random()

    def check(user):
        last = store.snapshots(user)[-1:] or [{"followers": 1000, "following": 100, "posts": 10, "reels": 1}]
        new = last[0]["followers"] + rng.randint(3, 40)
        engine.update_ui_data(targets={user: {"status": "Checking"}})
        with engine.WEB_DASHBOARD_DATA_LOCK:
            engine.WEB_DASHBOARD_DATA["check_count"] = engine.WEB_DASHBOARD_DATA.get("check_count", 0) + 1
        time.sleep(1.2)
        engine.log_activity(f"Followers changed: {last[0]['followers']} -> {new}", user=user, level="update")
        engine.update_ui_data(targets={user: {**{k: last[0][k] for k in ("following", "posts", "reels")}, "followers": new, "status": "Waiting", "is_private": False}})
        now = time.time()
        engine.update_ui_data(targets={user: {"last_checked_ts": now, "next_check_ts": now + 5400}})

    def runner(user, stop, recheck):
        engine.log_activity("Started monitoring", user=user)
        check(user)
        while not stop.is_set():
            if recheck.wait(1):
                recheck.clear()
                check(user)
        with engine.WEB_DASHBOARD_DATA_LOCK:
            engine.WEB_DASHBOARD_RECHECK_EVENTS.pop(user, None)

    def start(username, *_args, **_kw):
        with engine.WEB_DASHBOARD_MONITOR_LOCK:
            thread = engine.WEB_DASHBOARD_MONITOR_THREADS.get(username)
            if thread is not None and thread.is_alive():
                return False
            stop, recheck = threading.Event(), threading.Event()
            thread = threading.Thread(target=runner, args=(username, stop, recheck), daemon=True)
            engine.WEB_DASHBOARD_STOP_EVENTS[username] = stop
            engine.WEB_DASHBOARD_RECHECK_EVENTS[username] = recheck
            engine.WEB_DASHBOARD_MONITOR_THREADS[username] = thread
            thread.start()
        return True

    def start_all():
        with engine.WEB_DASHBOARD_DATA_LOCK:
            names = list(engine.WEB_DASHBOARD_DATA["targets"])
        for name in names:
            start(name)

    def recheck_all():
        with engine.WEB_DASHBOARD_DATA_LOCK:
            events = list(engine.WEB_DASHBOARD_RECHECK_EVENTS.values())
        for event in events:
            event.set()
        return bool(events)

    engine.start_monitoring_for_target = start
    engine.start_all_monitoring = start_all
    engine.recheck_all_targets = recheck_all


def build(engine):
    """Return (app, store, folder) for a demo panel. Everything lives in a temporary folder."""
    from . import panel
    from .store import Store

    folder = tempfile.TemporaryDirectory(prefix="igmonitortoys-demo-")
    out = Path(folder.name) / "captures"
    out.mkdir()
    store = Store(Path(folder.name) / "history.db")
    seed(store, out)
    engine.OUTPUT_DIR = str(out)
    engine.WEB_DASHBOARD_ENABLED = True
    engine.WEB_DASHBOARD_TEMPLATE_DIR = str(panel.HERE / "templates")
    engine.WEB_DASHBOARD_DATA["start_time"] = datetime.now()
    # Demo runs never print to the terminal log or touch a real session
    engine.print_cur_ts = lambda *a, **k: None
    panel.attach(engine, store)
    simulate(engine, store)
    app = engine.create_web_dashboard_app()
    app.config["DEMO"] = True

    from flask import jsonify, request
    blocked = ("/api/session", "/api/test-", "/api/generate-config", "/api/x/save-settings", "/api/x/login")

    @app.before_request
    def no_real_world():
        # Listing browser profiles or sending mail would touch the real machine
        if request.path.startswith(blocked) and request.path != "/api/session":
            return jsonify({"success": False, "error": "Not available in demo mode."}), 400
        if request.path == "/api/session" and request.method == "POST":
            return jsonify({"success": False, "error": "Not available in demo mode."}), 400
        return None

    engine.start_all_monitoring()
    return app, store, folder
