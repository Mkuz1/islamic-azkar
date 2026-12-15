"""Read-only questions to the App Store Connect API (prints the answers).

    python3 tools/asc_probe.py screenshot-types   # the screenshot display types the live API accepts

Env: KEY_ID, ISSUER and ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8.
"""
import json, os, sys, time, urllib.error, urllib.request
import jwt

KID, ISS = os.environ["KEY_ID"].strip(), os.environ["ISSUER"].strip()
KEY = open(os.path.expanduser(f"~/.appstoreconnect/private_keys/AuthKey_{KID}.p8")).read()


def call(path):
    tok = jwt.encode({"iss": ISS, "iat": int(time.time()), "exp": int(time.time()) + 600, "aud": "appstoreconnect-v1"},
                     KEY, algorithm="ES256", headers={"kid": KID, "typ": "JWT"})
    req = urllib.request.Request("https://api.appstoreconnect.apple.com/" + path, headers={"Authorization": "Bearer " + tok})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b"{}")


def screenshot_types():
    st, b = call("v1/apps?filter[bundleId]=com.koussa.IslamicAzkar")
    app = b["data"][0]["id"]
    st, b = call(f"v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=5")
    ver = b["data"][0]
    print("iOS version", ver["attributes"]["versionString"], ver["attributes"].get("appVersionState"))
    st, b = call(f"v1/appStoreVersions/{ver['id']}/appStoreVersionLocalizations?limit=5")
    loc = b["data"][0]["id"]
    # An unknown value makes the API list the accepted ones.
    st, b = call(f"v1/appStoreVersionLocalizations/{loc}/appScreenshotSets?filter[screenshotDisplayType]=NOT_A_TYPE")
    print("status", st)
    for e in b.get("errors", []):
        print(e.get("detail"))
    st, b = call(f"v1/appStoreVersionLocalizations/{loc}/appScreenshotSets?limit=50")
    print("sets on this version:", [s["attributes"]["screenshotDisplayType"] for s in b.get("data", [])])


def versions():
    """The iPhone app's versions and their states, and the bundle IDs registered for the watch app."""
    st, b = call("v1/apps?filter[bundleId]=com.koussa.IslamicAzkar")
    app = b["data"][0]["id"]
    st, b = call(f"v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=5")
    for v in b.get("data", []):
        print("iOS", v["attributes"]["versionString"], v["attributes"].get("appVersionState"))
    st, b = call("v1/bundleIds?filter[identifier]=com.koussa.IslamicAzkar,com.koussa.IslamicAzkar.Widgets,"
                 "com.koussa.IslamicAzkar.watchkitapp,com.koussa.IslamicAzkar.watchkitapp.Complications&include=bundleIdCapabilities")
    caps = {c["id"]: c["attributes"].get("capabilityType") for c in b.get("included", [])}
    for d in b.get("data", []):
        mine = [caps.get(r["id"]) for r in d["relationships"]["bundleIdCapabilities"].get("data", [])]
        print("bundle", d["attributes"]["identifier"], d["attributes"].get("platform"), mine)


def vision():
    """Where Apple keeps the Vision Pro 'high motion' answer: every attribute of the visionOS version,
    the app infos and their age rating declarations."""
    st, b = call("v1/apps?filter[bundleId]=com.koussa.IslamicAzkar")
    app = b["data"][0]["id"]
    st, b = call(f"v1/apps/{app}/appStoreVersions?filter[platform]=VISION_OS&limit=5")
    for v in b.get("data", []):
        print("visionOS version", json.dumps(v["attributes"]))
        print("  relationships:", sorted(v.get("relationships", {})))
    st, b = call(f"v1/apps/{app}/appInfos")
    for i in b.get("data", []):
        print("appInfo", i["id"], json.dumps(i["attributes"]))
        st2, r = call(f"v1/appInfos/{i['id']}/ageRatingDeclaration")
        print("  ageRating", st2, json.dumps((r.get("data") or {}).get("attributes")))
    st, b = call(f"v1/apps/{app}")
    print("app attributes", json.dumps(b["data"]["attributes"]))


def certificates():
    st, b = call("v1/certificates?limit=200&fields[certificates]=certificateType,displayName,name,expirationDate,platform")
    for c in b.get("data", []):
        a = c["attributes"]
        print("cert", c["id"], a.get("certificateType"), "|", a.get("name"), "|", a.get("displayName"), "| expires", (a.get("expirationDate") or "")[:10])
    versions()


def testflight():
    """The newest builds' TestFlight state and the beta groups with their testers (counts only)."""
    st, b = call("v1/apps?filter[bundleId]=com.koussa.IslamicAzkar")
    app = b["data"][0]["id"]
    st, b = call(f"v1/builds?filter[app]={app}&sort=-uploadedDate&limit=3&include=buildBetaDetail")
    det = {d["id"]: d["attributes"] for d in b.get("included", []) if d["type"] == "buildBetaDetails"}
    for x in b.get("data", []):
        rid = (x["relationships"].get("buildBetaDetail", {}).get("data") or {}).get("id")
        print("build", x["attributes"]["version"], x["attributes"].get("processingState"), "expired" if x["attributes"].get("expired") else "",
              det.get(rid, {}).get("internalBuildState"), det.get(rid, {}).get("externalBuildState"))
    st, b = call(f"v1/apps/{app}/betaGroups?limit=20")
    for g in b.get("data", []):
        st2, t = call(f"v1/betaGroups/{g['id']}/betaTesters?limit=50")
        st3, bl = call(f"v1/betaGroups/{g['id']}/builds?limit=3")
        a = g["attributes"]
        print("group", g["id"], "|", a.get("name"), "| internal" if a.get("isInternalGroup") else "| external",
              "| auto-builds" if a.get("hasAccessToAllBuilds") else "", "| testers:", len(t.get("data", [])),
              "| builds:", [x["attributes"]["version"] for x in bl.get("data", [])])


if __name__ == "__main__":
    {"screenshot-types": screenshot_types, "versions": versions, "certificates": certificates, "testflight": testflight, "vision": vision}[sys.argv[1]]()
