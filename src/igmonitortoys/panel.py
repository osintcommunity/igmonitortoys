"""Connects the monitoring engine to the history store and adds the panel's own API."""
import csv
import html
import io
import json
import re
import time
from datetime import datetime
from pathlib import Path

from . import __version__

HERE = Path(__file__).parent
CONFIG_NAME = "igmonitortoys.conf"
CONTENT = ("post", "reel", "story")
AUDIENCE = ("followers", "following")
PROFILE = ("bio", "photo", "visibility")
LABELS = {
    "post": "New post", "reel": "New reel", "story": "Story", "followers": "Followers", "gained": "New follower",
    "lost": "Lost follower", "following": "Following", "followed": "Started following", "unfollowed": "Unfollowed",
    "posts": "Post count", "bio": "Bio", "photo": "Profile photo", "visibility": "Visibility", "error": "Error",
}
LIST_LIMIT = 200


def attach(engine, store):
    """Record what the engine reports. The engine looks these functions up at call time, so wrapping is enough."""
    state = {"restored": False}
    log_activity, update_data, sync = engine.log_activity, engine.update_web_dashboard_data, engine.sync_target_usernames_from_dashboard

    def keep(fn, *args, **kw):
        try:
            fn(*args, **kw)
        except Exception as exc:  # noqa: BLE001  history must never stop the monitoring
            engine.debug_print("History write failed", error=str(exc))

    def logged(message, user=None, level="system", details=None, to_web=True):
        log_activity(message, user=user, level=level, details=details, to_web=to_web)
        if user:
            keep(store.event, user, str(message), url=(details or {}).get("url"))

    def updated(targets=None, **kw):
        update_data(targets=targets, **kw)
        for user, data in (targets or {}).items():
            if isinstance(data, dict):
                keep(store.snapshot, user, data)
                if isinstance(data.get("new_update"), dict):
                    keep(store.media, user, data["new_update"])

    def synced():
        sync()
        # Until the saved targets are restored, the engine's list is only its empty start-up state
        if state["restored"]:
            keep(store.sync_targets, list(engine.TARGET_USERNAMES))

    engine.log_activity = logged
    engine.update_web_dashboard_data = updated
    engine.sync_target_usernames_from_dashboard = synced

    create = engine.create_web_dashboard_app

    def create_app():
        app = create()
        if app is not None:
            restore_targets(engine, store)
            state["restored"] = True
            engine.sync_target_usernames_from_dashboard()
            register(app, engine, store)
        return app

    engine.create_web_dashboard_app = create_app


def restore_targets(engine, store):
    with engine.WEB_DASHBOARD_DATA_LOCK:
        live = engine.WEB_DASHBOARD_DATA["targets"]
        for row in store.targets():
            if row["username"] in live:
                continue
            last = (store.snapshots(row["username"]) or [{}])[-1]
            live[row["username"]] = {
                "followers": last.get("followers"), "following": last.get("following"), "posts": last.get("posts"),
                "reels": last.get("reels"), "is_private": bool(last["is_private"]) if last.get("is_private") is not None else None,
                "status": "Stopped", "last_checked": None, "last_checked_ts": last.get("ts"),
            }


def day_key(ts):
    return datetime.fromtimestamp(ts).strftime("%Y-%m-%d")


def change(rows, key, since):
    """Difference between the newest value and the last one known before `since` (or the first after it)."""
    vals = [(r["ts"], r[key]) for r in rows if r[key] is not None]
    if not vals:
        return None
    before = [v for ts, v in vals if ts <= since]
    return vals[-1][1] - (before[-1] if before else vals[0][1])


def follow_lists(engine, user):
    """Newest saved follower and following lists of a target, or None where nothing usable is saved."""
    out = []
    for i in (0, 1):
        best, best_time = None, -1.0
        for pair in engine.get_follow_list_path_candidates(user, True):
            _count, names, status = engine.load_saved_follow_list(pair[i])
            mtime = engine._follow_list_mtime(pair[i]) or 0.0
            if status == "ok" and mtime > best_time:
                best, best_time = names, mtime
        out.append(best)
    return out


def avatar_file(engine, user):
    base = Path(engine.OUTPUT_DIR or ".")
    name = f"instagram_{user}_profile_pic"
    for folder in (base / user / "images", base / "images", base / user, base):
        path = folder / (name + ".jpg")
        if path.is_file():
            return path.resolve()
    return None


