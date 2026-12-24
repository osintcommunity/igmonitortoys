"""Persistent history: every count and every detected change, kept in one SQLite file."""
import re
import sqlite3
import threading
import time
from contextlib import contextmanager

SCHEMA = """
CREATE TABLE IF NOT EXISTS targets(
  username TEXT PRIMARY KEY, added INTEGER NOT NULL, note TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS snapshots(
  id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, username TEXT NOT NULL,
  followers INTEGER, following INTEGER, posts INTEGER, reels INTEGER, is_private INTEGER);
CREATE INDEX IF NOT EXISTS snap_user ON snapshots(username, ts);
CREATE TABLE IF NOT EXISTS events(
  id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, username TEXT NOT NULL, kind TEXT NOT NULL,
  message TEXT NOT NULL, old TEXT, new TEXT, url TEXT);
CREATE INDEX IF NOT EXISTS ev_user ON events(username, ts);
CREATE INDEX IF NOT EXISTS ev_ts ON events(ts);
CREATE TABLE IF NOT EXISTS media(
  id INTEGER PRIMARY KEY, username TEXT NOT NULL, type TEXT NOT NULL, ts INTEGER NOT NULL,
  caption TEXT NOT NULL DEFAULT '', post_url TEXT NOT NULL DEFAULT '', file_path TEXT,
  UNIQUE(username, type, ts, post_url));
"""

# A count that did not move is still written this often, so charts have a point for quiet periods
HEARTBEAT = 6 * 3600
COUNTS = ("followers", "following", "posts", "reels")

# (kind, pattern): how the engine's activity messages map to event types. First match wins.
RULES = [(kind, re.compile(rx)) for kind, rx in (
    ("gained", r"^Added follower: (?P<new>\S+)"),
    ("lost", r"^Removed follower: (?P<old>\S+)"),
    ("followed", r"^Added following: (?P<new>\S+)"),
    ("unfollowed", r"^Removed following: (?P<old>\S+)"),
    ("followers", r"^Followers changed: (?P<old>\S+) -> (?P<new>\S+)"),
    ("followers", r"^Followers list changed"),
    ("following", r"^Followings changed: (?P<old>\S+) -> (?P<new>\S+)"),
    ("following", r"^Followings list changed"),
    ("post", r"^New post detected"),
    ("reel", r"^New reel detected"),
    ("post", r"^Leaked collab"),
    ("posts", r"^Posts changed: (?P<old>\S+) -> (?P<new>\S+)"),
    ("story", r"^New story"),
    ("bio", r"^Bio changed: (?P<old>.*?) -> (?P<new>.*)$"),
    ("visibility", r"^Visibility changed: (?P<new>.*)$"),
    ("photo", r"^Profile picture (changed|removed|set)$"),
    ("error", r"^(Error|Session error|Circuit breaker|Proxy refresh failed)"),
)]
KINDS = ("post", "reel", "story", "followers", "gained", "lost", "following", "followed",
         "unfollowed", "posts", "bio", "photo", "visibility", "error")


def classify(message):
    """Return (kind, old, new) for a message worth keeping, or None for routine progress lines."""
    for kind, rx in RULES:
        m = rx.match(message)
        if m:
            g = m.groupdict()
            return kind, g.get("old"), g.get("new")
    return None


def _int(value):
    return value if isinstance(value, int) and not isinstance(value, bool) else None


