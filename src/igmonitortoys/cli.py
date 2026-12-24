"""Command line entry point: panel (default), demo, doctor and the engine's own CLI."""
import argparse
import json
import os
import platform
import signal
import socket
import sys
import threading
import time
import urllib.request
import webbrowser

from . import __version__, desktop, panel
from .paths import data_dir

DEFAULT_PORT = 8785


def running_instance(port) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/x/ping", timeout=1.5) as resp:
            return json.loads(resp.read().decode()).get("app") == "igmonitortoys"
    except Exception:  # noqa: BLE001
        return False


def port_free(port) -> bool:
    with socket.socket() as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("127.0.0.1", port))
            return True
        except OSError:
            return False


def open_when_ready(port):
    def wait():
        for _ in range(60):
            if running_instance(port):
                webbrowser.open(f"http://127.0.0.1:{port}/")
                return
            time.sleep(.5)
    threading.Thread(target=wait, daemon=True).start()


def engine_args(home, port):
    args = ["--web-dashboard", "--web-dashboard-port", str(port), "--web-dashboard-template-dir", str(panel.HERE / "templates"),
            "--output-dir", str(home / "captures")]
    if (home / panel.CONFIG_NAME).is_file():
        args += ["--config-file", str(home / panel.CONFIG_NAME)]
    return args


def serve(port, start=False):
    home = data_dir()
    (home / "captures").mkdir(exist_ok=True)
    os.chdir(home)
    from . import engine
    from .store import Store

    store = Store(home / "history.db")
    (home / "history.db").chmod(0o600)
    panel.attach(engine, store)
    if start:
        launch = engine.start_web_dashboard_server

        def launch_and_start():
            ok = launch()
            if ok:
                threading.Thread(target=engine.start_all_monitoring, daemon=True).start()
            return ok
        engine.start_web_dashboard_server = launch_and_start
    print(f"IG Monitor Toys {__version__}: http://127.0.0.1:{port}/  (Ctrl+C to stop)", flush=True)
    sys.argv = ["igmonitortoys", *engine_args(home, port)]
    engine.main()
    return 0


def demo(port):
    from . import demo as demo_mode
    from . import engine

    app, store, folder = demo_mode.build(engine)

    def stop(*_):
        raise KeyboardInterrupt
    # A plain kill must also remove the temporary demo folder
    signal.signal(signal.SIGTERM, stop)
    print(f"IG Monitor Toys {__version__} demo: http://127.0.0.1:{port}/  (made-up data, Ctrl+C to stop)", flush=True)
    try:
        engine.run_flask_quietly(app, "127.0.0.1", port, threaded=True)
    except KeyboardInterrupt:
        pass
    finally:
        store.close()
        folder.cleanup()
    return 0


def doctor(port) -> int:
    import importlib.metadata as md

    bad = 0

    def line(ok, label, detail=""):
        nonlocal bad
        bad += not ok
        print(f"  {'OK ' if ok else '!! '} {label}" + (f": {detail}" if detail else ""))

    print(f"IG Monitor Toys {__version__} doctor")
    line(sys.version_info >= (3, 10), "Python", platform.python_version())
    for name in ("instaloader", "requests", "curl_cffi", "flask", "python-dateutil", "pytz", "tzlocal", "tqdm", "rich"):
        try:
            line(True, name, md.version(name))
        except md.PackageNotFoundError:
            line(False, name, "missing (pip install igmonitortoys)")
    try:
        home = data_dir()
        probe = home / ".write-test"
        probe.write_text("ok")
        probe.unlink()
        line(True, "Data folder", str(home))
        from .store import Store
        store = Store(home / "history.db")
        line(True, "History", f"{len(store.targets())} target(s), {store.events(limit=1)[1]} change(s)")
        store.close()
    except Exception as exc:  # noqa: BLE001
        line(False, "Data folder", str(exc))
    try:
        with socket.create_connection(("www.instagram.com", 443), timeout=6):
            pass
        line(True, "Instagram", "reachable")
    except OSError as exc:
        line(False, "Instagram", f"not reachable ({exc}); check the network, a firewall or a proxy")
    if running_instance(port):
        print(f"  --  Panel: already running at http://127.0.0.1:{port}/")
    else:
        line(port_free(port), "Port", f"{port} is free" if port_free(port) else f"{port} is in use; start with: igmonitortoys --port 8795")
    print("  --  Login check: igmonitortoys engine --doctor")
    print("Ready." if not bad else f"{bad} problem(s) found.")
    return 1 if bad else 0


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv[:1] == ["engine"]:
        # Everything after "engine" goes to the monitoring engine's own command line
        os.chdir(data_dir())
        config = data_dir() / panel.CONFIG_NAME
        extra = ["--config-file", str(config)] if config.is_file() and "--config-file" not in argv and len(argv) > 1 else []
        from . import engine
        sys.argv = ["igmonitortoys engine", *argv[1:], *extra]
        engine.main()
        return 0

    parser = argparse.ArgumentParser(prog="igmonitortoys", description="IG Monitor Toys: Instagram change monitoring in a local web panel.",
                                     epilog="igmonitortoys engine --help lists the monitoring engine's own options.")
    parser.add_argument("command", nargs="?", choices=("serve", "demo", "doctor", "engine"), default="serve",
                        help="serve (default) starts the panel; demo shows it with made-up data; doctor checks this machine")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"port (default {DEFAULT_PORT})")
    parser.add_argument("--start", action="store_true", help="start monitoring every saved target right away")
    parser.add_argument("--no-browser", action="store_true", help="do not open the browser")
    parser.add_argument("--install-desktop", action="store_true", help="add IG Monitor Toys to the application menu (Linux)")
    parser.add_argument("--uninstall-desktop", action="store_true", help="remove the application-menu entry")
    parser.add_argument("--version", action="version", version=f"igmonitortoys {__version__}")
    args = parser.parse_args(argv)

    if args.install_desktop:
        print(f"Installed menu entry: {desktop.install()}")
        return 0
    if args.uninstall_desktop:
        desktop.uninstall()
        print("Removed the application-menu entry.")
        return 0
    if args.command == "doctor":
        return doctor(args.port)
    if running_instance(args.port):
        print(f"Already running at http://127.0.0.1:{args.port}/")
        if not args.no_browser:
            webbrowser.open(f"http://127.0.0.1:{args.port}/")
        return 0
    if not port_free(args.port):
        print(f"Port {args.port} is in use. Try: igmonitortoys --port {args.port + 10}", file=sys.stderr)
        return 1
    if not args.no_browser:
        open_when_ready(args.port)
    return demo(args.port) if args.command == "demo" else serve(args.port, args.start)
