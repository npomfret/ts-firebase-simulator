#!/usr/bin/env python3
"""Read historical TeamCity results through the committed CLI."""

import runpy
from pathlib import Path


if __name__ == "__main__":
    cli = Path(__file__).resolve().parents[1] / ".codex/agent-standards/plugins/teamcity/scripts/teamcity.py"
    if not cli.is_file():
        raise SystemExit(f"Missing shared history CLI at {cli}. Restore the managed project bundle.")
    runpy.run_path(str(cli), run_name="__main__")
