#!/usr/bin/env python3
"""Build 84 copy pass: every place that said the data lives only on the device
now says it lives on the account. Nothing else in the bundle changes."""
import sys, io

ROOT = '/workspace/newclient/assets/'

# (file, old, new)
EDITS = [
 # ---- chat drawer note ----
 ('SafeImg-C1ekdVR6.js',
  'chatStorageNote:`Chat history is saved only on this device.`',
  'chatStorageNote:`Chat history is saved to your account and comes back when you sign in.`'),
 ('SafeImg-C1ekdVR6.js',
  'chatStorageNote:`يتم حفظ المحادثات على هذا الجهاز فقط.`',
  'chatStorageNote:`تُحفظ المحادثات في حسابك وتعود عند تسجيل الدخول.`'),
 # ---- delete conversation confirmation ----
 ('SafeImg-C1ekdVR6.js',
  'deleteConfirmBody:`Its messages will be removed from this device. This cannot be undone.`',
  'deleteConfirmBody:`This deletes the conversation from your account, on every device. It cannot be undone.`'),
 ('SafeImg-C1ekdVR6.js',
  'deleteConfirmBody:`ستُحذف رسائلها من هذا الجهاز. لا يمكن التراجع عن ذلك.`',
  'deleteConfirmBody:`ستُحذف المحادثة من حسابك على كل الأجهزة. لا يمكن التراجع عن ذلك.`'),
 # ---- sign-in prompt ----
 ('index-B8sLhlzx.js',
  'needSignInSub:`OMAX needs an account. Your saved chats stay on this device.`',
  'needSignInSub:`OMAX needs an account. Your saved words, progress and chats are kept on it.`'),
 ('index-B8sLhlzx.js',
  'needSignInSub:`يحتاج OMAX إلى حساب. محادثاتك المحفوظة تبقى على هذا الجهاز.`',
  'needSignInSub:`يحتاج OMAX إلى حساب. كلماتك المحفوظة وتقدمك ومحادثاتك تُحفظ فيه.`'),
 # ---- sign-out sheet ----
 ('index-B8sLhlzx.js',
  'signOutBody:`You will need to sign in again to use OMAX. Your saved words and history stay on this device.`',
  'signOutBody:`You will need to sign in again to use OMAX. Your saved words, progress and history stay on your account.`'),
 ('index-B8sLhlzx.js',
  'signOutBody:`ستحتاج إلى تسجيل الدخول مرة أخرى لاستخدام OMAX. كلماتك المحفوظة وسجلك تبقى على هذا الجهاز.`',
  'signOutBody:`ستحتاج إلى تسجيل الدخول مرة أخرى لاستخدام OMAX. كلماتك المحفوظة وتقدمك وسجلك تبقى في حسابك.`'),

 # ---- terms: stopping ----
 ('info._topic-Croaoid8.js',
  'Signing out removes the session from the device; your saved words and progress stay on the device until you clear them.',
  'Signing out removes the session from this device; your saved words, progress and conversations stay on your account and come back when you sign in again.'),
 ('info._topic-Croaoid8.js',
  'تسجيل الخروج يزيل الجلسة من الجهاز، وتبقى كلماتك المحفوظة وتقدمك على الجهاز حتى تمسحها.',
  'تسجيل الخروج يزيل الجلسة من هذا الجهاز، وتبقى كلماتك المحفوظة وتقدمك ومحادثاتك في حسابك وتعود عند تسجيل الدخول مرة أخرى.'),
 ('info._topic-Croaoid8.js',
  'Removing the application from the device erases what it stored there.',
  'Removing the application from the device erases the copy it kept on that device. What is on your account stays there.'),
 ('info._topic-Croaoid8.js',
  'إزالة التطبيق من الجهاز تمسح ما خزّنه عليه.',
  'إزالة التطبيق من الجهاز تمسح النسخة التي خزّنها عليه. وما هو في حسابك يبقى فيه.'),

 # ---- privacy: what is kept ----
 ('info._topic-Croaoid8.js',
  'heading:`1. What stays on your device`',
  'heading:`1. What is kept on your account`'),
 ('info._topic-Croaoid8.js',
  'heading:`١. ما يبقى على جهازك`',
  'heading:`١. ما يُحفظ في حسابك`'),
 ('info._topic-Croaoid8.js',
  "Your saved words, favourites, recent terms, learned marks, progress, definition size, dialect, read-aloud setting, display name and theme are stored only in the application's own storage on the device.",
  'Your saved words, favourites, recent terms, learned marks, progress, definition size, dialect, read-aloud setting, display name and theme are stored on your account, so they come back when you sign in on any device. The application also keeps a copy on the device so it works offline.'),
 ('info._topic-Croaoid8.js',
  'كلماتك المحفوظة والمفضلة والكلمات الأخيرة وعلامات التعلّم وتقدمك وحجم التعريف واللهجة وإعداد القراءة الصوتية واسم العرض والمظهر — كلها مخزَّنة في مساحة التطبيق على الجهاز فقط.',
  'كلماتك المحفوظة والمفضلة والكلمات الأخيرة وعلامات التعلّم وتقدمك وحجم التعريف واللهجة وإعداد القراءة الصوتية واسم العرض والمظهر — كلها محفوظة في حسابك، فتعود عند تسجيل الدخول على أي جهاز. ويحتفظ التطبيق بنسخة على الجهاز ليعمل دون اتصال.'),
 ('info._topic-Croaoid8.js',
  'Your conversations with OMAX AI, and the messages in them, are stored the same way, on the device only.',
  'Your conversations with OMAX AI, and the messages in them, are kept on your account the same way, and come back when you sign in.'),
 ('info._topic-Croaoid8.js',
  'محادثاتك مع OMAX AI ورسائلها مخزَّنة بالطريقة نفسها، على الجهاز فقط.',
  'محادثاتك مع OMAX AI ورسائلها محفوظة في حسابك بالطريقة نفسها، وتعود عند تسجيل الدخول.'),
 ('info._topic-Croaoid8.js',
  'None of the above is uploaded, and none of it is visible to the developer.',
  'None of it is visible to the developer.'),
 ('info._topic-Croaoid8.js',
  'لا يُرفع أي من ذلك، ولا يراه المطوّر.',
  'لا شيء من ذلك يراه المطوّر.'),

 # ---- privacy: what the account holds ----
 ('info._topic-Croaoid8.js',
  'The account record holds the email and the activation and plan state. It does not hold your saved words, your progress or your conversations.',
  'The account record holds the email, the activation and plan state, and the data listed above: your saved words, progress, recent terms, settings and conversations.'),
 ('info._topic-Croaoid8.js',
  'سجل الحساب يحمل البريد وحالة التفعيل والخطة، ولا يحمل كلماتك المحفوظة ولا تقدمك ولا محادثاتك.',
  'سجل الحساب يحمل البريد وحالة التفعيل والخطة، والبيانات المذكورة أعلاه: كلماتك المحفوظة وتقدمك والكلمات الأخيرة والإعدادات والمحادثات.'),

 # ---- privacy: what leaves the device ----
 ('info._topic-Croaoid8.js',
  'heading:`3. What leaves the device`',
  'heading:`3. What is sent to the server`'),
 ('info._topic-Croaoid8.js',
  'heading:`٣. ما يخرج من الجهاز`',
  'heading:`٣. ما يُرسل إلى الخادم`'),
 ('info._topic-Croaoid8.js',
  'Signing in and checking your activation send your account session to the service that holds your account.',
  'Signing in and checking your activation send your account session to the service that holds your account. Your saved words, progress, recent terms, settings and conversations are sent to that same service as you use the application, so they are kept with your account.'),
 ('info._topic-Croaoid8.js',
  'تسجيل الدخول والتحقق من التفعيل يرسلان جلسة حسابك إلى الخدمة التي تحفظ حسابك.',
  'تسجيل الدخول والتحقق من التفعيل يرسلان جلسة حسابك إلى الخدمة التي تحفظ حسابك. وتُرسل كلماتك المحفوظة وتقدمك والكلمات الأخيرة والإعدادات والمحادثات إلى الخدمة نفسها أثناء استخدامك التطبيق، فتُحفظ مع حسابك.'),
 ('info._topic-Croaoid8.js',
  'Nothing else leaves the device. Dictionary pages, favourites, progress and settings are read from the copy inside the application.',
  'Dictionary pages are read from the copy inside the application. Nothing else leaves the device.'),
 ('info._topic-Croaoid8.js',
  'لا يخرج غير ذلك من الجهاز. صفحات القاموس والمفضلة والتقدم والإعدادات تُقرأ من النسخة داخل التطبيق.',
  'صفحات القاموس تُقرأ من النسخة داخل التطبيق. ولا يخرج غير ذلك من الجهاز.'),

 # ---- privacy: retention and erasure ----
 ('info._topic-Croaoid8.js',
  'On the device: until you clear it, reset your progress, or remove the application.',
  'On the device: a copy, until you clear it, reset your progress, or remove the application.'),
 ('info._topic-Croaoid8.js',
  'على الجهاز: حتى تمسحها أو تعيد ضبط تقدمك أو تزيل التطبيق.',
  'على الجهاز: نسخة، حتى تمسحها أو تعيد ضبط تقدمك أو تزيل التطبيق.'),
 ('info._topic-Croaoid8.js',
  'Reset all progress in Settings clears your favourites, recent terms and learned words.',
  'Reset all progress in Settings clears your favourites, recent terms and learned words, on the account and on the device.'),
 ('info._topic-Croaoid8.js',
  '«إعادة ضبط كل التقدم» في الإعدادات تمسح المفضلة والكلمات الأخيرة والكلمات المتعلَّمة.',
  '«إعادة ضبط كل التقدم» في الإعدادات تمسح المفضلة والكلمات الأخيرة والكلمات المتعلَّمة، في الحساب وعلى الجهاز.'),
 ('info._topic-Croaoid8.js',
  "Clearing the application's storage, or removing the application from the device, erases everything it stored locally, including your conversations.",
  'Clearing the application\'s storage, or removing the application from the device, erases the local copy only. Your words, progress and conversations stay on your account and come back when you sign in.'),
 ('info._topic-Croaoid8.js',
  'مسح مساحة تخزين التطبيق أو إزالته من الجهاز يمسح كل ما خزّنه محليًا، بما فيه محادثاتك.',
  'مسح مساحة تخزين التطبيق أو إزالته من الجهاز يمسح النسخة المحلية فقط. وتبقى كلماتك وتقدمك ومحادثاتك في حسابك وتعود عند تسجيل الدخول.'),
 ('info._topic-Croaoid8.js',
  'To erase the account itself, ask the developer using the contact in the About sheet.',
  'To erase the account itself, ask the developer using the contact in the About sheet. That deletes the saved words, progress and conversations with it.'),
 ('info._topic-Croaoid8.js',
  'لمسح الحساب نفسه، تواصل مع المطوّر عبر وسيلة التواصل في نافذة «حول».',
  'لمسح الحساب نفسه، تواصل مع المطوّر عبر وسيلة التواصل في نافذة «حول». ويُحذف معه ما حُفظ من كلمات وتقدم ومحادثات.'),

 # ---- documents changed today ----
 ('info._topic-Croaoid8.js', '`Last updated: 22 December 2026`', '`Last updated: 26 December 2026`'),
 ('info._topic-Croaoid8.js', '`آخر تحديث: 22 ديسمبر 2026`', '`آخر تحديث: ٢٦ ديسمبر ٢٠٢٦`'),
]

def main():
    by_file = {}
    for f, old, new in EDITS:
        by_file.setdefault(f, []).append((old, new))
    ok = True
    for f, pairs in by_file.items():
        p = ROOT + f
        s = io.open(p, encoding='utf-8').read()
        for old, new in pairs:
            n = s.count(old)
            if n != 1:
                print(f'FAIL {f}: expected 1 match, found {n}: {old[:70]!r}')
                ok = False
                continue
            s = s.replace(old, new)
        if ok:
            io.open(p, 'w', encoding='utf-8').write(s)
            print(f'wrote {f}: {len(pairs)} replacements')
    return 0 if ok else 1

sys.exit(main())
