import { webTerms } from "./content/web";
import { pythonTerms } from "./content/python";

export type Dialect = "eg" | "sa" | "msa";
export type Lang = "en" | "ar";
export type L = { en: string; eg: string; sa: string; msa: string };
export type Level = "beginner" | "intermediate" | "advanced";

export type T2 = { en: string; ar: string };
/** Stable per-domain accent; maps to the CSS variable --dom-<token> in styles.css. */
export type AccentToken = "basics" | "web" | "html" | "css" | "js" | "python" | "python-alt" | "data";
/** 1–3 scale. 3 = highest. Always a curated editorial judgment, never measured or external data. */
export type Rank = 1 | 2 | 3;

export interface Category {
  id: string; name: T2; icon: string;
  /** Parent domain id. Absent = top-level learning domain. */
  parent?: string;
  desc?: T2;
  /** Domains need an accent; subcategories fall back to their parent's. */
  accent?: AccentToken; accent2?: AccentToken;
  /** Display order among siblings. */
  order?: number;
  /** Domain ids worth learning first (prerequisite relation). */
  prereqs?: string[];
  /** Separate domains commonly used together (not parent/child). */
  worksWith?: { id: string; note: T2 }[];
}
export interface Term {
  slug: string; title: string;
  /** Always a top-level domain id. */
  category: string; level: Level; tags: string[];
  summary: L; explanation: L; codeLang: string; code: string;
  example: L; related: string[]; refs: { label: string; url: string }[];
  // ---- Optional, progressively filled metadata ----
  /** Subcategory id whose parent is `category`. */
  subcategory?: string;
  /** Curated position in the domain's beginner sequence (tie-breaker after prerequisites). */
  order?: number;
  /** Term slugs to learn first. */
  prereqs?: string[];
  /** Curated: how central the concept is (3 = essential). */
  importance?: Rank;
  /** Curated: how often learners meet it in everyday code (3 = constantly). Not usage statistics. */
  popularity?: Rank;
  // ---- Optional structured content (absent sections are hidden) ----
  /** Beginner explanation; falls back to `explanation`. */
  simple?: L;
  deep?: L; analogy?: L; useCases?: L[]; mistakes?: L[];
  /** Expected output of `code`. */
  output?: string;
  /** How to run the code example. */
  run?: { tools: L; steps: L; command?: string };
}

