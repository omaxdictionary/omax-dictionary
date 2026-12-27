#!/bin/bash
set -e
export PATH=/workspace/build/android-14:$PATH
cd /workspace

echo "=== 1. swap client assets ==="
rm -rf dec81/assets/public
mkdir -p dec81/assets/public
cp -a newclient/. dec81/assets/public/
find dec81/assets/public -type f | wc -l

echo "=== 2. version 83 ==="
sed -i 's/^  versionCode: .*/  versionCode: 84/; s/^  versionName: .*/  versionName: "84"/' dec81/apktool.yml
sed -n '/versionInfo/,+2p' dec81/apktool.yml

echo "=== 3. build ==="
rm -f out/omax-build84-unsigned.apk out/omax-build84-aligned.apk out/omax-dictionary-build84-release.apk out/omax-dictionary-build84-release.apk.idsig
java -jar /workspace/build/apktool.jar b dec81 -o out/omax-build84-unsigned.apk 2>&1 | tail -4

echo "=== 4. zipalign ==="
zipalign -f -p 4 out/omax-build84-unsigned.apk out/omax-build84-aligned.apk
ls -la out/omax-build84-aligned.apk

echo "=== 5. sign (same key as build 82) ==="
apksigner sign --ks keys/omax-dictionary-release.jks --ks-key-alias OMAX --ks-pass file:keys/ks.pass --key-pass file:keys/ks.pass --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out out/omax-dictionary-build84-release.apk out/omax-build84-aligned.apk
ls -la out/omax-dictionary-build84-release.apk
