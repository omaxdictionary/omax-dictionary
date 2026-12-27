#!/bin/bash
export PATH=/workspace/build/android-14:$PATH
cd /workspace
APK=out/omax-dictionary-build84-release.apk
rm -rf check84; mkdir check84
cd check84
unzip -q ../$APK 'assets/*'
cd /workspace

echo "=== badging ==="
aapt dump badging $APK 2>/dev/null | head -1
echo "=== signature ==="
apksigner verify -v --print-certs $APK 2>/dev/null | grep -E 'Verified using v[123] |certificate SHA-256'
echo "=== zipalign ==="
zipalign -c 4 $APK >/dev/null 2>&1 && echo "aligned OK"
echo "=== new copy inside the apk (must all be 1) ==="
python3 - <<'PY'
import glob,io
root='/workspace/check84/assets/public/'
new=["Chat history is saved to your account and comes back when you sign in.",
"This deletes the conversation from your account, on every device. It cannot be undone.",
"OMAX needs an account. Your saved words, progress and chats are kept on it.",
"Your saved words, progress and history stay on your account.",
"Signing out removes the session from this device; your saved words, progress and conversations stay on your account and come back when you sign in again.",
"Removing the application from the device erases the copy it kept on that device. What is on your account stays there.",
"1. What is kept on your account","3. What is sent to the server",
"are stored on your account, so they come back when you sign in on any device.",
"are kept on your account the same way, and come back when you sign in.",
"None of it is visible to the developer.",
"and the data listed above: your saved words, progress, recent terms, settings and conversations.",
"are sent to that same service as you use the application, so they are kept with your account.",
"Dictionary pages are read from the copy inside the application. Nothing else leaves the device.",
"On the device: a copy, until you clear it, reset your progress, or remove the application.",
"on the account and on the device.","erases the local copy only.",
"That deletes the saved words, progress and conversations with it.",
"Last updated: 26 December 2026",
"تُحفظ المحادثات في حسابك وتعود عند تسجيل الدخول.",
"ستُحذف المحادثة من حسابك على كل الأجهزة. لا يمكن التراجع عن ذلك.",
"يحتاج OMAX إلى حساب. كلماتك المحفوظة وتقدمك ومحادثاتك تُحفظ فيه.",
"كلماتك المحفوظة وتقدمك وسجلك تبقى في حسابك.",
"١. ما يُحفظ في حسابك","٣. ما يُرسل إلى الخادم","٢٦ ديسمبر ٢٠٢٦",
"ويحتفظ التطبيق بنسخة على الجهاز ليعمل دون اتصال.",
"محادثاتك مع OMAX AI ورسائلها محفوظة في حسابك بالطريقة نفسها، وتعود عند تسجيل الدخول.",
"لا شيء من ذلك يراه المطوّر.",
"والبيانات المذكورة أعلاه: كلماتك المحفوظة وتقدمك والكلمات الأخيرة والإعدادات والمحادثات.",
"وتُرسل كلماتك المحفوظة وتقدمك والكلمات الأخيرة والإعدادات والمحادثات إلى الخدمة نفسها",
"صفحات القاموس تُقرأ من النسخة داخل التطبيق. ولا يخرج غير ذلك من الجهاز.",
"على الجهاز: نسخة، حتى تمسحها أو تعيد ضبط تقدمك أو تزيل التطبيق.",
"في الحساب وعلى الجهاز.","يمسح النسخة المحلية فقط.",
"ويُحذف معه ما حُفظ من كلمات وتقدم ومحادثات."]
old=["Chat history is saved only on this device.","Its messages will be removed from this device.",
"Your saved chats stay on this device.","stay on this device.",
"on the device only.","What stays on your device","3. What leaves the device",
"None of the above is uploaded","It does not hold your saved words",
"Nothing else leaves the device. Dictionary pages","erases everything it stored locally",
"Last updated: 22 December 2026",
"يتم حفظ المحادثات على هذا الجهاز فقط.","ستُحذف رسائلها من هذا الجهاز.",
"محادثاتك المحفوظة تبقى على هذا الجهاز.","تبقى على هذا الجهاز.",
"على الجهاز فقط.","ما يبقى على جهازك","ما يخرج من الجهاز","لا يُرفع أي من ذلك",
"ولا يحمل كلماتك المحفوظة","يمسح كل ما خزّنه محليًا","آخر تحديث: 22 ديسمبر 2026"]
blob="".join(io.open(f,encoding='utf-8',errors='replace').read() for f in glob.glob(root+'assets/*.js'))
bad=0
for s in new:
    c=blob.count(s)
    if c!=1: print(f"  MISSING/EXTRA ({c}): {s[:60]}"); bad+=1
for s in old:
    c=blob.count(s)
    if c!=0: print(f"  STILL PRESENT ({c}): {s[:60]}"); bad+=1
print(f"  new strings: {len(new)}, old strings: {len(old)}, problems: {bad}")
PY
echo "=== sync module still there ==="
ls -la check84/assets/public/assets/omax-sync.js
grep -c __omaxSync check84/assets/public/assets/omax-sync.js
echo "=== index.html hook order ==="
python3 -c "
s=open('/workspace/check84/assets/public/index.html',encoding='utf-8').read()
a=s.find('omax-sync.js'); b=s.find('index-B8sLhlzx.js')
print('sync at',a,'app at',b,'->','OK' if 0<=a<b else 'WRONG')"
echo "=== resources vs build 81 ==="
aapt2 dump resources $APK 2>/dev/null | grep -E '^\s+resource 0x' | sed 's/ PUBLIC//' | sed 's/^\s*//' | sort > /tmp/r84.txt
echo "count=$(wc -l < /tmp/r84.txt) diff=$(comm -3 /tmp/r81.txt /tmp/r84.txt | wc -l)"
echo "=== entries vs build 83 ==="
unzip -l $APK | awk 'NF>=4{print $4}' | grep -v '^$' | grep -vE '^META-INF/.*\.(RSA|SF|MF)$' | sort > /tmp/e84.txt
unzip -l out/omax-dictionary-build83-release.apk | awk 'NF>=4{print $4}' | grep -v '^$' | grep -vE '^META-INF/.*\.(RSA|SF|MF)$' | sort > /tmp/e83c.txt
comm -3 /tmp/e83c.txt /tmp/e84.txt
echo "=== sha256 / size ==="
sha256sum $APK; stat -c%s $APK
