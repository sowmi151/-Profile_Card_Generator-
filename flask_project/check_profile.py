"""Automated backend verification for POST /profile."""

import json
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

BASE_URL = "http://127.0.0.1:5000/profile"


def post_json(payload):
    req = Request(
        BASE_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(req, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except HTTPError as err:
        return err.code, json.loads(err.read().decode("utf-8"))


def main():
    cases = json.loads(Path("test_inputs.json").read_text(encoding="utf-8"))
    checks = [
        ("valid", 200),
        ("empty_fields", 400),
        ("invalid_http_url", 400),
        ("long_bio", 400),
        ("html_escape_test", 200),
    ]

    passed = 0
    for key, expected_status in checks:
        status, body = post_json(cases[key])
        ok = status == expected_status
        label = "PASS" if ok else "FAIL"
        print(f"[{label}] {key}: expected {expected_status}, got {status} -> {body.get('error') or body.get('name')}")
        if ok:
            passed += 1

    print(f"\nSummary: {passed}/{len(checks)} checks passed.")
    sys.exit(0 if passed == len(checks) else 1)


if __name__ == "__main__":
    main()