class Store:
    def __init__(self, path):
        self._db = sqlite3.connect(str(path), check_same_thread=False)
        self._db.row_factory = sqlite3.Row
        self._lock = threading.RLock()
        with self._tx() as db:
            db.executescript(SCHEMA)

    @contextmanager
    def _tx(self):
        with self._lock, self._db:
            yield self._db

    def _all(self, sql, args=()):
        with self._lock:
            return [dict(r) for r in self._db.execute(sql, args)]

    # ---- targets
    def targets(self):
        return self._all("SELECT * FROM targets ORDER BY username")

    def add_target(self, username, ts=None, note=""):
        with self._tx() as db:
            db.execute("INSERT OR IGNORE INTO targets VALUES(?,?,?)", (username, int(ts or time.time()), note))

    def sync_targets(self, usernames):
        """Mirror the engine's target list. History of a removed target stays until it is purged."""
        with self._tx() as db:
            have = {r["username"] for r in db.execute("SELECT username FROM targets")}
            now = int(time.time())
            db.executemany("INSERT INTO targets VALUES(?,?,'')", [(u, now) for u in set(usernames) - have])
            db.executemany("DELETE FROM targets WHERE username=?", [(u,) for u in have - set(usernames)])

    def set_note(self, username, note):
        with self._tx() as db:
            return db.execute("UPDATE targets SET note=? WHERE username=?", (note, username)).rowcount > 0

    # ---- writes
    def snapshot(self, username, data, ts=None):
        row = [_int(data.get(k)) for k in COUNTS]
        if row[0] is None and row[2] is None:
            return False
        private = None if data.get("is_private") is None else int(bool(data["is_private"]))
        ts = int(ts or time.time())
        with self._tx() as db:
            last = db.execute("SELECT * FROM snapshots WHERE username=? ORDER BY ts DESC, id DESC LIMIT 1", (username,)).fetchone()
            if last is not None:
                # A partial update must not erase a count that is already known
                row = [last[k] if v is None else v for k, v in zip(COUNTS, row, strict=True)]
                private = last["is_private"] if private is None else private
                if row == [last[k] for k in COUNTS] and private == last["is_private"] and ts - last["ts"] < HEARTBEAT:
                    return False
            db.execute("INSERT INTO snapshots(ts,username,followers,following,posts,reels,is_private) VALUES(?,?,?,?,?,?,?)",
                       (ts, username, *row, private))
        return True

    def event(self, username, message, url=None, ts=None):
        hit = classify(message)
        if hit is None:
            return False
        kind, old, new = hit
        with self._tx() as db:
            db.execute("INSERT INTO events(ts,username,kind,message,old,new,url) VALUES(?,?,?,?,?,?,?)",
                       (int(ts or time.time()), username, kind, message, old, new, url))
        return True

    def media(self, username, item):
        if not item.get("type"):
            return
        with self._tx() as db:
            db.execute("INSERT INTO media(username,type,ts,caption,post_url,file_path) VALUES(?,?,?,?,?,?) "
                       "ON CONFLICT DO UPDATE SET file_path=COALESCE(excluded.file_path, file_path)",
                       (username, str(item["type"]), int(item.get("timestamp_ts") or time.time()),
                        str(item.get("caption") or ""), str(item.get("post_url") or ""), item.get("file_path")))

    def purge(self, username):
        with self._tx() as db:
            for table in ("snapshots", "events", "media"):
                db.execute(f"DELETE FROM {table} WHERE username=?", (username,))

    # ---- reads
    def snapshots(self, username, since=0):
        return self._all("SELECT ts,followers,following,posts,reels,is_private FROM snapshots WHERE username=? AND ts>=? ORDER BY ts, id", (username, since))

    def events(self, username="", kinds=(), q="", since=0, limit=100, offset=0):
        where, args = ["ts>=?"], [since]
        if username:
            where.append("username=?")
            args.append(username)
        if kinds:
            where.append(f"kind IN ({','.join('?' * len(kinds))})")
            args += list(kinds)
        if q:
            where.append("(message LIKE ? ESCAPE '\\' OR username LIKE ? ESCAPE '\\')")
            like = "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
            args += [like, like]
        cond = " AND ".join(where)
        total = self._all(f"SELECT COUNT(*) n FROM events WHERE {cond}", args)[0]["n"]
        rows = self._all(f"SELECT * FROM events WHERE {cond} ORDER BY ts DESC, id DESC LIMIT ? OFFSET ?", args + [limit, offset])
        return rows, total

    def media_items(self, username="", limit=60):
        where, args = ("WHERE username=?", [username]) if username else ("", [])
        return self._all(f"SELECT * FROM media {where} ORDER BY ts DESC, id DESC LIMIT ?", args + [limit])

    def close(self):
        with self._lock:
            self._db.close()
