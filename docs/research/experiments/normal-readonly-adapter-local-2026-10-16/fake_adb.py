"""Local executable simulator. Never imports or invokes ADB."""

import json
from pathlib import Path
import sys
import time


def main():
    if len(sys.argv) < 5 or sys.argv[1] != "-s" or sys.argv[3] != "exec-out":
        raise SystemExit(2)
    mode = sys.argv[2]
    if mode == "TIMEOUT":
        print("partial-before-timeout", flush=True)
        time.sleep(30)
    elif mode == "OVERFLOW":
        sys.stdout.buffer.write(b"x" * 300000)
        sys.stdout.buffer.flush()
    elif mode == "ERROR":
        sys.stderr.write("synthetic read failed")
        raise SystemExit(7)
    elif mode == "BADUTF8":
        sys.stdout.buffer.write(b"\xff")
    else:
        args = sys.argv[4:]
        key = " ".join(args)
        fixtures = json.loads((Path(__file__).parent / "responses.json").read_text(encoding="utf-8"))
        if key not in fixtures:
            raise SystemExit("Unknown simulated read")
        sys.stdout.write(fixtures[key])


if __name__ == "__main__":
    main()
