#!/usr/bin/env bash
# شغّله من داخل مجلد android-app على جهاز عليه Node.js و Android Studio
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp ../index.html ../manifest.json ../sw.js ../adhan.mp3 www/
[ -f ../quran.json ] && cp ../quran.json www/ || echo "تنبيه: quran.json مش موجود. شغّل build-offline.py الأول عشان المصحف يبقى جوه التطبيق."
[ -f ../fonts.css ] && cp ../fonts.css www/ || true
cp -r ../icons www/icons
[ -d ../fonts ] && cp -r ../fonts www/fonts || true
npm install
[ -d android ] || npx cap add android
npx cap sync android
bash extras/apply-android-extras.sh
echo "تمام. افتح المشروع في Android Studio: npx cap open android  ثم Build > Build APK"
