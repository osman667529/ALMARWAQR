#!/usr/bin/env bash
# بينسخ صوت الأذان والويدجت وبيضيف الصلاحيات في مشروع أندرويد
set -e
cd "$(dirname "$0")/.."
A=android/app/src/main
PKG_DIR=$A/java/com/almarwa/app
mkdir -p $A/res/raw $A/res/layout $A/res/xml $A/res/drawable $PKG_DIR
cp ../adhan.mp3 $A/res/raw/adhan.mp3
cp extras/res/layout/*.xml $A/res/layout/
cp extras/res/xml/*.xml $A/res/xml/
cp extras/res/drawable/*.xml $A/res/drawable/
cp extras/kotlin/NextPrayerWidget.kt $PKG_DIR/
M=$A/AndroidManifest.xml
if ! grep -q NextPrayerWidget $M; then
  python3 - "$M" <<'PY'
import sys
p=sys.argv[1]; s=open(p,encoding='utf8').read()
rcv='''
        <receiver android:name=".NextPrayerWidget" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/next_prayer_widget_info" />
        </receiver>
'''
s=s.replace('</application>',rcv+'    </application>',1)
perms=['android.permission.POST_NOTIFICATIONS','android.permission.SCHEDULE_EXACT_ALARM','android.permission.USE_EXACT_ALARM','android.permission.VIBRATE','android.permission.RECEIVE_BOOT_COMPLETED','android.permission.WAKE_LOCK']
add=''.join('    <uses-permission android:name="%s" />\n'%x for x in perms if x not in s)
s=s.replace('<application',add+'    <application',1)
open(p,'w',encoding='utf8').write(s)
PY
fi
echo "extras applied"