export const categories: Category[] = [
  { id: "basics", name: { en: "Fundamentals", ar: "الأساسيات" }, icon: "Blocks", accent: "basics", order: 1,
    desc: { en: "Core ideas every programming language shares: storing values and reusing code.", ar: "أفكار أساسية تشترك فيها كل لغات البرمجة: تخزين القيم وإعادة استخدام الكود." } },
  { id: "basics-blocks", parent: "basics", name: { en: "Building blocks", ar: "اللبنات الأساسية" }, icon: "Blocks", order: 1,
    desc: { en: "Variables and functions.", ar: "المتغيرات والدوال." } },

  { id: "web", name: { en: "Web Development", ar: "تطوير الويب" }, icon: "Globe", accent: "web", order: 2,
    desc: { en: "How web pages are structured, styled and connected to servers.", ar: "كيف تُبنى صفحات الويب وتُنسَّق وتتصل بالخوادم." },
    worksWith: [{ id: "js", note: { en: "JavaScript adds behavior and interactivity to pages.", ar: "جافاسكريبت تضيف السلوك والتفاعل إلى الصفحات." } }] },
  { id: "web-html", parent: "web", name: { en: "HTML", ar: "HTML" }, icon: "FileCode", accent: "html", order: 1,
    desc: { en: "Markup language for document structure — not a programming language.", ar: "لغة ترميز لبنية الصفحة — وليست لغة برمجة." } },
  { id: "web-css", parent: "web", name: { en: "CSS", ar: "CSS" }, icon: "Palette", accent: "css", order: 2,
    desc: { en: "Style sheet language for presentation: layout, color and type.", ar: "لغة أنماط للعرض: التخطيط والألوان والخطوط." } },
  { id: "web-network", parent: "web", name: { en: "HTTP & APIs", ar: "HTTP والواجهات البرمجية" }, icon: "Globe", order: 3,
    desc: { en: "How browsers, servers and apps exchange data.", ar: "كيف تتبادل المتصفحات والخوادم والتطبيقات البيانات." } },

  { id: "js", name: { en: "JavaScript", ar: "جافاسكريبت" }, icon: "Braces", accent: "js", order: 3, prereqs: ["basics"],
    desc: { en: "The programming language of the browser, also used on servers.", ar: "لغة البرمجة الخاصة بالمتصفح، وتُستخدم أيضًا على الخوادم." },
    worksWith: [{ id: "web", note: { en: "Runs in the browser to make HTML and CSS pages interactive.", ar: "تعمل في المتصفح لجعل صفحات HTML و CSS تفاعلية." } }] },
  { id: "js-functions", parent: "js", name: { en: "Functions & scope", ar: "الدوال والنطاق" }, icon: "Braces", order: 1,
    desc: { en: "How JavaScript functions see and keep variables.", ar: "كيف ترى دوال جافاسكريبت المتغيرات وتحتفظ بها." } },
  { id: "js-async", parent: "js", name: { en: "Asynchronous code", ar: "الكود غير المتزامن" }, icon: "Braces", order: 2,
    desc: { en: "Waiting for results without freezing the page.", ar: "انتظار النتائج دون تجميد الصفحة." } },

  { id: "python", name: { en: "Python", ar: "بايثون" }, icon: "Terminal", accent: "python", accent2: "python-alt", order: 4, prereqs: ["basics"],
    desc: { en: "A general-purpose language known for readable syntax, used for automation, data and backends.", ar: "لغة متعددة الاستخدامات معروفة بوضوح كتابتها، تُستخدم في الأتمتة والبيانات والخوادم." },
    worksWith: [{ id: "data", note: { en: "Python's list and dict are built-in versions of these structures.", ar: "‏list و dict في بايثون نسخ مدمجة من هذه الهياكل." } }] },
  { id: "python-core", parent: "python", name: { en: "Language basics", ar: "أساسيات اللغة" }, icon: "Terminal", order: 1,
    desc: { en: "Running code and core built-in types.", ar: "تشغيل الكود والأنواع المدمجة الأساسية." } },
  { id: "python-tools", parent: "python", name: { en: "Tools & packages", ar: "الأدوات والحزم" }, icon: "Package", order: 2,
    desc: { en: "Installing and managing libraries.", ar: "تثبيت المكتبات وإدارتها." } },

  { id: "data", name: { en: "Data Structures", ar: "هياكل البيانات" }, icon: "Network", accent: "data", order: 5, prereqs: ["basics"],
    desc: { en: "Ways to organize values so programs can find and change them efficiently.", ar: "طرق لتنظيم القيم حتى تجدها البرامج وتعدّلها بكفاءة." } },
  { id: "data-collections", parent: "data", name: { en: "Collections", ar: "المجموعات" }, icon: "Network", order: 1,
    desc: { en: "Ways to group many values.", ar: "طرق لتجميع قيم كثيرة." } },
];