def register(app, engine, store):
    from flask import Response, jsonify, request, send_file

    def fail(message, code=400):
        return jsonify({"success": False, "error": message}), code

    def username(value):
        return engine.normalize_instagram_username(value)

    def number(name, default, low, high):
        try:
            return max(low, min(high, int(request.args.get(name, default))))
        except ValueError:
            return default

    @app.errorhandler(ValueError)
    def bad_value(exc):
        return fail(engine.sanitize_dashboard_error_text(exc))

    @app.after_request
    def headers(resp):
        resp.headers.setdefault("X-Content-Type-Options", "nosniff")
        resp.headers.setdefault("X-Frame-Options", "DENY")
        resp.headers.setdefault("Referrer-Policy", "no-referrer")
        resp.headers.setdefault("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
        return resp

    def item(row):
        path = row.pop("file_path")
        row["thumb"] = None
        if path and Path(path).is_file():
            row["video"] = path.lower().endswith(".mp4")
            row["thumb"] = engine.register_dashboard_media_file(path)
        return row

    @app.get("/api/x/ping")
    def ping():
        return jsonify({"app": "igmonitortoys", "version": __version__, "demo": bool(app.config.get("DEMO"))})

    @app.get("/api/x/overview")
    def overview():
        days = number("days", 14, 7, 90)
        now = int(time.time())
        since = now - days * 86400
        midnight = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
        # Noon steps keep one key per day across clock changes
        keys = [day_key(midnight + 43200 - 86400 * i) for i in range(days - 1, -1, -1)]
        series = {k: {"day": k, "content": 0, "audience": 0, "profile": 0} for k in keys}
        rows, _ = store.events(since=since, limit=100000)
        day_ago, changes24 = now - 86400, 0
        for ev in rows:
            group = "content" if ev["kind"] in CONTENT else "audience" if ev["kind"] in AUDIENCE else "profile" if ev["kind"] in PROFILE else None
            if group is None:
                continue
            changes24 += ev["ts"] >= day_ago
            bucket = series.get(day_key(ev["ts"]))
            if bucket:
                bucket[group] += 1
        targets = []
        for row in store.targets():
            snaps = store.snapshots(row["username"])
            points = [s["followers"] for s in snaps if s["ts"] >= since and s["followers"] is not None]
            step = max(1, len(points) // 40)
            targets.append({"username": row["username"], "note": row["note"], "added": row["added"],
                            "spark": points[::step] + (points[-1:] if points and (len(points) - 1) % step else []),
                            "d1": change(snaps, "followers", day_ago), "d7": change(snaps, "followers", now - 7 * 86400)})
        latest, _ = store.events(kinds=[k for k in LABELS if k not in ("gained", "lost", "followed", "unfollowed", "error")], limit=9)
        return jsonify({"series": list(series.values()), "changes24": changes24, "targets": targets, "events": latest,
                        "content": sum(s["content"] for s in series.values()), "days": days,
                        "media": [item(m) for m in store.media_items(limit=6)]})

    @app.get("/api/x/target/<name>")
    def target(name):
        user = username(name)
        now = int(time.time())
        info = next((t for t in store.targets() if t["username"] == user), None)
        if info is None:
            return fail("This account is not in your target list.", 404)
        snaps = store.snapshots(user)
        events, total = store.events(username=user, limit=60)
        media = store.media_items(user, 500)
        hours = [0] * 24
        for m in media:
            hours[datetime.fromtimestamp(m["ts"]).hour] += 1
        return jsonify({"target": info, "snapshots": snaps, "events": events, "events_total": total, "hours": hours,
                        "media": [item(m) for m in media[:24]],
                        "change": {k: {"d1": change(snaps, k, now - 86400), "d7": change(snaps, k, now - 7 * 86400), "d30": change(snaps, k, now - 30 * 86400)}
                                   for k in ("followers", "following", "posts")}})

    @app.get("/api/x/events")
    def events():
        kinds = [k for k in request.args.get("kinds", "").split(",") if k in LABELS]
        user = request.args.get("user", "")
        rows, total = store.events(username=username(user) if user else "", kinds=kinds, q=request.args.get("q", "").strip()[:100],
                                   limit=number("limit", 50, 1, 200), offset=number("offset", 0, 0, 10**7))
        return jsonify({"events": rows, "total": total})

    @app.get("/api/x/media")
    def media():
        user = request.args.get("user", "")
        return jsonify({"media": [item(m) for m in store.media_items(username(user) if user else "", number("limit", 60, 1, 200))]})

    @app.get("/api/x/compare")
    def compare():
        a, b = username(request.args.get("a", "")), username(request.args.get("b", ""))
        known = {t["username"] for t in store.targets()}
        if a == b:
            return fail("Pick two different accounts.")
        if not {a, b} <= known:
            return fail("Both accounts must be in your target list.", 404)
        (a_in, a_out), (b_in, b_out) = follow_lists(engine, a), follow_lists(engine, b)
        missing = [u for u, lists in ((a, (a_in, a_out)), (b, (b_in, b_out))) if None in lists]
        if missing:
            return jsonify({"available": False, "missing": missing})

        def shared(x, y):
            both = sorted(x & y)
            return {"count": len(both), "names": both[:LIST_LIMIT], "union": len(x | y), "a": len(x), "b": len(y)}
        return jsonify({"available": True, "followers": shared(a_in, b_in), "following": shared(a_out, b_out),
                        "a_follows_b": b in a_out, "b_follows_a": a in b_out})

    @app.get("/api/x/avatar/<name>")
    def avatar(name):
        path = avatar_file(engine, username(name))
        return send_file(path, max_age=300) if path else ("", 404)

    @app.post("/api/x/note")
    def note():
        body = request.get_json(silent=True) or {}
        if not isinstance(body, dict) or not isinstance(body.get("note"), str):
            return fail("A note must be text.")
        ok = store.set_note(username(body.get("username", "")), body["note"].strip()[:2000])
        return jsonify({"success": True}) if ok else fail("This account is not in your target list.", 404)

    @app.delete("/api/x/history/<name>")
    def purge(name):
        store.purge(username(name))
        return jsonify({"success": True})

    def save_config():
        # Targets live in the history file, so a saved config never starts monitoring by itself
        text = engine.generate_config_with_current_values({**vars(engine), "TARGET_USERNAMES": [], "WEB_DASHBOARD_TEMPLATE_DIR": ""})
        path = Path.cwd() / CONFIG_NAME
        path.write_text(text, encoding="utf-8")
        path.chmod(0o600)
        return path

    @app.post("/api/x/save-settings")
    def save_settings():
        return jsonify({"success": True, "path": str(save_config())})

    # ---- sign-in: password (with two-factor), cookie, or saved browser session
    pending = {}

    def client():
        return engine.instaloader_client(user_agent=engine.USER_AGENT, max_connection_attempts=1, request_timeout=30, sleep=False)

    def signed_in(bot, method):
        try:
            user = engine.save_checked_browser_session(bot)
        except engine.CookieImportError as exc:
            return fail(engine.sanitize_dashboard_error_text(exc))
        except Exception as exc:  # noqa: BLE001  network or Instagram errors go back to the form
            return login_error(exc)
        if not user:
            return fail("Instagram did not accept this login. Check it and try again.")
        user = username(user)
        engine.SESSION_USERNAME, engine.SKIP_SESSION = user, False
        with engine.WEB_DASHBOARD_DATA_LOCK:
            engine.WEB_DASHBOARD_DATA["session"] = {"username": user, "active": True, "method": method}
        engine.log_activity(f"Signed in to Instagram ({method})")
        engine.notify_session_refresh()
        engine.resume_recovered_account_targets()
        try:
            save_config()
        except OSError as exc:
            engine.debug_print("Config save after sign-in failed", error=str(exc))
        return jsonify({"success": True, "username": user})

    def login_error(exc):
        text = str(exc)
        if isinstance(exc, engine.instaloader.exceptions.BadCredentialsException):
            return fail("Wrong username or password.", 401)
        if "checkpoint" in text.lower() or "challenge" in text.lower():
            return fail("Instagram wants to confirm this sign-in. Open instagram.com in a browser, approve it, then try again, or use the cookie method.", 403)
        return fail(engine.sanitize_dashboard_error_text(exc) or "Sign-in failed.", 400)

    @app.post("/api/x/login/password")
    def login_password():
        body = request.get_json(silent=True) or {}
        user, password = username(str(body.get("username", ""))), body.get("password")
        if not isinstance(password, str) or not password:
            return fail("Enter the password.")
        bot = client()
        try:
            bot.login(user, password)
        except engine.instaloader.exceptions.TwoFactorAuthRequiredException:
            pending.clear()
            pending[user] = (bot, time.time())
            return jsonify({"success": True, "need_code": True, "username": user})
        except Exception as exc:  # noqa: BLE001  every failure is reported to the form
            return login_error(exc)
        return signed_in(bot, "password")

    @app.post("/api/x/login/code")
    def login_code():
        body = request.get_json(silent=True) or {}
        user, code = username(str(body.get("username", ""))), re.sub(r"\s", "", str(body.get("code", "")))
        bot, started = pending.get(user, (None, 0))
        if bot is None or time.time() - started > 600:
            pending.pop(user, None)
            return fail("The sign-in expired. Enter the password again.", 410)
        if not re.fullmatch(r"\d{6,8}", code):
            return fail("Enter the 6-digit code from your authenticator app or SMS.")
        try:
            bot.two_factor_login(code)
        except Exception as exc:  # noqa: BLE001
            return login_error(exc)
        pending.pop(user, None)
        return signed_in(bot, "password")

    @app.post("/api/x/login/cookie")
    def login_cookie():
        body = request.get_json(silent=True) or {}
        cookies = parse_cookies(body.get("cookie"))
        if not cookies.get("sessionid"):
            return fail("No sessionid found. Paste the sessionid value or the whole Cookie header.")
        bot = client()
        for name, value in cookies.items():
            bot.context._session.cookies.set(name, value, domain=".instagram.com", path="/")
        return signed_in(bot, "cookie")

    @app.get("/api/x/export")
    def export():
        user = request.args.get("user", "")
        user = username(user) if user else ""
        fmt = request.args.get("format", "html")
        stamp = datetime.now().strftime("%Y%m%d-%H%M")
        name = f"igmonitortoys-{user or 'all'}-{stamp}.{fmt}"
        rows, _ = store.events(username=user, limit=100000)
        if fmt == "csv":
            buf = io.StringIO()
            out = csv.writer(buf)
            out.writerow(["date", "account", "type", "message", "old", "new", "url"])
            safe = engine.escape_csv_formula
            for e in rows:
                out.writerow([datetime.fromtimestamp(e["ts"]).isoformat(" "), *(safe(e[k] or "") for k in ("username", "kind", "message", "old", "new", "url"))])
            body, mime = buf.getvalue(), "text/csv"
        elif fmt == "json":
            users = [t for t in store.targets() if not user or t["username"] == user]
            for t in users:
                t["snapshots"] = store.snapshots(t["username"])
            body, mime = json.dumps({"tool": f"IG Monitor Toys {__version__}", "exported": datetime.now().isoformat(timespec="seconds"),
                                     "demo": bool(app.config.get("DEMO")), "targets": users, "events": rows}, ensure_ascii=False, indent=2), "application/json"
        elif fmt == "html":
            body, mime = report(store, user, rows, bool(app.config.get("DEMO"))), "text/html"
        else:
            return fail("Unknown export format.")
        resp = Response(body, mimetype=mime)
        if fmt != "html" or request.args.get("download"):
            resp.headers["Content-Disposition"] = f'attachment; filename="{name}"'
        return resp


COOKIE_NAMES = ("sessionid", "ds_user_id", "csrftoken", "mid", "ig_did", "rur", "datr")


def parse_cookies(raw):
    """Read a sessionid value, a Cookie header, or a browser extension's JSON export."""
    if isinstance(raw, str):
        raw = raw.strip()
        if raw.startswith("["):
            try:
                raw = json.loads(raw)
            except ValueError:
                return {}
    if isinstance(raw, list):
        pairs = [(c.get("name"), c.get("value")) for c in raw if isinstance(c, dict)]
    elif isinstance(raw, str) and "=" in raw:
        pairs = [part.strip().split("=", 1) for part in raw.split(";") if "=" in part]
    elif isinstance(raw, str):
        pairs = [("sessionid", raw)]
    else:
        return {}
    out = {}
    for name, value in pairs:
        name, value = str(name or "").strip(), str(value or "").strip().strip('"')
        # Only Instagram's own cookie names, and only characters a cookie value may hold
        if name in COOKIE_NAMES and value and re.fullmatch(r"[A-Za-z0-9%:._\-]{1,512}", value):
            out[name] = value
    return out


def chart_svg(points, width=720, height=150):
    if len(points) < 2:
        return ""
    t0, t1 = points[0][0], points[-1][0]
    low, high = min(v for _, v in points), max(v for _, v in points)
    span, room = max(1, t1 - t0), max(1, high - low)
    path = " ".join(f"{(t - t0) / span * width:.1f},{height - 8 - (v - low) / room * (height - 16):.1f}" for t, v in points)
    return (f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="Followers over time"><polyline points="{path}" fill="none" stroke="#1b45c9" stroke-width="2.5"/></svg>'
            f'<div class="ax"><span>{day_key(t0)}</span><span>{low:,} to {high:,} followers</span><span>{day_key(t1)}</span></div>')


def report(store, user, rows, demo):
    e = html.escape
    parts = []
    for t in store.targets():
        if user and t["username"] != user:
            continue
        snaps = store.snapshots(t["username"])
        last = snaps[-1] if snaps else {}
        cells = "".join(f"<div><span>{label}</span><b>{format(last[k], ',') if last.get(k) is not None else 'n/a'}</b></div>"
                        for k, label in (("followers", "Followers"), ("following", "Following"), ("posts", "Posts")))
        week = change(snaps, "followers", int(time.time()) - 7 * 86400)
        cells += f"<div><span>Followers, 7 days</span><b>{'n/a' if week is None else format(week, '+,')}</b></div>"
        parts.append(f"<section><h2>@{e(t['username'])}</h2>" + (f"<p>{e(t['note'])}</p>" if t["note"] else "") + f'<div class="k">{cells}</div>'
                     + chart_svg([(s["ts"], s["followers"]) for s in snaps if s["followers"] is not None]) + "</section>")
    shown = rows[:1000]

    def message(ev):
        url = ev["url"] or ""
        link = f' <a href="{e(url)}" rel="noreferrer">open</a>' if re.match(r"https://www\.instagram\.com/", url) else ""
        return e(ev["message"]) + link
    table = "".join(f"<tr><td>{datetime.fromtimestamp(ev['ts']):%Y-%m-%d %H:%M}</td><td>@{e(ev['username'])}</td><td>{e(LABELS.get(ev['kind'], ev['kind']))}</td><td>{message(ev)}</td></tr>" for ev in shown)
    more = f"<p>Showing the newest {len(shown):,} of {len(rows):,} changes. The CSV and JSON exports hold all of them.</p>" if len(rows) > len(shown) else ""
    title = f"@{user}" if user else "All accounts"
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>IG Monitor Toys report: {e(title)}</title><style>
body{{font:14px/1.5 'IBM Plex Sans',system-ui,sans-serif;color:#14203f;max-width:1040px;margin:0 auto;padding:36px 28px}}
h1{{font-size:26px;margin:0}}h2{{font-size:18px;margin:0 0 8px}}header{{border-bottom:3px solid #ff8b1f;padding-bottom:14px;margin-bottom:24px}}
header p{{margin:4px 0 0;color:#55648a}}section{{border:1px solid #d9e0f0;border-radius:10px;padding:18px;margin-bottom:16px;break-inside:avoid}}
.k{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:10px 0 14px}}.k span{{display:block;color:#55648a;font-size:12px}}.k b{{font-size:20px}}
svg{{width:100%;height:auto;display:block}}.ax{{display:flex;justify-content:space-between;color:#55648a;font-size:12px}}
table{{width:100%;border-collapse:collapse;margin-top:10px}}th,td{{text-align:left;padding:7px 8px;border-bottom:1px solid #e3e8f4;vertical-align:top;overflow-wrap:anywhere}}
td:first-child{{white-space:nowrap}}th{{color:#55648a;font-weight:500}}a{{color:#1b45c9}}.demo{{background:#fff1e0;border:1px solid #ffc588;padding:8px 12px;border-radius:8px}}
</style></head><body><header><h1>{e(title)}</h1><p>IG Monitor Toys report, {datetime.now():%Y-%m-%d %H:%M}. Powered by OSINT Community.</p></header>
{'<p class="demo">Demo data. These accounts and numbers are made up.</p>' if demo else ''}{''.join(parts)}
<h2>Detected changes</h2>{more}<table><thead><tr><th>Date</th><th>Account</th><th>Type</th><th>Change</th></tr></thead><tbody>{table}</tbody></table></body></html>"""
