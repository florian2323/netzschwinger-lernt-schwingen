# Schutz vor Versehen, keine Sicherheitsgrenze (prüft keine Shell-Befehle).
import json
import sys
from pathlib import Path

data = json.load(sys.stdin)
path = Path(data.get("tool_input", {}).get("file_path", ""))

if path.name == ".env" or path.name.startswith(".env.") or ".git" in path.parts:
    print(f"Blockiert: {path} ist geschützt.", file=sys.stderr)
    sys.exit(2)
