import type { Term } from "../data";

// Python domain terms: language-specific concepts and tools only.
export const pythonTerms: Term[] = [
  {
    slug: "python", title: "Python", category: "python", subcategory: "python-core", level: "beginner", tags: ["language", "hello-world"],
    order: 1, importance: 3, popularity: 3, prereqs: ["variable"],
    summary: { en: "A readable, general-purpose programming language.", eg: "لغة برمجة سهلة القراية وبتنفع في حاجات كتير.", sa: "لغة برمجة سهلة القراءة وتنفع في أشياء كثيرة.", msa: "لغة برمجة عامة الأغراض تتميز بسهولة القراءة." },
    explanation: {
      en: "Python is a programming language with clean, readable syntax: indentation (spaces at the start of a line) marks code blocks instead of braces. You write code in a .py file and the Python interpreter runs it line by line. It is widely used for automation scripts, data analysis, machine learning and web backends.",
      eg: "بايثون لغة برمجة كتابتها نضيفة وسهلة: المسافات في أول السطر (indentation) هي اللي بتحدد البلوكات بدل الأقواس. بتكتب الكود في ملف .py والمفسر (interpreter) بتاع بايثون بيشغله سطر سطر. بتستخدم كتير في سكربتات الأتمتة وتحليل البيانات والذكاء الاصطناعي والباك إند.",
      sa: "بايثون لغة برمجة كتابتها مرتبة وسهلة: المسافات في بداية السطر (indentation) هي اللي تحدد البلوكات بدل الأقواس. تكتب الكود في ملف .py ومفسّر بايثون يشغله سطر سطر. تستخدم كثير في سكربتات الأتمتة وتحليل البيانات والذكاء الاصطناعي والباك إند.",
      msa: "بايثون لغة برمجة ذات صياغة واضحة ومقروءة؛ إذ تُحدَّد كتل الشيفرة بالإزاحة (المسافات في بداية السطر) بدلًا من الأقواس. تكتب الشيفرة في ملف ‎.py ثم ينفّذها مفسّر بايثون سطرًا بسطر. وتُستخدم على نطاق واسع في سكربتات الأتمتة وتحليل البيانات وتعلّم الآلة والخوادم.",
    },
    deep: {
      en: "Python is dynamically typed: a variable doesn't declare its type, the value carries it. Python 3 is the current version; Python 2 reached end of life in 2020, so follow Python 3 tutorials. Its large standard library and the packages you install with pip cover most everyday tasks.",
      eg: "بايثون dynamically typed: المتغير مش بيحدد نوعه، القيمة هي اللي شايلة النوع. النسخة الحالية Python 3، و Python 2 اتوقف دعمها سنة 2020، فاتبع شروحات Python 3. المكتبة القياسية الكبيرة والباكدجات اللي بتتثبت بـ pip بتغطي أغلب المهام اليومية.",
      sa: "بايثون dynamically typed: المتغير ما يحدد نوعه، القيمة هي اللي تحمل النوع. النسخة الحالية Python 3، و Python 2 انتهى دعمها في 2020، فاتبع شروحات Python 3. المكتبة القياسية الكبيرة والحزم اللي تثبتها بـ pip تغطي أغلب المهام اليومية.",
      msa: "بايثون ديناميكية الأنواع: لا يُصرّح المتغير بنوعه، بل تحمل القيمة نوعها. الإصدار الحالي هو Python 3، وقد انتهى دعم Python 2 عام 2020، لذا اتبع شروحات Python 3. وتغطي مكتبتها القياسية الكبيرة والحزم المثبّتة عبر pip معظم المهام اليومية.",
    },
    analogy: {
      en: "Python reads almost like a clear recipe: each indented step belongs to the instruction above it.",
      eg: "بايثون بتتقري تقريبًا زي وصفة أكل واضحة: كل خطوة مزقوقة لجوه تابعة للخطوة اللي فوقها.",
      sa: "بايثون تنقرا تقريبًا مثل وصفة طبخ واضحة: كل خطوة مزاحة لداخل تابعة للي فوقها.",
      msa: "تُقرأ بايثون تقريبًا كوصفة طبخ واضحة: كل خطوة مُزاحة تتبع التعليمة التي فوقها.",
    },
    useCases: [
      { en: "Automating repetitive tasks like renaming files.", eg: "أتمتة المهام المتكررة زي تغيير أسماء الملفات.", sa: "أتمتة المهام المتكررة مثل تغيير أسماء الملفات.", msa: "أتمتة المهام المتكررة مثل إعادة تسمية الملفات." },
      { en: "Analyzing data and building machine-learning models.", eg: "تحليل البيانات وبناء موديلات تعلم آلة.", sa: "تحليل البيانات وبناء نماذج تعلم آلة.", msa: "تحليل البيانات وبناء نماذج تعلّم الآلة." },
      { en: "Writing web backends and APIs.", eg: "كتابة باك إند وواجهات API.", sa: "كتابة باك إند وواجهات API.", msa: "كتابة الخوادم وواجهات API." },
    ],
    mistakes: [
      { en: "Mixing tabs and spaces or misaligning indentation, which raises IndentationError.", eg: "إنك تخلط tabs ومسافات أو الإزاحة متكونش مظبوطة، فيطلعلك IndentationError.", sa: "إنك تخلط tabs ومسافات أو الإزاحة ما تكون مضبوطة، فيطلع لك IndentationError.", msa: "الخلط بين علامات الجدولة والمسافات أو عدم ضبط الإزاحة، مما يسبب IndentationError." },
      { en: "Following old Python 2 tutorials: print \"hi\" without parentheses fails in Python 3.", eg: "إنك تمشي ورا شروحات Python 2 القديمة: print \"hi\" من غير أقواس مش هتشتغل في Python 3.", sa: "إنك تتبع شروحات Python 2 القديمة: print \"hi\" بدون أقواس ما تشتغل في Python 3.", msa: "اتباع شروحات Python 2 القديمة: فالأمر print \"hi\" دون أقواس يفشل في Python 3." },
    ],
    codeLang: "python",
    code: `print("Hello, World!")\n\nname = "Omar"\nif name:\n    print(f"Welcome, {name}")`,
    output: "Hello, World!\nWelcome, Omar",
    run: {
      tools: { en: "Python 3 (from python.org or your system's package manager) and a terminal.", eg: "Python 3 (من python.org أو مدير الحزم في جهازك) وتيرمينال.", sa: "Python 3 (من python.org أو مدير الحزم في جهازك) وتيرمينال.", msa: "Python 3 (من python.org أو مدير الحزم في نظامك) وطرفية (terminal)." },
      steps: { en: "Save the code as hello.py, open a terminal in that folder and run the command below. On Windows, use py hello.py.", eg: "احفظ الكود باسم hello.py، افتح تيرمينال في نفس الفولدر وشغّل الأمر اللي تحت. على ويندوز استخدم py hello.py.", sa: "احفظ الكود باسم hello.py، افتح تيرمينال في نفس المجلد وشغّل الأمر اللي تحت. في ويندوز استخدم py hello.py.", msa: "احفظ الشيفرة باسم hello.py، وافتح الطرفية في المجلد نفسه ونفّذ الأمر أدناه. على ويندوز استخدم py hello.py." },
      command: "python3 hello.py",
    },
    example: { en: "A script that renames hundreds of photos by date in seconds.", eg: "سكربت بيغير أسماء مئات الصور حسب التاريخ في ثواني.", sa: "سكربت يغيّر أسماء مئات الصور حسب التاريخ في ثواني.", msa: "سكربت يعيد تسمية مئات الصور حسب التاريخ في ثوانٍ." },
    related: ["python-list", "pip", "variable"],
    refs: [{ label: "Python docs — Tutorial", url: "https://docs.python.org/3/tutorial/" }],
  },
  {
    slug: "python-list", title: "List (Python)", category: "python", subcategory: "python-core", level: "beginner", tags: ["collections"],
    order: 2, importance: 3, popularity: 3, prereqs: ["python"],
    summary: { en: "Python's built-in ordered, changeable collection.", eg: "المجموعة المرتبة اللي تقدر تعدل فيها والموجودة جاهزة في بايثون.", sa: "المجموعة المرتبة القابلة للتعديل الجاهزة في بايثون.", msa: "المجموعة المرتبة القابلة للتعديل المدمجة في بايثون." },
    explanation: {
      en: "A list holds items in order inside square brackets. Indexes start at 0, and negative indexes count from the end (-1 is the last item). Lists grow and shrink with append() and pop(), and can hold mixed types.",
      eg: "الليست بتشيل عناصر بالترتيب جوه أقواس مربعة. الترقيم بيبدأ من 0، والأرقام السالبة بتعد من الآخر (-1 هو آخر عنصر). الليست بتكبر وتصغر بـ append() و pop()، وممكن تشيل أنواع مختلفة.",
      sa: "الـ list تحمل عناصر بالترتيب داخل أقواس مربعة. الترقيم يبدأ من 0، والأرقام السالبة تعد من الآخر (-1 هو آخر عنصر). تكبر وتصغر بـ append() و pop()، وتقدر تحمل أنواع مختلفة.",
      msa: "تحفظ القائمة (list) العناصر بالترتيب داخل أقواس مربعة. يبدأ الفهرس من 0، وتعدّ الفهارس السالبة من النهاية (‎-1 هو العنصر الأخير). تكبر القائمة وتصغر عبر append() وpop()، ويمكنها احتواء أنواع مختلفة.",
    },
    mistakes: [
      { en: "Reading an index that doesn't exist raises IndexError.", eg: "لو طلبت index مش موجود هيطلعلك IndexError.", sa: "إذا طلبت index مو موجود يطلع لك IndexError.", msa: "الوصول إلى فهرس غير موجود يسبب IndexError." },
      { en: "Writing b = a and expecting a copy — both names point to the same list; use a.copy().", eg: "تكتب b = a وتفتكرها نسخة — الاسمين بيشاوروا على نفس الليست؛ استخدم a.copy().", sa: "تكتب b = a وتحسبها نسخة — الاسمين يشيرون لنفس القائمة؛ استخدم a.copy().", msa: "كتابة b = a مع توقّع نسخة؛ فالاسمان يشيران إلى القائمة نفسها، والصحيح a.copy()." },
    ],
    codeLang: "python",
    code: `langs = ["Python", "JS", "Go"]\nlangs.append("Rust")\n\nprint(langs[0])    # Python\nprint(langs[-1])   # Rust\nprint(len(langs))  # 4`,
    output: "Python\nRust\n4",
    example: { en: "A to-do list where new tasks are appended and finished ones removed.", eg: "ليستة مهام بتضيف فيها المهام الجديدة وتشيل اللي خلصت.", sa: "قائمة مهام تضيف فيها المهام الجديدة وتشيل اللي خلصت.", msa: "قائمة مهام تُضاف إليها المهام الجديدة وتُحذف المنجزة." },
    related: ["python", "array"],
    refs: [{ label: "Python docs — More on Lists", url: "https://docs.python.org/3/tutorial/datastructures.html" }],
  },
  {
    slug: "pip", title: "pip", category: "python", subcategory: "python-tools", level: "beginner", tags: ["packages", "tooling"],
    order: 3, importance: 2, popularity: 3, prereqs: ["python"],
    summary: { en: "Python's standard tool for installing packages.", eg: "الأداة الأساسية في بايثون لتثبيت الباكدجات.", sa: "الأداة الأساسية في بايثون لتثبيت الحزم.", msa: "الأداة القياسية في بايثون لتثبيت الحزم." },
    explanation: {
      en: "pip downloads packages (reusable libraries) from the Python Package Index (PyPI) and installs them. Running it as python -m pip makes sure it installs into the same Python you run your code with. Use a virtual environment (venv) per project so each project keeps its own package versions.",
      eg: "الـ pip بينزل باكدجات (مكتبات جاهزة) من PyPI ويثبتها. لما تشغله كده python -m pip بتضمن إنه بيثبت على نفس البايثون اللي بتشغل بيه الكود. استخدم بيئة افتراضية (venv) لكل مشروع عشان كل مشروع يبقى ليه نسخ الباكدجات بتاعته.",
      sa: "الـ pip ينزّل حزم (مكتبات جاهزة) من PyPI ويثبتها. لما تشغله بالشكل python -m pip تضمن إنه يثبت على نفس البايثون اللي تشغّل فيه الكود. استخدم بيئة افتراضية (venv) لكل مشروع عشان كل مشروع يكون له نسخ حزمه الخاصة.",
      msa: "تنزّل أداة pip الحزم (مكتبات قابلة لإعادة الاستخدام) من فهرس حزم بايثون PyPI وتثبّتها. وتشغيلها بالصيغة python -m pip يضمن التثبيت في نسخة بايثون نفسها التي تشغّل بها شيفرتك. استخدم بيئة افتراضية (venv) لكل مشروع ليحتفظ كل مشروع بإصدارات حزمه.",
    },
    mistakes: [
      { en: "Installing packages globally for every project, causing version conflicts.", eg: "تثبيت الباكدجات على الجهاز كله لكل المشاريع، فيحصل تعارض في النسخ.", sa: "تثبيت الحزم على الجهاز كله لكل المشاريع، فيصير تعارض في الإصدارات.", msa: "تثبيت الحزم على مستوى النظام لكل المشاريع، مما يسبب تعارض الإصدارات." },
      { en: "Running pip from a different Python than the one running your code, then getting ModuleNotFoundError.", eg: "إنك تشغل pip من بايثون غير اللي بتشغل بيه الكود، فيطلعلك ModuleNotFoundError.", sa: "إنك تشغّل pip من بايثون غير اللي تشغّل فيه الكود، فيطلع لك ModuleNotFoundError.", msa: "تشغيل pip من نسخة بايثون مختلفة عن التي تشغّل الشيفرة، ثم ظهور ModuleNotFoundError." },
    ],
    codeLang: "bash",
    code: `python3 -m venv .venv          # Windows: py -m venv .venv\nsource .venv/bin/activate      # Windows: .venv\\Scripts\\activate\npython -m pip install requests\npython -m pip list`,
    example: { en: "Installing the requests library to call a web API from a script.", eg: "تثبيت مكتبة requests عشان تكلم API من سكربت.", sa: "تثبيت مكتبة requests عشان تكلم API من سكربت.", msa: "تثبيت مكتبة requests لاستدعاء واجهة ويب من سكربت." },
    related: ["python", "api"],
    refs: [
      { label: "pip documentation", url: "https://pip.pypa.io/en/stable/" },
      { label: "Python Packaging — Installing packages", url: "https://packaging.python.org/en/latest/tutorials/installing-packages/" },
    ],
  },
];
