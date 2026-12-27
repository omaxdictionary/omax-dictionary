import type { Term } from "../data";

// New Web Development terms. Content is hand-written; HTML is described as a markup language, never a programming language.
export const webTerms: Term[] = [
  {
    slug: "html", title: "HTML", category: "web", subcategory: "web-html", level: "beginner", tags: ["markup", "structure"],
    order: 1, importance: 3, popularity: 3,
    summary: { en: "The markup language that gives a web page its structure.", eg: "لغة الترميز اللي بتدي صفحة الويب هيكلها.", sa: "لغة الترميز اللي تعطي صفحة الويب هيكلها.", msa: "لغة الترميز التي تمنح صفحة الويب بنيتها." },
    explanation: {
      en: "HTML (HyperText Markup Language) uses tags like <h1>, <p> and <a> to describe what each part of a page is: a heading, a paragraph, a link. It is a markup language, not a programming language — it has no variables, conditions or loops. The browser reads it and builds the page; CSS then styles it and JavaScript adds behavior.",
      eg: "الـ HTML بيستخدم تاجات زي <h1> و <p> و <a> عشان يوصف كل جزء في الصفحة: عنوان، فقرة، لينك. هي لغة ترميز مش لغة برمجة — مفيهاش متغيرات ولا شروط ولا لوبس. المتصفح بيقراها ويبني الصفحة، وبعدين CSS بيظبط الشكل وجافاسكريبت بتضيف التفاعل.",
      sa: "الـ HTML تستخدم وسوم مثل <h1> و <p> و <a> عشان توصف كل جزء في الصفحة: عنوان، فقرة، رابط. هي لغة ترميز مو لغة برمجة — ما فيها متغيرات ولا شروط ولا حلقات. المتصفح يقراها ويبني الصفحة، بعدين CSS يضبط الشكل وجافاسكريبت تضيف التفاعل.",
      msa: "تستخدم HTML (لغة ترميز النص التشعبي) وسومًا مثل <h1> و<p> و<a> لوصف كل جزء من الصفحة: عنوان أو فقرة أو رابط. وهي لغة ترميز لا لغة برمجة؛ فلا تحتوي على متغيرات أو شروط أو حلقات. يقرؤها المتصفح ليبني الصفحة، ثم تتولى CSS التنسيق وتضيف جافاسكريبت السلوك.",
    },
    deep: {
      en: "Good HTML is semantic: choose the element that matches the meaning (<nav>, <button>, <article>) instead of generic <div>s. Semantic markup helps screen readers, search engines and other developers. The browser turns HTML into a tree of elements called the DOM, which CSS and JavaScript then work with.",
      eg: "الـ HTML الكويس بيكون semantic: اختار العنصر اللي معناه مناسب (<nav> و <button> و <article>) بدل ما تستخدم <div> في كل حتة. ده بيساعد قارئات الشاشة ومحركات البحث والمطورين التانيين. المتصفح بيحول الـ HTML لشجرة عناصر اسمها DOM، وهي اللي CSS وجافاسكريبت بيشتغلوا عليها.",
      sa: "الـ HTML الزين يكون semantic: اختر العنصر اللي معناه مناسب (<nav> و <button> و <article>) بدل ما تستخدم <div> في كل مكان. هذا يساعد قارئات الشاشة ومحركات البحث والمطورين الثانيين. المتصفح يحوّل الـ HTML لشجرة عناصر اسمها DOM، وهي اللي يشتغل عليها CSS وجافاسكريبت.",
      msa: "تكون HTML الجيدة دلالية: اختر العنصر الذي يطابق المعنى (<nav> و <button> و <article>) بدلًا من عناصر <div> العامة. يساعد ذلك قارئات الشاشة ومحركات البحث والمطورين الآخرين. ويحوّل المتصفح HTML إلى شجرة عناصر تُسمى DOM تعمل عليها CSS وجافاسكريبت.",
    },
    analogy: {
      en: "HTML is the frame and labeled rooms of a house; CSS is the paint and furniture; JavaScript is the electricity that makes things respond.",
      eg: "الـ HTML هو هيكل البيت وأوضه المتسمية، والـ CSS هو الدهان والعفش، وجافاسكريبت هي الكهربا اللي بتخلي الحاجات تستجيب.",
      sa: "الـ HTML هو هيكل البيت وغرفه المسمّاة، والـ CSS هو الصبغ والأثاث، وجافاسكريبت هي الكهرباء اللي تخلي الأشياء تستجيب.",
      msa: "HTML هي هيكل المنزل وغرفه المسمّاة، وCSS هي الطلاء والأثاث، وجافاسكريبت هي الكهرباء التي تجعل الأشياء تستجيب.",
    },
    useCases: [
      { en: "Structuring every web page: headings, text, links, images and forms.", eg: "بناء هيكل أي صفحة ويب: عناوين ونصوص ولينكات وصور وفورمز.", sa: "بناء هيكل أي صفحة ويب: عناوين ونصوص وروابط وصور ونماذج.", msa: "بناء بنية كل صفحة ويب: العناوين والنصوص والروابط والصور والنماذج." },
      { en: "Making content understandable to screen readers and search engines.", eg: "إن المحتوى يبقى مفهوم لقارئات الشاشة ومحركات البحث.", sa: "إن المحتوى يكون مفهوم لقارئات الشاشة ومحركات البحث.", msa: "جعل المحتوى مفهومًا لقارئات الشاشة ومحركات البحث." },
    ],
    mistakes: [
      { en: "Using <div> for everything, even buttons, which breaks keyboard and screen-reader access.", eg: "استخدام <div> لكل حاجة حتى الزراير، وده بيبوّظ الاستخدام بالكيبورد وقارئات الشاشة.", sa: "استخدام <div> لكل شي حتى الأزرار، وهذا يخرّب الاستخدام بالكيبورد وقارئات الشاشة.", msa: "استخدام <div> لكل شيء حتى الأزرار، مما يُفسد الوصول عبر لوحة المفاتيح وقارئات الشاشة." },
      { en: "Calling HTML a programming language — it describes structure; logic belongs in JavaScript.", eg: "إنك تقول إن HTML لغة برمجة — هي بتوصف الهيكل بس، والمنطق مكانه جافاسكريبت.", sa: "إنك تقول HTML لغة برمجة — هي توصف الهيكل بس، والمنطق مكانه جافاسكريبت.", msa: "وصف HTML بأنها لغة برمجة؛ فهي تصف البنية فقط، أما المنطق فمكانه جافاسكريبت." },
      { en: "Leaving out alt text on images.", eg: "إنك تنسى تكتب alt للصور.", sa: "إنك تنسى تكتب alt للصور.", msa: "إغفال النص البديل alt للصور." },
    ],
    codeLang: "html",
    code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>My first page</title>\n  </head>\n  <body>\n    <h1>Hello, World!</h1>\n    <p>HTML describes structure.</p>\n  </body>\n</html>`,
    run: {
      tools: { en: "Any text editor and a web browser.", eg: "أي محرر نصوص ومتصفح.", sa: "أي محرر نصوص ومتصفح.", msa: "أي محرر نصوص ومتصفح ويب." },
      steps: { en: "Save the code as index.html, then open the file in your browser.", eg: "احفظ الكود باسم index.html وافتح الملف في المتصفح.", sa: "احفظ الكود باسم index.html وافتح الملف في المتصفح.", msa: "احفظ الشيفرة باسم index.html ثم افتح الملف في المتصفح." },
    },
    example: { en: "A blog post page: <h1> for the title, <p> for paragraphs, <img> for the photo.", eg: "صفحة مقال: <h1> للعنوان، <p> للفقرات، <img> للصورة.", sa: "صفحة مقال: <h1> للعنوان، <p> للفقرات، <img> للصورة.", msa: "صفحة تدوينة: <h1> للعنوان و<p> للفقرات و<img> للصورة." },
    related: ["css", "http"],
    refs: [{ label: "MDN — HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" }],
  },
  {
    slug: "css", title: "CSS", category: "web", subcategory: "web-css", level: "beginner", tags: ["styling", "layout"],
    order: 2, importance: 3, popularity: 3, prereqs: ["html"],
    summary: { en: "The style sheet language that controls how HTML looks.", eg: "اللغة اللي بتتحكم في شكل الـ HTML.", sa: "اللغة اللي تتحكم في شكل الـ HTML.", msa: "لغة الأنماط التي تتحكم في مظهر HTML." },
    explanation: {
      en: "CSS (Cascading Style Sheets) works with rules: a selector picks HTML elements and declarations set properties like color, size and spacing. It handles presentation and layout, so you need HTML first to have something to style. When several rules target the same element, the cascade and specificity decide which one wins.",
      eg: "الـ CSS بيشتغل بقواعد: السيلكتور بيختار عناصر HTML، والخصائص بتحدد اللون والحجم والمسافات. هو مسؤول عن الشكل والتخطيط، فلازم يكون عندك HTML الأول عشان تنسقه. ولو أكتر من قاعدة على نفس العنصر، الـ cascade والـ specificity بيحددوا مين يكسب.",
      sa: "الـ CSS يشتغل بقواعد: المحدد (selector) يختار عناصر HTML، والخصائص تحدد اللون والحجم والمسافات. هو مسؤول عن الشكل والتخطيط، فلازم يكون عندك HTML أول عشان تنسقه. وإذا أكثر من قاعدة على نفس العنصر، الـ cascade والـ specificity يحددون مين يفوز.",
      msa: "تعمل CSS (أوراق الأنماط المتتالية) بالقواعد: يختار المحدِّد عناصر HTML وتضبط التصريحات خصائص مثل اللون والحجم والتباعد. وهي مسؤولة عن العرض والتخطيط، لذا تحتاج إلى HTML أولًا لتنسيقها. وعندما تستهدف عدة قواعد العنصر نفسه، يحدد التتالي والأولوية (specificity) القاعدة الفائزة.",
    },
    mistakes: [
      { en: "Forgetting units: padding: 16 is ignored; write padding: 16px.", eg: "تنسى الوحدة: padding: 16 بيتجاهل، اكتب padding: 16px.", sa: "تنسى الوحدة: padding: 16 ينتجاهل، اكتب padding: 16px.", msa: "نسيان الوحدات: padding: 16 تُتجاهل، والصحيح padding: 16px." },
      { en: "Fighting specificity with !important instead of simplifying selectors.", eg: "إنك تحل مشاكل الـ specificity بـ !important بدل ما تبسط السيلكتورز.", sa: "إنك تحل مشاكل الـ specificity بـ !important بدل ما تبسّط المحددات.", msa: "معالجة تعارض الأولوية بـ !important بدلًا من تبسيط المحددات." },
    ],
    codeLang: "css",
    code: `h1 {\n  color: teal;\n  font-size: 2rem;\n}\n\n.card {\n  padding: 16px;\n  border-radius: 12px;\n}`,
    example: { en: "Changing a site's brand color in one rule instead of editing every page.", eg: "تغيير لون البراند في الموقع كله من قاعدة واحدة بدل ما تعدل كل صفحة.", sa: "تغيير لون الهوية في الموقع كله من قاعدة وحدة بدل ما تعدّل كل صفحة.", msa: "تغيير لون العلامة التجارية للموقع كله بقاعدة واحدة بدلًا من تعديل كل صفحة." },
    related: ["html"],
    refs: [{ label: "MDN — CSS", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" }],
  },
];
