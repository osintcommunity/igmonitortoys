"""Where IG Monitor Toys keeps its files."""
import os
from pathlib import Path


def data_dir() -> Path:
    base = os.environ.get("IGMONITORTOYS_HOME")
    path = Path(base).expanduser() if base else Path(os.environ.get("XDG_DATA_HOME") or Path.home() / ".local" / "share") / "igmonitortoys"
    path.mkdir(parents=True, exist_ok=True)
    path.chmod(0o700)
    return path
