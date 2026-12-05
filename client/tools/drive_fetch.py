import json, re, sys, urllib.request, urllib.parse, configparser, os

CONF = os.path.expandvars(r"%APPDATA%\rclone\rclone.conf")
cp = configparser.ConfigParser()
cp.read(CONF)
sec = cp["gdrive"]
tok = json.loads(sec["token"])
cid = sec.get("client_id") or "202264815644.apps.googleusercontent.com"
csec = sec.get("client_secret") or ""
data = urllib.parse.urlencode({
    "client_id": cid, "client_secret": csec,
    "refresh_token": tok["refresh_token"], "grant_type": "refresh_token",
}).encode()
with urllib.request.urlopen("https://oauth2.googleapis.com/token", data, timeout=30) as r:
    access = json.load(r)["access_token"]

fid, out = sys.argv[1], sys.argv[2]
req = urllib.request.Request(
    f"https://www.googleapis.com/drive/v3/files/{fid}?alt=media&supportsAllDrives=true",
    headers={"Authorization": f"Bearer {access}"})
with urllib.request.urlopen(req, timeout=120) as r, open(out, "wb") as f:
    f.write(r.read())
print("saved", out, os.path.getsize(out))