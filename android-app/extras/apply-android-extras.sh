#!/usr/bin/env bash
# بينسخ صوت الأذان والويدجت وبيضيف الصلاحيات في مشروع أندرويد
# + تحصينات أمنية: منع النسخ الاحتياطي (اللي بيطلّع هاشّات كلمات المرور لـ Google Drive)
#   ومنع أي اتصال HTTP غير مشفّر.
set -e
cd "$(dirname "$0")/.."
A=android/app/src/main
PKG_DIR=$A/java/io/github/osman667529/twa
mkdir -p $A/res/raw $A/res/layout $A/res/xml $A/res/drawable $PKG_DIR
cp ../adhan.mp3 $A/res/raw/adhan.mp3
cp extras/res/layout/*.xml $A/res/layout/
cp extras/res/xml/*.xml $A/res/xml/
cp extras/res/drawable/*.xml $A/res/drawable/
cp extras/kotlin/NextPrayerWidget.kt $PKG_DIR/
M=$A/AndroidManifest.xml
python3 - "$M" <<'PY'
import re
import sys

p = sys.argv[1]
s = open(p, encoding="utf8").read()

# --- app widget receiver (idempotent) ---
if "NextPrayerWidget" not in s:
    rcv = '''
        <receiver android:name=".NextPrayerWidget" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/next_prayer_widget_info" />
        </receiver>
'''
    s = s.replace("</application>", rcv + "    </application>", 1)

# --- permissions (idempotent) ---
perms = [
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.SCHEDULE_EXACT_ALARM",
    "android.permission.USE_EXACT_ALARM",
    "android.permission.VIBRATE",
    "android.permission.RECEIVE_BOOT_COMPLETED",
    "android.permission.WAKE_LOCK",
]
add = "".join('    <uses-permission android:name="%s" />\n' % x for x in perms if x not in s)
if add:
    s = s.replace("<application", add + "    <application", 1)

# --- application hardening: always applied, whether or not the widget was added ---
# allowBackup=true would push app_webview/localstorage (auth_users: salt+PBKDF2 hash,
# auth_session) into the user's Google Drive auto-backup.
m = re.search(r"<application\b[^>]*>", s)
if m:
    tag = m.group(0)
    new = tag
    for attr, val in (("android:allowBackup", "false"),
                      ("android:usesCleartextTraffic", "false")):
        if re.search(attr + r'="[^"]*"', new):
            new = re.sub(attr + r'="[^"]*"', '%s="%s"' % (attr, val), new, count=1)
        else:
            new = new[:-1] + ' %s="%s">' % (attr, val)
    if new != tag:
        s = s.replace(tag, new, 1)

open(p, "w", encoding="utf8").write(s)
print("manifest patched")
PY
echo "extras applied"