const baseTerms: Term[] = [
  {
    slug: "variable", title: "Variable", category: "basics", level: "beginner", tags: ["memory", "syntax"],
    subcategory: "basics-blocks", order: 1, importance: 3, popularity: 3,
    summary: { en: "A named container that stores a value.", eg: "اسم بنشيل فيه قيمة عشان نستخدمها بعدين.", sa: "اسم نحفظ فيه قيمة عشان نرجع لها بعدين.", msa: "اسمٌ يُخزَّن فيه قيمة لاستخدامها لاحقًا." },
    explanation: { en: "Variables let your program remember things. You give a value a name, then read or change it later. In JavaScript use const for values that never get reassigned and let for ones that do.", eg: "المتغير بيخلي البرنامج يفتكر حاجات. بتدي القيمة اسم وترجع تقراها أو تغيرها. في جافاسكريبت استخدم const للحاجة اللي مش هتتغير و let للي هتتغير.", sa: "المتغير يخلي البرنامج يتذكر أشياء. تعطي القيمة اسم وترجع تقراها أو تغيّرها. في جافاسكريبت استخدم const للشي اللي ما راح يتغير و let للي بيتغير.", msa: "تتيح المتغيرات للبرنامج تذكّر البيانات؛ إذ تُسمّي قيمةً ثم تقرؤها أو تعدّلها لاحقًا. في جافاسكريبت استخدم const للقيم الثابتة و let للقيم القابلة لإعادة الإسناد." },
    codeLang: "javascript", code: `const name = "Omar";\nlet score = 0;\n\nscore = score + 10;\nconsole.log(name, score); // Omar 10`,
    example: { en: "A shopping cart keeps a total variable that grows as items are added.", eg: "عربية التسوق فيها متغير total بيزيد كل ما تضيف منتج.", sa: "سلة المشتريات فيها متغير total يزيد كل ما تضيف منتج.", msa: "تحتفظ سلة التسوق بمتغير total يزداد مع كل منتج يُضاف." },
    output: "Omar 10",
    deep: { en: "A variable is a name bound to a value in memory. In JavaScript, const stops the name from being reassigned (an object it holds can still change inside), let allows reassignment, and the older var has function-wide scope and is best avoided in new code.", eg: "المتغير اسم مربوط بقيمة في الذاكرة. في جافاسكريبت const بيمنع إنك تدي الاسم قيمة جديدة (بس لو شايل object ممكن محتواه يتغير)، و let بيسمح بالتغيير، و var القديم نطاقه الفانكشن كلها والأحسن تتجنبه في الكود الجديد.", sa: "المتغير اسم مربوط بقيمة في الذاكرة. في جافاسكريبت const يمنع إنك تعطي الاسم قيمة جديدة (بس لو يحمل object ممكن محتواه يتغير)، و let يسمح بالتغيير، و var القديم نطاقه الدالة كلها والأفضل تتجنبه في الكود الجديد.", msa: "المتغير اسمٌ مرتبط بقيمة في الذاكرة. في جافاسكريبت تمنع const إعادة إسناد الاسم (وإن ظل محتوى الكائن الذي يحمله قابلًا للتغيير)، وتسمح let بإعادة الإسناد، أما var القديمة فنطاقها الدالة كاملة ويُفضّل تجنبها في الشيفرة الحديثة." },
    analogy: { en: "A labeled box: the label is the name and what's inside is the value. With let you can swap the contents; with const the label stays on the same box.", eg: "علبة عليها ليبل: الليبل هو الاسم واللي جواها هو القيمة. مع let تقدر تبدل اللي جوه، ومع const الليبل بيفضل على نفس العلبة.", sa: "صندوق عليه ملصق: الملصق هو الاسم واللي داخله هو القيمة. مع let تقدر تبدّل اللي داخله، ومع const الملصق يظل على نفس الصندوق.", msa: "صندوق عليه ملصق: الملصق هو الاسم ومحتواه هو القيمة. مع let يمكنك استبدال المحتوى، ومع const يبقى الملصق على الصندوق نفسه." },
    useCases: [
      { en: "Keeping a running total or score.", eg: "تحتفظ بمجموع أو سكور بيزيد.", sa: "تحتفظ بمجموع أو نتيجة تزيد.", msa: "الاحتفاظ بمجموع متراكم أو نتيجة." },
      { en: "Holding what a user typed into a form.", eg: "تشيل اللي المستخدم كتبه في فورم.", sa: "تحفظ اللي كتبه المستخدم في نموذج.", msa: "حفظ ما أدخله المستخدم في نموذج." },
    ],
    mistakes: [
      { en: "Using a let/const variable before its declaration throws a ReferenceError.", eg: "استخدام متغير let/const قبل ما تعرفه بيطلع ReferenceError.", sa: "استخدام متغير let/const قبل تعريفه يطلع ReferenceError.", msa: "استخدام متغير let/const قبل التصريح عنه يسبب ReferenceError." },
      { en: "Assuming const makes an object unchangeable — it only blocks reassignment.", eg: "إنك تفتكر إن const بيخلي الـ object ثابت — هو بيمنع إعادة الإسناد بس.", sa: "إنك تحسب const يخلي الـ object ثابت — هو يمنع إعادة الإسناد بس.", msa: "افتراض أن const تجعل الكائن غير قابل للتغيير؛ فهي تمنع إعادة الإسناد فقط." },
    ],
    related: ["scope", "function"], refs: [{ label: "MDN — let", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let" }],
  },
  {
    slug: "function", title: "Function", category: "basics", level: "beginner", tags: ["reuse", "syntax"],
    subcategory: "basics-blocks", order: 2, importance: 3, popularity: 3, prereqs: ["variable"],
    summary: { en: "A reusable block of code that performs a task.", eg: "حتة كود بتعمل مهمة وتقدر تستخدمها كذا مرة.", sa: "قطعة كود تسوي مهمة وتقدر تستخدمها أكثر من مرة.", msa: "كتلة برمجية قابلة لإعادة الاستخدام تؤدي مهمة محددة." },
    explanation: { en: "Functions take inputs (parameters), do some work, and optionally return an output. They keep code organized and avoid repetition.", eg: "الفانكشن بتاخد مدخلات، تشتغل عليها، وممكن ترجعلك نتيجة. بتنظم الكود وتمنع التكرار.", sa: "الدالة تاخذ مدخلات وتشتغل عليها وممكن ترجع لك نتيجة. ترتب الكود وتمنع التكرار.", msa: "تستقبل الدوال مُدخلات (معاملات) وتعالجها وقد تُعيد مُخرجًا، فتنظّم الشيفرة وتمنع التكرار." },
    codeLang: "javascript", code: `function greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\nconst add = (a, b) => a + b;\ngreet("Omar"); // "Hello, Omar!"`,
    example: { en: "A calculateTax(price) function used across every checkout page.", eg: "فانكشن calculateTax(price) بتستخدمها في كل صفحات الدفع.", sa: "دالة calculateTax(price) تستخدمها في كل صفحات الدفع.", msa: "دالة calculateTax(price) تُستخدم في جميع صفحات الدفع." },
    related: ["variable", "closure", "callback"], refs: [{ label: "MDN — Functions", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions" }],
  },
  {
    slug: "scope", title: "Scope", category: "js", level: "intermediate", tags: ["variables"],
    subcategory: "js-functions", order: 1, importance: 3, popularity: 2, prereqs: ["variable", "function"],
    summary: { en: "Where a variable is visible and usable in your code.", eg: "المكان اللي المتغير يبان ويتشاف فيه في الكود.", sa: "المكان اللي يكون فيه المتغير معروف ومتاح.", msa: "النطاق الذي يكون فيه المتغير مرئيًا وقابلًا للاستخدام." },
    explanation: { en: "Variables declared inside a block or function only exist there. Inner scopes can read outer variables, but not the other way around.", eg: "المتغير اللي بتعرفه جوه بلوك أو فانكشن بيعيش جواها بس. الجوه يشوف اللي بره، بس اللي بره مايشوفش اللي جوه.", sa: "المتغير اللي تعرّفه داخل بلوك أو دالة يعيش داخلها بس. الداخل يشوف الخارج، بس العكس لا.", msa: "المتغيرات المُعرّفة داخل كتلة أو دالة لا توجد إلا فيها؛ ويستطيع النطاق الداخلي قراءة الخارجي دون العكس." },
    codeLang: "javascript", code: `const app = "Dict";\nfunction show() {\n  const local = "inside";\n  console.log(app, local); // works\n}\nconsole.log(local); // ReferenceError`,
    example: { en: "A loop counter i that disappears once the loop finishes.", eg: "عداد اللوب i بيختفي أول ما اللوب يخلص.", sa: "عداد اللوب i يختفي أول ما يخلص اللوب.", msa: "عدّاد الحلقة i يختفي بانتهاء الحلقة." },
    related: ["variable", "closure"], refs: [{ label: "MDN — Scope", url: "https://developer.mozilla.org/en-US/docs/Glossary/Scope" }],
  },
  {
    slug: "closure", title: "Closure", category: "js", level: "advanced", tags: ["functions", "scope"],
    subcategory: "js-functions", order: 3, importance: 2, popularity: 2, prereqs: ["scope", "function"],
    summary: { en: "A function that remembers variables from where it was created.", eg: "فانكشن فاكرة المتغيرات اللي كانت حواليها وهي بتتعمل.", sa: "دالة تتذكر المتغيرات اللي كانت حولها وقت إنشائها.", msa: "دالة تحتفظ بالمتغيرات من البيئة التي أُنشئت فيها." },
    explanation: { en: "When a function is returned from another function, it keeps access to the outer function's variables — even after the outer one has finished running.", eg: "لما فانكشن ترجع فانكشن تانية، التانية بتفضل شايفة متغيرات الأولى حتى بعد ما تخلص.", sa: "لما دالة ترجع دالة ثانية، الثانية تظل تشوف متغيرات الأولى حتى بعد ما تخلص.", msa: "عندما تُعيد دالةٌ دالةً أخرى، تحتفظ الأخيرة بالوصول إلى متغيرات الأولى حتى بعد انتهاء تنفيذها." },
    codeLang: "javascript", code: `function counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = counter();\nnext(); // 1\nnext(); // 2`,
    example: { en: "A private click counter that no other code can reset.", eg: "عداد كليكات خاص محدش يقدر يصفره من بره.", sa: "عداد ضغطات خاص ما أحد يقدر يصفّره من برا.", msa: "عدّاد نقرات خاص لا يمكن لأي شيفرة خارجية إعادة ضبطه." },
    related: ["scope", "function", "callback"], refs: [{ label: "MDN — Closures", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures" }],
  },
  {
    slug: "callback", title: "Callback", category: "js", level: "intermediate", tags: ["async", "functions"],
    subcategory: "js-async", order: 2, importance: 3, popularity: 3, prereqs: ["function"],
    summary: { en: "A function passed into another function to be called later.", eg: "فانكشن بتبعتها لفانكشن تانية عشان تتنادى بعدين.", sa: "دالة ترسلها لدالة ثانية عشان تنادى بعدين.", msa: "دالة تُمرَّر إلى دالة أخرى لتُستدعى لاحقًا." },
    explanation: { en: "Callbacks let code say “when you're done, run this.” They power event handlers, array methods like map, and older async APIs.", eg: "الكولباك معناه \"لما تخلص شغّل ده\". بيستخدم في الأحداث و map والكود الأسينك القديم.", sa: "الكولباك معناه \"إذا خلصت شغّل هذا\". يستخدم في الأحداث و map والكود غير المتزامن القديم.", msa: "تتيح الاستدعاءات الراجعة قول «عند الانتهاء نفّذ هذا»، وتُستخدم في معالجات الأحداث ودوال المصفوفات مثل map." },
    codeLang: "javascript", code: `button.addEventListener("click", () => {\n  console.log("clicked!");\n});\n\n[1, 2, 3].map((n) => n * 2); // [2, 4, 6]`,
    example: { en: "Running a function after a file finishes uploading.", eg: "تشغيل فانكشن بعد ما الملف يخلص رفع.", sa: "تشغيل دالة بعد ما يخلص رفع الملف.", msa: "تنفيذ دالة بعد اكتمال رفع ملف." },
    related: ["promise", "function"], refs: [{ label: "MDN — Callback", url: "https://developer.mozilla.org/en-US/docs/Glossary/Callback_function" }],
  },
  {
    slug: "promise", title: "Promise", category: "js", level: "intermediate", tags: ["async"],
    subcategory: "js-async", order: 4, importance: 3, popularity: 3, prereqs: ["callback"],
    summary: { en: "An object representing a value that will be ready in the future.", eg: "وعد إن في قيمة هتيجي بعدين.", sa: "وعد إن فيه قيمة بتجي بعدين.", msa: "كائن يمثّل قيمة ستتوفر مستقبلًا." },
    explanation: { en: "A Promise is pending, then either fulfilled with a value or rejected with an error. async/await is a friendlier syntax on top of Promises.", eg: "البرومِس بيبدأ مستني، وبعدين ينجح بقيمة أو يفشل بإيرور. async/await طريقة أسهل للتعامل معاه.", sa: "البرومس يبدأ منتظر، بعدين ينجح بقيمة أو يفشل بخطأ. async/await طريقة أسهل للتعامل معه.", msa: "يبدأ الوعد معلّقًا ثم يُنجز بقيمة أو يُرفض بخطأ، و async/await صياغة أيسر فوقه." },
    codeLang: "javascript", code: `async function loadUser(id) {\n  try {\n    const res = await fetch(\`/api/users/\${id}\`);\n    return await res.json();\n  } catch (err) {\n    console.error(err);\n  }\n}`,
    example: { en: "Fetching weather data and showing it once it arrives.", eg: "تجيب بيانات الطقس وتعرضها أول ما توصل.", sa: "تجيب بيانات الطقس وتعرضها أول ما توصل.", msa: "جلب بيانات الطقس وعرضها فور وصولها." },
    related: ["callback", "http"], refs: [{ label: "MDN — Promise", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise" }],
  },
  {
    slug: "http", title: "HTTP", category: "web", level: "beginner", tags: ["network", "protocol"],
    subcategory: "web-network", order: 3, importance: 3, popularity: 2,
    summary: { en: "The protocol browsers and servers use to talk.", eg: "اللغة اللي المتصفح والسيرفر بيتكلموا بيها.", sa: "اللغة اللي يتكلم فيها المتصفح مع السيرفر.", msa: "البروتوكول الذي يتواصل به المتصفح والخادم." },
    explanation: { en: "A client sends a request (method, URL, headers, body) and the server replies with a status code and a response. GET reads, POST creates, PUT/PATCH update, DELETE removes.", eg: "الكلاينت بيبعت ريكوست والسيرفر يرد بكود حالة ورد. GET للقراءة، POST للإضافة، PUT/PATCH للتعديل، DELETE للمسح.", sa: "العميل يرسل طلب والسيرفر يرد بكود حالة ورد. GET للقراءة، POST للإضافة، PUT/PATCH للتعديل، DELETE للحذف.", msa: "يرسل العميل طلبًا ويردّ الخادم برمز حالة واستجابة. GET للقراءة و POST للإنشاء و PUT/PATCH للتحديث و DELETE للحذف." },
    codeLang: "http", code: `GET /api/terms/closure HTTP/1.1\nHost: devdict.app\nAccept: application/json\n\nHTTP/1.1 200 OK\nContent-Type: application/json`,
    example: { en: "Opening any website sends a GET request for its HTML.", eg: "أول ما تفتح أي موقع بيتبعت GET عشان يجيب الـ HTML.", sa: "أول ما تفتح أي موقع ينرسل GET عشان يجيب الـ HTML.", msa: "فتح أي موقع يُرسل طلب GET لجلب صفحة HTML." },
    related: ["api", "promise"], refs: [{ label: "MDN — HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP" }],
  },
  {
    slug: "api", title: "API", category: "web", level: "beginner", tags: ["integration"],
    subcategory: "web-network", order: 4, importance: 3, popularity: 3, prereqs: ["http"],
    summary: { en: "A contract that lets programs talk to each other.", eg: "اتفاق بيخلي البرامج تكلم بعض.", sa: "اتفاق يخلي البرامج تتكلم مع بعض.", msa: "واجهة تتيح للبرامج التواصل فيما بينها." },
    explanation: { en: "An API defines what you can ask for and what you'll get back, hiding the internals. Web APIs usually exchange JSON over HTTP.", eg: "الـ API بيحدد تطلب إيه وهترجعلك إيه من غير ما تعرف التفاصيل اللي جوه. غالبًا بيبعت JSON على HTTP.", sa: "الـ API يحدد وش تطلب ووش يرجع لك بدون ما تعرف التفاصيل الداخلية. غالبًا يرسل JSON عبر HTTP.", msa: "تحدد الواجهة ما يمكن طلبه وما سيُعاد مع إخفاء التفاصيل الداخلية، وغالبًا تتبادل JSON عبر HTTP." },
    codeLang: "javascript", code: `const res = await fetch("https://api.github.com/users/octocat");\nconst user = await res.json();\nconsole.log(user.name);`,
    example: { en: "A weather app pulling forecasts from a weather service API.", eg: "تطبيق طقس بيجيب التوقعات من API خدمة طقس.", sa: "تطبيق طقس يجيب التوقعات من API خدمة طقس.", msa: "تطبيق طقس يجلب التوقعات من واجهة خدمة أرصاد." },
    related: ["http", "promise"], refs: [{ label: "MDN — API", url: "https://developer.mozilla.org/en-US/docs/Glossary/API" }],
  },
  {
    slug: "array", title: "Array", category: "data", level: "beginner", tags: ["collections"],
    subcategory: "data-collections", order: 1, importance: 3, popularity: 3,
    summary: { en: "An ordered list of values accessed by index.", eg: "ليستة مرتبة من القيم بتوصلها بالرقم.", sa: "قائمة مرتبة من القيم توصل لها بالرقم.", msa: "قائمة مرتبة من القيم يُوصل إليها بالفهرس." },
    explanation: { en: "Arrays hold items in order, starting at index 0. Reading by index is fast; inserting in the middle is slower because items must shift.", eg: "الأراي بيحط العناصر بالترتيب ويبدأ من 0. القراءة بالرقم سريعة، بس الإضافة في النص أبطأ.", sa: "المصفوفة تحط العناصر بالترتيب وتبدأ من 0. القراءة بالرقم سريعة، بس الإضافة بالنص أبطأ.", msa: "تحفظ المصفوفات العناصر مرتبةً بدءًا من الفهرس 0؛ القراءة بالفهرس سريعة والإدراج في المنتصف أبطأ." },
    codeLang: "javascript", code: `const langs = ["JS", "Python", "Go"];\nlangs[0];        // "JS"\nlangs.push("Rust");\nlangs.length;    // 4`,
    example: { en: "A playlist of songs in the order they'll play.", eg: "بلاي ليست أغاني بالترتيب.", sa: "قائمة أغاني بالترتيب.", msa: "قائمة تشغيل أغانٍ وفق ترتيبها." },
    related: ["hash-map", "python-list"], refs: [{ label: "MDN — Array", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array" }],
  },
  {
    slug: "hash-map", title: "Hash Map", category: "data", level: "intermediate", tags: ["collections", "lookup"],
    subcategory: "data-collections", order: 2, importance: 3, popularity: 2, prereqs: ["array"],
    summary: { en: "Key–value storage with near-instant lookup.", eg: "تخزين مفتاح وقيمة والبحث فيه سريع جدًا.", sa: "تخزين مفتاح وقيمة والبحث فيه سريع مرة.", msa: "بنية تخزّن أزواج مفتاح وقيمة مع بحث شبه فوري." },
    explanation: { en: "A hash function turns each key into a slot position, so lookups are O(1) on average. In JavaScript, use Map or plain objects.", eg: "فانكشن الهاش بتحول المفتاح لمكان، فالبحث O(1) في المتوسط. في جافاسكريبت استخدم Map.", sa: "دالة الهاش تحوّل المفتاح لمكان، فالبحث O(1) بالمتوسط. في جافاسكريبت استخدم Map.", msa: "تحوّل دالة التجزئة كل مفتاح إلى موضع، فيكون البحث O(1) في المتوسط. استخدم Map في جافاسكريبت." },
    codeLang: "javascript", code: `const ages = new Map();\nages.set("omar", 27);\nages.get("omar"); // 27\nages.has("sara"); // false`,
    example: { en: "A phone contacts list: look up a number by name instantly.", eg: "جهات الاتصال: تدور على رقم بالاسم على طول.", sa: "جهات الاتصال: تدوّر رقم بالاسم على طول.", msa: "قائمة جهات الاتصال: إيجاد رقم بالاسم فورًا." },
    related: ["array"], refs: [{ label: "MDN — Map", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" }],
  },
];

export const terms: Term[] = [...baseTerms, ...webTerms, ...pythonTerms];

export const termBySlug = (s: string) => terms.find((t) => t.slug === s);

export interface LearningPath { id: string; title: { en: string; ar: string }; desc: { en: string; ar: string }; steps: string[] }
export const paths: LearningPath[] = [
  { id: "first-steps", title: { en: "First Steps in Code", ar: "أولى خطواتك في البرمجة" }, desc: { en: "The building blocks every program uses.", ar: "اللبنات التي يقوم عليها أي برنامج." }, steps: ["variable", "function", "array", "scope"] },
  { id: "async-js", title: { en: "Async JavaScript", ar: "جافاسكريبت غير المتزامنة" }, desc: { en: "From callbacks to async/await.", ar: "من الكولباك إلى async/await." }, steps: ["function", "callback", "promise", "closure"] },
  { id: "web-basics", title: { en: "Talking to the Web", ar: "التواصل مع الويب" }, desc: { en: "How apps fetch and send data.", ar: "كيف تجلب التطبيقات البيانات وترسلها." }, steps: ["http", "api", "promise", "hash-map"] },
];

export interface Comparison { id: string; a: string; b: string; rows: { aspect: { en: string; ar: string }; a: { en: string; ar: string }; b: { en: string; ar: string } }[] }
export const comparisons: Comparison[] = [
  { id: "array-vs-map", a: "array", b: "hash-map", rows: [
    { aspect: { en: "Access by", ar: "الوصول عن طريق" }, a: { en: "Numeric index", ar: "فهرس رقمي" }, b: { en: "Any key", ar: "أي مفتاح" } },
    { aspect: { en: "Order", ar: "الترتيب" }, a: { en: "Always ordered", ar: "مرتبة دائمًا" }, b: { en: "Insertion order (Map)", ar: "ترتيب الإدخال (Map)" } },
    { aspect: { en: "Find item", ar: "البحث عن عنصر" }, a: { en: "O(n) scan", ar: "O(n) مسح" }, b: { en: "O(1) average", ar: "O(1) في المتوسط" } },
    { aspect: { en: "Best for", ar: "الأنسب لـ" }, a: { en: "Lists & sequences", ar: "القوائم والتسلسلات" }, b: { en: "Lookups & caches", ar: "البحث والتخزين المؤقت" } },
  ]},
  { id: "callback-vs-promise", a: "callback", b: "promise", rows: [
    { aspect: { en: "Style", ar: "الأسلوب" }, a: { en: "Pass a function", ar: "تمرير دالة" }, b: { en: "Return an object", ar: "إرجاع كائن" } },
    { aspect: { en: "Chaining", ar: "التسلسل" }, a: { en: "Nests deeply", ar: "تداخل عميق" }, b: { en: ".then / await", ar: ".then / await" } },
    { aspect: { en: "Errors", ar: "الأخطاء" }, a: { en: "Manual err arg", ar: "معامل خطأ يدوي" }, b: { en: "try/catch, .catch", ar: "try/catch و .catch" } },
    { aspect: { en: "Modern use", ar: "الاستخدام الحديث" }, a: { en: "Events, array methods", ar: "الأحداث ودوال المصفوفات" }, b: { en: "Network & I/O", ar: "الشبكة والإدخال/الإخراج" } },
  ]},
  { id: "scope-vs-closure", a: "scope", b: "closure", rows: [
    { aspect: { en: "What it is", ar: "ما هو" }, a: { en: "Visibility rule", ar: "قاعدة الظهور" }, b: { en: "Function + memory", ar: "دالة + ذاكرة" } },
    { aspect: { en: "Lifetime", ar: "العمر" }, a: { en: "Ends with block", ar: "ينتهي بانتهاء الكتلة" }, b: { en: "Outlives its parent", ar: "يعيش بعد الدالة الأم" } },
    { aspect: { en: "Typical use", ar: "الاستخدام المعتاد" }, a: { en: "Avoid name clashes", ar: "تجنب تعارض الأسماء" }, b: { en: "Private state", ar: "حالة خاصة" } },
  ]},
];
