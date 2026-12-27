import { validateLearningCatalog, type LearningCatalog } from "./learning-catalog";

/**
 * Research shortlist imported as discovery records, not endorsements.
 * All records remain draft; none is recommendation-eligible until lesson-level
 * evidence, currentness, prerequisites and technical quality are reviewed.
 */
export const initialLearningCatalog: LearningCatalog = {
  creators: [
  {
    "id": "creator-elzero-web-school",
    "name": "Elzero Web School",
    "languages": [
      "ar"
    ],
    "subjects": [
      "python",
      "javascript",
      "html"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-codezilla",
    "name": "Codezilla",
    "languages": [
      "ar"
    ],
    "subjects": [
      "python"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-abdelrahman-gamal",
    "name": "Abdelrahman Gamal",
    "languages": [
      "ar"
    ],
    "subjects": [
      "python",
      "javascript"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-bro-code",
    "name": "Bro Code",
    "languages": [
      "en"
    ],
    "subjects": [
      "python"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-programming-with-mosh",
    "name": "Programming with Mosh",
    "languages": [
      "en"
    ],
    "subjects": [
      "python"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-freecodecamp",
    "name": "freeCodeCamp",
    "languages": [
      "en"
    ],
    "subjects": [
      "javascript",
      "html-css",
      "cpp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-tarmeez-academy",
    "name": "Tarmeez Academy",
    "languages": [
      "ar"
    ],
    "subjects": [
      "javascript"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-kevin-powell",
    "name": "Kevin Powell",
    "languages": [
      "en"
    ],
    "subjects": [
      "html-css"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-microsoft-learn",
    "name": "Microsoft Learn",
    "languages": [
      "en"
    ],
    "subjects": [
      "csharp"
    ],
    "reviewStatus": "draft",
    "platform": "Microsoft Learn"
  },
  {
    "id": "creator-piece-of-cake-dev",
    "name": "Piece of Cake Dev",
    "languages": [
      "ar"
    ],
    "subjects": [
      "csharp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-elamir",
    "name": "ElAmir",
    "languages": [
      "ar"
    ],
    "subjects": [
      "csharp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-mohamed-shoushan",
    "name": "Mohamed Shoushan",
    "languages": [
      "ar"
    ],
    "subjects": [
      "csharp",
      "cpp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-mohamed-el-bahrawy",
    "name": "Mohamed El Bahrawy",
    "languages": [
      "ar"
    ],
    "subjects": [
      "csharp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-mostafa-saad",
    "name": "Mostafa Saad",
    "languages": [
      "ar"
    ],
    "subjects": [
      "cpp",
      "algorithms"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-adel-nasim",
    "name": "Adel Nasim",
    "languages": [
      "ar"
    ],
    "subjects": [
      "cpp"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-learncpp-com",
    "name": "LearnCpp.com",
    "languages": [
      "en"
    ],
    "subjects": [
      "cpp"
    ],
    "reviewStatus": "draft",
    "platform": "Website"
  },
  {
    "id": "creator-abdul-bari",
    "name": "Abdul Bari",
    "languages": [
      "en"
    ],
    "subjects": [
      "algorithms"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-william-fiset",
    "name": "William Fiset",
    "languages": [
      "en"
    ],
    "subjects": [
      "algorithms"
    ],
    "reviewStatus": "draft",
    "platform": "YouTube"
  },
  {
    "id": "creator-harvard-university",
    "name": "Harvard University",
    "languages": [
      "en"
    ],
    "subjects": [
      "computer-science"
    ],
    "reviewStatus": "draft",
    "platform": "Online learning"
  }
],
  courses: [],
  resources: [
  {
    "id": "elzero-python",
    "type": "video",
    "title": "Elzero Web School — Python course",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs",
    "publisher": "Elzero Web School",
    "creatorId": "creator-elzero-web-school",
    "language": "ar",
    "subject": "python",
    "topic": "python-fundamentals",
    "learningObjective": "Follow the structured Python beginner sequence",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "codezilla-python",
    "type": "video",
    "title": "Codezilla — Python playlist",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLuXY3ddo_8nzrO74UeZQVZOb5-wIS6krJ",
    "publisher": "Codezilla",
    "creatorId": "creator-codezilla",
    "language": "ar",
    "subject": "python",
    "topic": "python-fundamentals",
    "learningObjective": "Compare an alternative Arabic Python learning path",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "abdelrahman-python",
    "type": "video",
    "title": "Abdelrahman Gamal — Python playlist",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLknwEmKsW8OsG8dnisr_-2WGyx7lpgGEE",
    "publisher": "Abdelrahman Gamal",
    "creatorId": "creator-abdelrahman-gamal",
    "language": "ar",
    "subject": "python",
    "topic": "python-fundamentals",
    "learningObjective": "Compare a structured Arabic Python course",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "brocode-python",
    "type": "video",
    "title": "Bro Code — Python Full Course",
    "canonicalUrl": "https://www.youtube.com/watch?v=ix9cRaBkVe0",
    "publisher": "Bro Code",
    "creatorId": "creator-bro-code",
    "language": "en",
    "subject": "python",
    "topic": "python-fundamentals",
    "learningObjective": "Learn Python fundamentals through examples and projects",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "project",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "mosh-python",
    "type": "video",
    "title": "Programming with Mosh — Python Full Course for Beginners",
    "canonicalUrl": "https://www.youtube.com/watch?v=K5KVEU3aaeQ",
    "publisher": "Programming with Mosh",
    "creatorId": "creator-programming-with-mosh",
    "language": "en",
    "subject": "python",
    "topic": "python-fundamentals",
    "learningObjective": "Compare a structured English Python beginner course",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "elzero-js",
    "type": "video",
    "title": "Elzero Web School — JavaScript 2021 playlist",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLDoPjvoNmBAx3kiplQR_oeDqLDBUDYwVv",
    "publisher": "Elzero Web School",
    "creatorId": "creator-elzero-web-school",
    "language": "ar",
    "subject": "javascript",
    "topic": "javascript-fundamentals",
    "learningObjective": "Learn JavaScript language fundamentals in Arabic",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "fcc-js",
    "type": "video",
    "title": "freeCodeCamp / StevenCodeCraft — JavaScript Course for Beginners",
    "canonicalUrl": "https://www.youtube.com/watch?v=Zi-Q0t4gMC8",
    "publisher": "freeCodeCamp",
    "creatorId": "creator-freecodecamp",
    "language": "en",
    "subject": "javascript",
    "topic": "javascript-fundamentals",
    "learningObjective": "Learn core JavaScript syntax and solve beginner exercises",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "abdelrahman-js",
    "type": "video",
    "title": "Abdelrahman Gamal — JavaScript playlist",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLknwEmKsW8OuTqUDaFRBiAViDZ5uI3VcE",
    "publisher": "Abdelrahman Gamal",
    "creatorId": "creator-abdelrahman-gamal",
    "language": "ar",
    "subject": "javascript",
    "topic": "javascript-fundamentals",
    "learningObjective": "Review an alternative Arabic JavaScript learning path",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "tarmeez-js",
    "type": "video",
    "title": "Tarmeez Academy — JavaScript playlist",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLYyqC4bNbCIeLEjcSPO61bsGPKEvYceb0",
    "publisher": "Tarmeez Academy",
    "creatorId": "creator-tarmeez-academy",
    "language": "ar",
    "subject": "javascript",
    "topic": "javascript-fundamentals",
    "learningObjective": "Review an alternative Arabic JavaScript learning path",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "elzero-html",
    "type": "video",
    "title": "Elzero Web School — Learn HTML in Arabic",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLDoPjvoNmBAw_t_XWUFbBX-c9MafPk9ji",
    "publisher": "Elzero Web School",
    "creatorId": "creator-elzero-web-school",
    "language": "ar",
    "subject": "html",
    "topic": "html-fundamentals",
    "learningObjective": "Learn document structure, semantic elements, forms and links",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "elzero-html-practice",
    "type": "other",
    "title": "Elzero Web School — HTML assignments",
    "canonicalUrl": "https://elzero.org/category/assignments/html-assignments/",
    "publisher": "Elzero Web School",
    "creatorId": "creator-elzero-web-school",
    "language": "ar",
    "subject": "html",
    "topic": "html-practice",
    "learningObjective": "Practice foundational HTML concepts with assignments",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "practice",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "kevinpowell-htmlcss",
    "type": "video",
    "title": "Kevin Powell — HTML & CSS for Absolute Beginners",
    "canonicalUrl": "https://www.youtube.com/watch?v=1L2YiWdaUDM",
    "publisher": "Kevin Powell",
    "creatorId": "creator-kevin-powell",
    "language": "en",
    "subject": "html-css",
    "topic": "html-css-fundamentals",
    "learningObjective": "Start HTML and CSS with an explicitly absolute-beginner course",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "project",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "fcc-htmlcss",
    "type": "video",
    "title": "freeCodeCamp / Per Harald Borgen — Learn HTML & CSS",
    "canonicalUrl": "https://www.youtube.com/watch?v=a_iQb1lnAEQ",
    "publisher": "freeCodeCamp",
    "creatorId": "creator-freecodecamp",
    "language": "en",
    "subject": "html-css",
    "topic": "html-css-practice",
    "learningObjective": "Learn HTML and CSS through projects and challenges",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "guided_project",
    "practiceSupport": "project",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "microsoft-csharp",
    "type": "article",
    "title": "Microsoft Learn — C# first steps",
    "canonicalUrl": "https://learn.microsoft.com/learn/paths/csharp-first-steps/",
    "publisher": "Microsoft Learn",
    "creatorId": "creator-microsoft-learn",
    "language": "en",
    "subject": "csharp",
    "topic": "csharp-fundamentals",
    "learningObjective": "Write first C# programs, use variables, strings and decisions",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "piececake-csharp",
    "type": "video",
    "title": "Piece of Cake Dev — C# Level A, lesson 1",
    "canonicalUrl": "https://www.youtube.com/watch?v=DZjjw4A0udE",
    "publisher": "Piece of Cake Dev",
    "creatorId": "creator-piece-of-cake-dev",
    "language": "ar",
    "subject": "csharp",
    "topic": "csharp-fundamentals",
    "learningObjective": "Understand C#, .NET and the purpose of the language",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "overview",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "elamir-csharp",
    "type": "video",
    "title": "ElAmir — C# Full Course for Beginners",
    "canonicalUrl": "https://www.youtube.com/watch?v=HF2fQ-o_qek",
    "publisher": "ElAmir",
    "creatorId": "creator-elamir",
    "language": "ar",
    "subject": "csharp",
    "topic": "csharp-fundamentals",
    "learningObjective": "Explore a long-form Arabic C# beginner course",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "shoushan-csharp",
    "type": "video",
    "title": "Mohamed Shoushan — C# Level 1 Basics",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLnzqK5HvcpwQLsXXXxx_mX3WvUEgGM0iA",
    "publisher": "Mohamed Shoushan",
    "creatorId": "creator-mohamed-shoushan",
    "language": "ar",
    "subject": "csharp",
    "topic": "csharp-fundamentals",
    "learningObjective": "Review an Arabic C# basics course and its .NET setup",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "bahrawy-csharp",
    "type": "video",
    "title": "Mohamed El Bahrawy — Learn C# in Arabic, lesson 1",
    "canonicalUrl": "https://www.youtube.com/watch?v=TRDeTwbhSPA",
    "publisher": "Mohamed El Bahrawy",
    "creatorId": "creator-mohamed-el-bahrawy",
    "language": "ar",
    "subject": "csharp",
    "topic": "csharp-fundamentals",
    "learningObjective": "Review a recent Arabic C# beginner-course entry point",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "overview",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "mostafa-cpp",
    "type": "video",
    "title": "Mostafa Saad — C++ Programming 4 Competitions",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLPt2dINI2MIZPFq6HyUB1Uhxdh1UDnZMS",
    "publisher": "Mostafa Saad",
    "creatorId": "creator-mostafa-saad",
    "language": "ar",
    "subject": "cpp",
    "topic": "cpp-fundamentals",
    "learningObjective": "Learn C++ fundamentals and bridge toward problem solving",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "adel-cpp",
    "type": "video",
    "title": "Adel Nasim — C++ from scratch",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLCInYL3l2AajFAiw4s1U4QbGszcQ-rAb3",
    "publisher": "Adel Nasim",
    "creatorId": "creator-adel-nasim",
    "language": "ar",
    "subject": "cpp",
    "topic": "cpp-fundamentals",
    "learningObjective": "Review an alternative Arabic C++ beginner course",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "shoushan-cpp",
    "type": "video",
    "title": "Mohamed Shoushan — C++ Level 1 Basics",
    "canonicalUrl": "https://www.youtube.com/playlist?list=PLnzqK5HvcpwQ_nQt-hKGAEIDJjTJBCV02",
    "publisher": "Mohamed Shoushan",
    "creatorId": "creator-mohamed-shoushan",
    "language": "ar",
    "subject": "cpp",
    "topic": "cpp-fundamentals",
    "learningObjective": "Review an Arabic C++ basics sequence",
    "level": "beginner",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "fcc-cpp20",
    "type": "video",
    "title": "freeCodeCamp / Daniel Gakwaya — C++20 course",
    "canonicalUrl": "https://www.youtube.com/watch?v=8jLOx1hD3_o",
    "publisher": "freeCodeCamp",
    "creatorId": "creator-freecodecamp",
    "language": "en",
    "subject": "cpp",
    "topic": "cpp-fundamentals",
    "learningObjective": "Learn modern C++ through a long-form structured course",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "fundamentals",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "learncpp",
    "type": "article",
    "title": "LearnCpp.com — Modern C++ tutorial",
    "canonicalUrl": "https://www.learncpp.com/",
    "publisher": "LearnCpp.com",
    "creatorId": "creator-learncpp-com",
    "language": "en",
    "subject": "cpp",
    "topic": "cpp-fundamentals",
    "learningObjective": "Study modern C++ with written lessons and debugging guidance",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "reference",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "mostafa-dsa",
    "type": "other",
    "title": "Mostafa Saad — Arabic Competitive Programming roadmap",
    "canonicalUrl": "https://github.com/mostafa-saad/ArabicCompetitiveProgramming",
    "publisher": "Mostafa Saad",
    "creatorId": "creator-mostafa-saad",
    "language": "ar",
    "subject": "algorithms",
    "topic": "algorithms-dsa",
    "learningObjective": "Progress from programming foundations into algorithms and data structures",
    "level": "intermediate",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "algorithms",
    "practiceSupport": "repository",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "abdulbari-dsa",
    "type": "video",
    "title": "Abdul Bari — Introduction to Algorithms",
    "canonicalUrl": "https://www.youtube.com/watch?v=0IAPZzGSbME",
    "publisher": "Abdul Bari",
    "creatorId": "creator-abdul-bari",
    "language": "en",
    "subject": "algorithms",
    "topic": "algorithms-dsa",
    "learningObjective": "Build conceptual understanding of algorithms and analysis",
    "level": "intermediate",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "algorithms",
    "practiceSupport": "examples",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "williamfiset-dsa",
    "type": "video",
    "title": "William Fiset — Algorithms and Data Structures",
    "canonicalUrl": "https://www.youtube.com/@WilliamFiset",
    "publisher": "William Fiset",
    "creatorId": "creator-william-fiset",
    "language": "en",
    "subject": "algorithms",
    "topic": "algorithms-dsa",
    "learningObjective": "Explore visual explanations of data structures and algorithms",
    "level": "intermediate",
    "prerequisites": [
      "programming-basics"
    ],
    "prerequisiteConfidence": "uncertain",
    "scope": "algorithms",
    "practiceSupport": "examples",
    "evidenceStatus": "discovered",
    "publicationStatus": "draft",
    "availability": "unknown"
  },
  {
    "id": "cs50x",
    "type": "other",
    "title": "Harvard CS50x — Introduction to Computer Science",
    "canonicalUrl": "https://cs50.harvard.edu/x/",
    "publisher": "Harvard University",
    "creatorId": "creator-harvard-university",
    "language": "en",
    "subject": "computer-science",
    "topic": "computer-science-foundations",
    "learningObjective": "Build broad computer-science foundations with problem sets",
    "level": "beginner",
    "prerequisites": [],
    "prerequisiteConfidence": "confirmed",
    "scope": "overview",
    "practiceSupport": "exercises",
    "evidenceStatus": "metadata_reviewed",
    "publicationStatus": "draft",
    "availability": "unknown"
  }
],
  concepts: [],
  lessons: [],
  exercises: [],
  visuals: [],
};

/** Integrity report is computed from the checked-in seed; an empty list means it is internally consistent. */
export const initialLearningCatalogValidation = validateLearningCatalog(initialLearningCatalog);
