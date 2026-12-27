import type { Lang } from "./data";
const en = {
  signIn: "Sign in", signUp: "Create account", signOut: "Sign out", email: "Email", password: "Password", confirmPassword: "Confirm password",
  showPassword: "Show password", hidePassword: "Hide password", noAccount: "New here?", haveAccount: "Already have an account?",
  authTitle: "Your Omax account", authSub: "Sign in to use Omax, your programming tutor. The dictionary stays free and open.",
  signingIn: "Signing in…", signingUp: "Creating account…", checkEmail: "Account created. Check your email to confirm it, then sign in.",
  invalidEmail: "Enter a valid email address.", passwordShort: "Password must be at least 8 characters.", passwordMismatch: "Passwords do not match.",
  emailTaken: "An account with this email already exists. Try signing in.", invalidCredentials: "Email or password is incorrect.",
  emailNotConfirmed: "Please confirm your email first, then sign in.", network: "Can't reach the server. Check your connection and try again.",
  rateLimited: "Too many attempts. Please wait a moment and try again.", unknown: "Something went wrong. Please try again.",
  activateTitle: "Activate Omax", activateSub: "Enter the activation code you received to unlock Omax.", code: "Activation code",
  activate: "Activate", activating: "Activating…", codeEmpty: "Enter your activation code.", invalidCode: "This code is not valid.",
  usedCode: "This code has already been used.", expiredCode: "This code has expired.", activated: "Omax is active until {date}.", extendedMsg: "Subscription extended until {date}.",
  goOmax: "Open Omax", signedInAs: "Signed in as {email}",
  needSignIn: "Sign in to use Omax", needSignInSub: "Omax needs an account. Your saved chats stay on this device.",
  needActivation: "Activation required", needActivationSub: "Your account has no active Omax subscription yet.",
  expired: "Subscription expired", expiredSub: "Enter a new activation code to continue using Omax.",
  replaced: "Omax is in use on another device", replacedSub: "Your account can be active on one device at a time.", useHere: "Use Omax on this device",
  checking: "Checking your access…", account: "Account", videoFallback: "Learn programming one clear term at a time — with Omax by your side.",
};
type D = typeof en;
const ar: D = {
  signIn: "تسجيل الدخول", signUp: "إنشاء حساب", signOut: "تسجيل الخروج", email: "البريد الإلكتروني", password: "كلمة المرور", confirmPassword: "تأكيد كلمة المرور",
  showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور", noAccount: "جديد هنا؟", haveAccount: "لديك حساب بالفعل؟",
  authTitle: "حسابك في Omax", authSub: "سجّل الدخول لاستخدام Omax، مساعدك في البرمجة. القاموس يبقى مجانيًا ومفتوحًا.",
  signingIn: "جارٍ تسجيل الدخول…", signingUp: "جارٍ إنشاء الحساب…", checkEmail: "تم إنشاء الحساب. افتح بريدك لتأكيده ثم سجّل الدخول.",
  invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا.", passwordShort: "يجب ألا تقل كلمة المرور عن 8 أحرف.", passwordMismatch: "كلمتا المرور غير متطابقتين.",
  emailTaken: "يوجد حساب بهذا البريد بالفعل. جرّب تسجيل الدخول.", invalidCredentials: "البريد أو كلمة المرور غير صحيحة.",
  emailNotConfirmed: "أكّد بريدك الإلكتروني أولًا ثم سجّل الدخول.", network: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مجددًا.",
  rateLimited: "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.", unknown: "حدث خطأ ما. حاول مرة أخرى.",
  activateTitle: "تفعيل Omax", activateSub: "أدخل كود التفعيل الذي حصلت عليه لفتح Omax.", code: "كود التفعيل",
  activate: "فعّل", activating: "جارٍ التفعيل…", codeEmpty: "أدخل كود التفعيل.", invalidCode: "هذا الكود غير صالح.",
  usedCode: "تم استخدام هذا الكود من قبل.", expiredCode: "انتهت صلاحية هذا الكود.", activated: "Omax مفعّل حتى {date}.", extendedMsg: "تم تمديد الاشتراك حتى {date}.",
  goOmax: "افتح Omax", signedInAs: "مسجّل الدخول باسم {email}",
  needSignIn: "سجّل الدخول لاستخدام Omax", needSignInSub: "يحتاج Omax إلى حساب. محادثاتك المحفوظة تبقى على هذا الجهاز.",
  needActivation: "التفعيل مطلوب", needActivationSub: "لا يوجد اشتراك Omax مفعّل في حسابك بعد.",
  expired: "انتهى الاشتراك", expiredSub: "أدخل كود تفعيل جديدًا لمتابعة استخدام Omax.",
  replaced: "Omax مستخدم على جهاز آخر", replacedSub: "يمكن تفعيل حسابك على جهاز واحد فقط في نفس الوقت.", useHere: "استخدم Omax على هذا الجهاز",
  checking: "جارٍ التحقق من صلاحيتك…", account: "الحساب", videoFallback: "تعلّم البرمجة مصطلحًا واضحًا تلو الآخر — ومعك Omax.",
};
export type AuthKey = keyof D;
export const authDicts: Record<Lang, D> = { en, ar };
export const authT = (lang: Lang, k: AuthKey, v: Record<string, string> = {}) => authDicts[lang][k].replace(/\{(\w+)\}/g, (_, x: string) => v[x] ?? "");
