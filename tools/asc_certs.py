"""Development certificates that Xcode's automatic signing creates on CI machines ("Created via API").
Their private keys stay on the machine and are deleted with it, so they can never be used again; left
alone they fill the account's certificate limit.

    python3 tools/asc_certs.py snapshot <file>     # remember the certificates there are now
    python3 tools/asc_certs.py revoke-new <file>   # revoke the "Created via API" ones made since
    python3 tools/asc_certs.py revoke-orphans      # revoke every "Created via API" development one

Env: KEY_ID, ISSUER and ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8.
"""
import json, os, sys, time, urllib.error, urllib.request
import jwt

KID, ISS = os.environ["KEY_ID"].strip(), os.environ["ISSUER"].strip()
KEY = open(os.path.expanduser(f"~/.appstoreconnect/private_keys/AuthKey_{KID}.p8")).read()


def call(method, path):
    tok = jwt.encode({"iss": ISS, "iat": int(time.time()), "exp": int(time.time()) + 600, "aud": "appstoreconnect-v1"},
                     KEY, algorithm="ES256", headers={"kid": KID, "typ": "JWT"})
    req = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/" + path, method=method, headers={"Authorization": "Bearer " + tok})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")


def ci_made():
    st, b = call("GET", "certificates?limit=200&fields[certificates]=certificateType,displayName")
    return {c["id"] for c in b.get("data", []) if c["attributes"].get("certificateType") == "DEVELOPMENT"
            and c["attributes"].get("displayName") == "Created via API"}


def revoke(ids):
    for i in sorted(ids):
        print("revoke", i, call("DELETE", f"certificates/{i}")[0])


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "snapshot":
        json.dump(sorted(ci_made()), open(sys.argv[2], "w"))
    elif cmd == "revoke-new":
        revoke(ci_made() - set(json.load(open(sys.argv[2]))))
    elif cmd == "revoke-orphans":
        revoke(ci_made())
