/* ============================================================================
   QUIZ BOT — CONFIGURATION, ICONS, I18N & 2026-27 ACTIVE EXAM CATALOG
   ============================================================================ */

export const STORAGE_KEYS = {
  customDb: 'quizbot_custom_questions_v1',
  lang: 'quizbot_language_v1',
  cbtUses: 'quizbot_official_cbt_uses_v1',
  cbtPro: 'quizbot_pro_unlocked_v1',
  theme: 'quizbot_theme'
};

export const MAX_FREE_CBT_ATTEMPTS = 15;
export const MAX_CBT_VIOLATIONS = 3;
export const DIFF_KEYS = ['All', 'Foundation', 'Standard', 'Advanced'];

export const ICONS = {
  logo: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/><path d="M12 22V12"/><path d="M21 7l-9 5-9-5"/></svg>`,
  database: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>`,
  globe: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>`,
  layers: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  book: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>`,
  atom: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1.5"/><path d="M12 2C7.5 2 4 6.5 4 12s3.5 10 8 10 8-4.5 8-10S16.5 2 12 2z" transform="rotate(30 12 12)"/><path d="M12 2C7.5 2 4 6.5 4 12s3.5 10 8 10 8-4.5 8-10S16.5 2 12 2z" transform="rotate(-30 12 12)"/></svg>`,
  flask: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v6.5L4.5 19A2 2 0 006.2 22h11.6a2 2 0 001.7-3L14 9.5V3"/><path d="M8.5 14h7"/></svg>`,
  sigma: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 4H6l6 8-6 8h12"/></svg>`,
  cpu: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
  pen: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  dna: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="M2 9c6.667 6 13.333 0 20 6"/></svg>`,
  scale: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-2 6h4l-2-6z"/><path d="M19 7l-2 6h4l-2-6z"/><path d="M8 21h8"/></svg>`,
  monitor: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  lock: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`,
  bolt: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  clock: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  bulb: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg>`,
  shield: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  arrowRight: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  check: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  download: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  copy: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>`,
  target: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  sparkle: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
  sun: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  keyboard: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`
};

export const I18N = {
  en: {
    onboardingTitle: "Select your language",
    onboardingSub: "Choose English, Hindi, or Hinglish to personalize your interface.",
    enterHub: "Continue",
    navDb: "Question Bank",
    heroTitle1: "Exam-Hall Precision.",
    heroTitle2: "Zero Clutter.",
    heroSub: "Practice CBSE Class 9–12, JEE Main, NEET UG, CUET, SSC CGL, and UPSC with chapter-level customization and authentic NTA computer-based testing.",
    tabBoards: "School Boards",
    tabCompetitive: "Competitive Exams",
    cbtBadge: "CBT",
    penPaperBadge: "Pen & Paper",
    subjectsHeading: "Subjects",
    fullMockTitle: "Full Syllabus Mock",
    fullMockSub: "All subjects combined into one balanced paper",
    chaptersHeading: "Chapters",
    fullSubjectMix: "Full Subject Mix",
    selectAll: "Select All",
    clearAll: "Clear",
    comingSoon: "Coming Soon",
    configureTest: "Configure Test",
    chaptersSelected: "chapters",
    qsLabel: "Qs",
    configTitle: "Configure Test",
    difficultyLabel: "Difficulty",
    diffAll: "All Levels",
    diffFoundation: "Foundation",
    diffStandard: "Standard",
    diffAdvanced: "Advanced",
    mcqCountLabel: "Questions",
    allAvailable: "All",
    fairDuration: "Time Budget",
    fairDurationSub: "Calculated automatically by question difficulty",
    modeLabel: "Mode",
    practiceMode: "Practice Mode",
    practiceModeDesc: "Instant feedback, step-by-step hints, solutions, and one-click doubt prompt.",
    cbtMode: "Official NTA CBT",
    cbtModeDesc: "Authentic NTA interface, 5-state palette, Save & Next commits, and fullscreen lock.",
    cbtLockedNotice: "Pen-and-paper exam — CBT mode applies to JEE Main, CUET UG, and SSC CGL.",
    cbtQuotaLeft: "Official CBT sessions remaining",
    launchTest: "Start Test",
    cancel: "Cancel",
    exit: "Exit",
    score: "Score",
    accuracy: "Accuracy",
    showHint: "Hint",
    hideHint: "Hide Hint",
    askDoubt: "Ask Doubt",
    explanation: "Solution",
    nextQuestion: "Next",
    prevQuestion: "Previous",
    finishAnalytics: "View Results",
    analyticsBadge: "Performance Report",
    analyticsTitle: "Test Summary",
    backHub: "Back to Hub",
    avgTimePerQ: "Avg Time / Question",
    weakestChapter: "Focus Area",
    allStrong: "All Chapters Strong",
    integrity: "Session Integrity",
    cleanProctor: "Verified • 0 Alerts",
    chapterMastery: "Chapter Mastery",
    solutionAudit: "Question Review",
    filterAll: "All",
    filterWrong: "Incorrect",
    filterLeft: "Unattempted",
    yourAns: "Your Answer",
    correctAns: "Correct Answer",
    unattempted: "Unattempted",
    noMatchDiff: "No questions match this difficulty.",
    resetDiff: "Reset Filter",
    footerCopyright: "© 2026 Quiz Bot. All rights reserved.",
    footerDisclaimer: "Independent practice platform — not affiliated with CBSE, NTA, NMC, SSC, or UPSC."
  },
  hi: {
    onboardingTitle: "अपनी भाषा चुनें",
    onboardingSub: "इंटरफ़ेस के लिए अंग्रेज़ी, हिंदी या हिंग्लिश चुनें।",
    enterHub: "आगे बढ़ें",
    navDb: "प्रश्न बैंक",
    heroTitle1: "परीक्षा-हॉल सटीकता।",
    heroTitle2: "सरल और स्पष्ट।",
    heroSub: "CBSE कक्षा 9–12, JEE Main, NEET UG, CUET, SSC CGL और UPSC के लिए अध्याय-वार अभ्यास और आधिकारिक NTA CBT परीक्षा अनुभव।",
    tabBoards: "स्कूल बोर्ड",
    tabCompetitive: "प्रतियोगी परीक्षाएँ",
    cbtBadge: "CBT",
    penPaperBadge: "पेन व पेपर",
    subjectsHeading: "विषय",
    fullMockTitle: "संपूर्ण पाठ्यक्रम मॉक",
    fullMockSub: "सभी विषयों का संतुलित परीक्षा पेपर",
    chaptersHeading: "अध्याय",
    fullSubjectMix: "संपूर्ण विषय मिक्स",
    selectAll: "सभी चुनें",
    clearAll: "साफ़ करें",
    comingSoon: "जल्द आ रहा है",
    configureTest: "टेस्ट सेटअप करें",
    chaptersSelected: "अध्याय",
    qsLabel: "प्रश्न",
    configTitle: "टेस्ट सेटअप",
    difficultyLabel: "कठिनाई स्तर",
    diffAll: "सभी स्तर",
    diffFoundation: "फ़ाउंडेशन",
    diffStandard: "मानक (Standard)",
    diffAdvanced: "उच्च (Advanced)",
    mcqCountLabel: "प्रश्नों की संख्या",
    allAvailable: "सभी",
    fairDuration: "कुल समय",
    fairDurationSub: "प्रश्नों की कठिनाई के अनुसार स्वतः निर्धारित",
    modeLabel: "मोड चुनें",
    practiceMode: "प्रैक्टिस मोड",
    practiceModeDesc: "तुरंत उत्तर जाँच, हिंट, विस्तृत हल और 1-क्लिक Doubt कॉपी।",
    cbtMode: "आधिकारिक NTA CBT",
    cbtModeDesc: "असली NTA इंटरफ़ेस, 5-रंग पैलेट, Save & Next नियम और फुलस्क्रीन सुरक्षा।",
    cbtLockedNotice: "पेन-पेपर परीक्षा — CBT मोड केवल JEE, CUET और SSC के लिए उपलब्ध है।",
    cbtQuotaLeft: "निःशुल्क CBT सत्र शेष",
    launchTest: "टेस्ट शुरू करें",
    cancel: "रद्द करें",
    exit: "बाहर",
    score: "स्कोर",
    accuracy: "सटीकता",
    showHint: "हिंट",
    hideHint: "हिंट छिपाएँ",
    askDoubt: "Doubt पूछें",
    explanation: "हल",
    nextQuestion: "अगला",
    prevQuestion: "पिछला",
    finishAnalytics: "परिणाम देखें",
    analyticsBadge: "परीक्षा रिपोर्ट",
    analyticsTitle: "प्रदर्शन सारांश",
    backHub: "हब पर लौटें",
    avgTimePerQ: "औसत समय / प्रश्न",
    weakestChapter: "सुधार क्षेत्र",
    allStrong: "सभी अध्याय मज़बूत",
    integrity: "सत्र सुरक्षा",
    cleanProctor: "सत्यापित • 0 चेतावनी",
    chapterMastery: "अध्याय-वार प्रदर्शन",
    solutionAudit: "प्रश्न समीक्षा",
    filterAll: "सभी",
    filterWrong: "गलत",
    filterLeft: "छोड़े गए",
    yourAns: "आपका उत्तर",
    correctAns: "सही उत्तर",
    unattempted: "अनुत्तरित",
    noMatchDiff: "इस स्तर में कोई प्रश्न उपलब्ध नहीं है।",
    resetDiff: "फ़िल्टर रीसेट करें",
    footerCopyright: "© 2026 Quiz Bot. सर्वाधिकार सुरक्षित।",
    footerDisclaimer: "स्वतंत्र अभ्यास प्लेटफ़ॉर्म — CBSE, NTA, NMC, SSC या UPSC से संबद्ध नहीं।"
  },
  hinglish: {
    onboardingTitle: "Apni language chuno",
    onboardingSub: "Interface ke liye English, Hindi ya Hinglish select karo.",
    enterHub: "Continue",
    navDb: "Question Bank",
    heroTitle1: "Exam-Hall Precision.",
    heroTitle2: "Zero Clutter.",
    heroSub: "CBSE Class 9–12, JEE Main, NEET UG, CUET, SSC CGL aur UPSC ke liye custom chapters aur asli NTA CBT ke saath practice karo.",
    tabBoards: "School Boards",
    tabCompetitive: "Competitive Exams",
    cbtBadge: "CBT",
    penPaperBadge: "Pen & Paper",
    subjectsHeading: "Subjects",
    fullMockTitle: "Full Syllabus Mock",
    fullMockSub: "Saare subjects ek balanced paper mein",
    chaptersHeading: "Chapters",
    fullSubjectMix: "Full Subject Mix",
    selectAll: "Select All",
    clearAll: "Clear",
    comingSoon: "Coming Soon",
    configureTest: "Configure Test",
    chaptersSelected: "chapters",
    qsLabel: "Qs",
    configTitle: "Configure Test",
    difficultyLabel: "Difficulty",
    diffAll: "All Levels",
    diffFoundation: "Foundation",
    diffStandard: "Standard",
    diffAdvanced: "Advanced",
    mcqCountLabel: "Questions",
    allAvailable: "All",
    fairDuration: "Time Budget",
    fairDurationSub: "Question difficulty ke hisaab se auto-calculated",
    modeLabel: "Mode",
    practiceMode: "Practice Mode",
    practiceModeDesc: "Instant feedback, hints, step-by-step solutions aur one-click doubt prompt.",
    cbtMode: "Official NTA CBT",
    cbtModeDesc: "Asli NTA interface, 5-state palette, Save & Next commits aur fullscreen lock.",
    cbtLockedNotice: "Pen-and-paper exam — CBT mode sirf JEE Main, CUET UG aur SSC CGL ke liye hai.",
    cbtQuotaLeft: "Official CBT sessions baaki",
    launchTest: "Start Test",
    cancel: "Cancel",
    exit: "Exit",
    score: "Score",
    accuracy: "Accuracy",
    showHint: "Hint",
    hideHint: "Hide Hint",
    askDoubt: "Ask Doubt",
    explanation: "Solution",
    nextQuestion: "Next",
    prevQuestion: "Previous",
    finishAnalytics: "View Results",
    analyticsBadge: "Performance Report",
    analyticsTitle: "Test Summary",
    backHub: "Back to Hub",
    avgTimePerQ: "Avg Time / Question",
    weakestChapter: "Focus Area",
    allStrong: "All Chapters Strong",
    integrity: "Session Integrity",
    cleanProctor: "Verified • 0 Alerts",
    chapterMastery: "Chapter Mastery",
    solutionAudit: "Question Review",
    filterAll: "All",
    filterWrong: "Incorrect",
    filterLeft: "Unattempted",
    yourAns: "Your Answer",
    correctAns: "Correct Answer",
    unattempted: "Unattempted",
    noMatchDiff: "Is difficulty level par koi question nahi hai.",
    resetDiff: "Reset Filter",
    footerCopyright: "© 2026 Quiz Bot. All rights reserved.",
    footerDisclaimer: "Independent practice platform — CBSE, NTA, NMC, SSC ya UPSC se affiliated nahi hai."
  }
};

export const EXAM_CATALOG = {
  boards: [
    {
      id: "CBSE-9",
      name: "Class 9",
      classLevel: "Class 9",
      syllabusVersion: "2026-27 NCF-SE",
      subtitle: "2026–27 NCF-SE NCERT Curriculum",
      cbtEnabled: false,
      marking: { correct: 1, wrong: 0, label: "+1 / 0" },
      subjects: [
        {
          name: "Ganita Manjari",
          icon: "sigma",
          chapters: [
            "Number Patterns & Sequences",
            "Polygons & Geometric Reasoning",
            "Number Systems",
            "Polynomials",
            "Coordinate Geometry",
            "Linear Equations in Two Variables",
            "Lines and Angles",
            "Triangles",
            "Quadrilaterals",
            "Circles",
            "Heron's Formula",
            "Surface Areas and Volumes",
            "Statistics"
          ]
        },
        {
          name: "Exploration",
          icon: "atom",
          chapters: [
            "Matter & Particulate Nature",
            "Force, Work & Simple Machines",
            "Atoms and Molecules",
            "Structure of the Atom",
            "The Fundamental Unit of Life",
            "Tissues",
            "Motion",
            "Force and Laws of Motion",
            "Gravitation",
            "Work and Energy",
            "Sound",
            "Improvement in Food Resources"
          ]
        },
        {
          name: "Understanding Society: India and Beyond",
          icon: "globe",
          chapters: [
            "Constitutional Design & Revolutions",
            "The French Revolution",
            "Socialism in Europe and the Russian Revolution",
            "Nazism and the Rise of Hitler",
            "India — Size and Location",
            "Physical Features of India",
            "Drainage",
            "Climate",
            "Population",
            "What is Democracy? Why Democracy?",
            "Electoral Politics",
            "Working of Institutions",
            "People as Resource",
            "Poverty as a Challenge",
            "Food Security in India"
          ]
        },
        {
          name: "Kaveri",
          icon: "pen",
          chapters: [
            "Grammar & Voice Transformation",
            "Reading Comprehension & Inference",
            "Tenses & Modals",
            "Subject-Verb Concord & Determiners",
            "Reported Speech",
            "Prose & Poetry Analysis"
          ]
        },
        {
          name: "Hindi (Sparsh / Ganga)",
          icon: "book",
          chapters: [
            "अपठित गद्यांश एवं पद्यांश",
            "व्याकरण — उपसर्ग, प्रत्यय एवं समास",
            "अर्थ के आधार पर वाक्य भेद व अलंकार",
            "गद्य एवं काव्य खंड"
          ]
        },
        {
          name: "Sanskrit (Shardā)",
          icon: "book",
          chapters: [
            "अपठित अवबोधनम्",
            "सन्धिः एवं समासः",
            "प्रत्ययाः एवं अव्ययपदानि",
            "पद्य एवं गद्य पाठ"
          ]
        }
      ]
    },
    {
      id: "CBSE-10",
      name: "Class 10",
      classLevel: "Class 10",
      syllabusVersion: "2026-27",
      subtitle: "Board PYQ & NCERT Exemplar",
      cbtEnabled: false,
      marking: { correct: 1, wrong: 0, label: "+1 / 0" },
      subjects: [
        {
          name: "Science",
          icon: "flask",
          chapters: [
            "Chemical Reactions & Equations",
            "Acids, Bases & Salts",
            "Metals and Non-metals",
            "Carbon & its Compounds",
            "Life Processes",
            "Control and Coordination",
            "How do Organisms Reproduce?",
            "Heredity",
            "Light — Reflection & Refraction",
            "The Human Eye and the Colourful World",
            "Electricity",
            "Magnetic Effects of Electric Current",
            "Our Environment"
          ]
        },
        {
          name: "Social Science (SST)",
          icon: "globe",
          chapters: [
            "Nationalism in Europe",
            "Nationalism in India",
            "The Making of a Global World",
            "Print Culture and the Modern World",
            "Resources & Agriculture",
            "Forest and Wildlife Resources",
            "Water Resources",
            "Minerals and Energy Resources",
            "Manufacturing Industries",
            "Power Sharing & Federalism",
            "Gender, Religion and Caste",
            "Political Parties",
            "Outcomes of Democracy",
            "Development & Sectors",
            "Money & Credit",
            "Globalisation and the Indian Economy"
          ]
        },
        {
          name: "Mathematics (Standard)",
          icon: "sigma",
          chapters: [
            "Real Numbers",
            "Polynomials",
            "Pair of Linear Equations in Two Variables",
            "Quadratic Equations",
            "Arithmetic Progressions",
            "Triangles",
            "Coordinate Geometry",
            "Introduction to Trigonometry",
            "Some Applications of Trigonometry",
            "Circles",
            "Areas Related to Circles",
            "Surface Areas and Volumes",
            "Statistics",
            "Probability"
          ]
        },
        {
          name: "English",
          icon: "pen",
          chapters: [
            "Subject-Verb Agreement & Tenses",
            "Determiners & Reported Speech",
            "Modals & Clauses",
            "Reading Comprehension & Analytical Paragraph",
            "First Flight — Prose & Poetry",
            "Footprints Without Feet"
          ]
        },
        {
          name: "Hindi (Course A / B)",
          icon: "book",
          chapters: [
            "रचना के आधार पर वाक्य भेद",
            "वाच्य एवं पद परिचय",
            "अलंकार एवं समास",
            "पठित गद्यांश एवं काव्यांश"
          ]
        },
        {
          name: "Artificial Intelligence (417)",
          icon: "cpu",
          chapters: [
            "AI Project Cycle & Evaluation",
            "NLP & Python Fundamentals",
            "Advance Python & Data Science",
            "Computer Vision",
            "Communication & Self-Management Skills",
            "ICT, Entrepreneurial & Green Skills"
          ]
        }
      ]
    },
    {
      id: "CBSE-11",
      name: "Class 11",
      classLevel: "Class 11",
      syllabusVersion: "2026-27",
      subtitle: "Senior Secondary Foundation",
      cbtEnabled: false,
      marking: { correct: 1, wrong: 0, label: "+1 / 0" },
      subjects: [
        {
          name: "Physics",
          icon: "atom",
          chapters: [
            "Units and Measurements",
            "Motion in a Straight Line",
            "Motion in a Plane",
            "Laws of Motion",
            "Work, Energy and Power",
            "System of Particles and Rotational Motion",
            "Gravitation",
            "Mechanical Properties of Solids",
            "Mechanical Properties of Fluids",
            "Thermal Properties of Matter",
            "Thermodynamics",
            "Kinetic Theory",
            "Oscillations",
            "Waves"
          ]
        },
        {
          name: "Chemistry",
          icon: "flask",
          chapters: [
            "Some Basic Concepts of Chemistry",
            "Structure of Atom",
            "Classification of Elements and Periodicity",
            "Chemical Bonding and Molecular Structure",
            "Thermodynamics",
            "Equilibrium",
            "Redox Reactions",
            "Organic Chemistry — Basic Principles",
            "Hydrocarbons"
          ]
        },
        {
          name: "Mathematics",
          icon: "sigma",
          chapters: [
            "Sets",
            "Relations and Functions",
            "Trigonometric Functions",
            "Complex Numbers and Quadratic Equations",
            "Linear Inequalities",
            "Permutations and Combinations",
            "Binomial Theorem",
            "Sequences and Series",
            "Straight Lines",
            "Conic Sections",
            "Introduction to Three Dimensional Geometry",
            "Limits & Derivatives",
            "Statistics",
            "Probability"
          ]
        },
        {
          name: "Biology",
          icon: "dna",
          chapters: [
            "The Living World",
            "Biological Classification",
            "Plant Kingdom",
            "Animal Kingdom",
            "Morphology of Flowering Plants",
            "Anatomy of Flowering Plants",
            "Structural Organisation in Animals",
            "Cell: The Unit of Life",
            "Biomolecules",
            "Cell Cycle & Cell Division",
            "Photosynthesis in Higher Plants",
            "Respiration in Plants",
            "Plant Growth and Development",
            "Breathing and Exchange of Gases",
            "Body Fluids and Circulation",
            "Excretory Products and their Elimination",
            "Locomotion and Movement",
            "Neural Control and Coordination",
            "Chemical Coordination and Integration"
          ]
        },
        {
          name: "English Core",
          icon: "pen",
          chapters: [
            "Reading Comprehension & Note-Making",
            "Grammar — Tenses, Clauses & Transformation",
            "Hornbill & Snapshots"
          ]
        },
        {
          name: "Computer Science",
          icon: "cpu",
          chapters: [
            "Computer Systems & Organisation",
            "Computational Thinking & Programming (Python)",
            "Society, Law and Ethics"
          ]
        }
      ]
    },
    {
      id: "CBSE-12",
      name: "Class 12",
      classLevel: "Class 12",
      syllabusVersion: "2026-27",
      subtitle: "Senior Secondary Board Core",
      cbtEnabled: false,
      marking: { correct: 1, wrong: 0, label: "+1 / 0" },
      subjects: [
        {
          name: "Physics",
          icon: "atom",
          chapters: [
            "Electric Charges & Fields",
            "Electrostatic Potential and Capacitance",
            "Current Electricity",
            "Moving Charges and Magnetism",
            "Magnetism and Matter",
            "Electromagnetic Induction",
            "Alternating Current",
            "Electromagnetic Waves",
            "Ray Optics and Optical Instruments",
            "Wave Optics",
            "Dual Nature of Radiation and Matter",
            "Atoms",
            "Nuclei",
            "Semiconductor Electronics"
          ]
        },
        {
          name: "Chemistry",
          icon: "flask",
          chapters: [
            "Solutions",
            "Electrochemistry",
            "Chemical Kinetics",
            "The d- and f-Block Elements",
            "Coordination Compounds",
            "Haloalkanes and Haloarenes",
            "Alcohols, Phenols and Ethers",
            "Aldehydes, Ketones and Carboxylic Acids",
            "Amines",
            "Biomolecules"
          ]
        },
        {
          name: "Mathematics",
          icon: "sigma",
          chapters: [
            "Relations and Functions",
            "Inverse Trigonometric Functions",
            "Matrices",
            "Determinants",
            "Continuity and Differentiability",
            "Application of Derivatives",
            "Integrals",
            "Application of Integrals",
            "Differential Equations",
            "Vector Algebra",
            "Three Dimensional Geometry",
            "Linear Programming",
            "Probability"
          ]
        },
        {
          name: "Biology",
          icon: "dna",
          chapters: [
            "Sexual Reproduction in Flowering Plants",
            "Human Reproduction",
            "Reproductive Health",
            "Principles of Inheritance and Variation",
            "Molecular Basis of Inheritance",
            "Evolution",
            "Human Health and Disease",
            "Microbes in Human Welfare",
            "Biotechnology: Principles & Processes",
            "Biotechnology and its Applications",
            "Organisms and Populations",
            "Ecosystem",
            "Biodiversity and Conservation"
          ]
        },
        {
          name: "English Core",
          icon: "pen",
          chapters: [
            "Reading Comprehension & Creative Writing",
            "Flamingo — Prose & Poetry",
            "Vistas"
          ]
        },
        {
          name: "Computer Science",
          icon: "cpu",
          chapters: [
            "Exception & File Handling in Python",
            "Data Structures (Stacks) & Networking",
            "Database Management & SQL"
          ]
        }
      ]
    }
  ],
  competitive: [
    {
      id: "JEE-Main",
      name: "JEE Main",
      classLevel: "Competitive",
      syllabusVersion: "2026-27 NTA",
      subtitle: "NTA CBT • Sec A & Sec B",
      cbtEnabled: true,
      marking: { correct: 4, wrong: -1, label: "+4 / -1" },
      subjects: [
        {
          name: "Physics",
          icon: "atom",
          chapters: [
            "Units & Measurements",
            "Kinematics",
            "Kinematics (Section B Numerical)",
            "Laws of Motion",
            "Work, Energy & Power",
            "Rotational Motion",
            "Gravitation",
            "Properties of Solids & Liquids",
            "Thermodynamics & KTG",
            "Oscillations & Waves",
            "Electrostatics",
            "Current Electricity",
            "Magnetic Effects & Magnetism",
            "EMI & Alternating Currents",
            "Electromagnetic Waves",
            "Optics",
            "Dual Nature, Atoms & Nuclei",
            "Electronic Devices & Experimental Skills"
          ]
        },
        {
          name: "Chemistry",
          icon: "flask",
          chapters: [
            "Some Basic Concepts in Chemistry",
            "Atomic Structure",
            "Chemical Bonding",
            "Thermodynamics",
            "Solutions",
            "Equilibrium",
            "Redox & Electrochemistry",
            "Chemical Kinetics",
            "Classification of Elements & Periodicity",
            "p-Block Elements",
            "d- and f-Block Elements",
            "Coordination Compounds",
            "Purification & Basic Organic Chemistry",
            "Hydrocarbons",
            "Organic Compounds with Halogens",
            "Oxygen & Nitrogen Organic Compounds",
            "Biomolecules & Practical Chemistry"
          ]
        },
        {
          name: "Mathematics",
          icon: "sigma",
          chapters: [
            "Sets, Relations & Functions",
            "Complex Numbers & Quadratic Equations",
            "Quadratic Equations (Section B Numerical)",
            "Matrices & Determinants",
            "Permutations & Combinations",
            "Binomial Theorem",
            "Sequences & Series",
            "Limit, Continuity & Differentiability",
            "Integral Calculus",
            "Definite Integration",
            "Differential Equations",
            "Coordinate Geometry",
            "Three Dimensional Geometry",
            "Vector Algebra",
            "Statistics & Probability",
            "Trigonometry"
          ]
        }
      ]
    },
    {
      id: "NEET-UG",
      name: "NEET UG",
      classLevel: "Competitive",
      syllabusVersion: "2026-27 NMC",
      subtitle: "NCERT Precision • OMR",
      cbtEnabled: false,
      marking: { correct: 4, wrong: -1, label: "+4 / -1" },
      subjects: [
        {
          name: "Biology",
          icon: "dna",
          chapters: [
            "Diversity in Living World",
            "Structural Organisation in Animals & Plants",
            "Cell Structure and Function",
            "Photosynthesis in Higher Plants",
            "Plant Physiology & Growth",
            "Excretory Products",
            "Human Physiology",
            "Reproduction",
            "Genetics and Evolution",
            "Molecular Basis of Inheritance",
            "Biology and Human Welfare",
            "Biotechnology and its Applications",
            "Ecology and Environment"
          ]
        },
        {
          name: "Physics",
          icon: "atom",
          chapters: [
            "Units & Measurements",
            "Kinematics",
            "Laws of Motion",
            "Work, Energy and Power",
            "Motion of System of Particles & Rigid Body",
            "Gravitation",
            "Properties of Bulk Matter",
            "Thermodynamics & Kinetic Theory",
            "Oscillations and Waves",
            "Electrostatics",
            "Current Electricity",
            "Magnetic Effects of Current & Magnetism",
            "EMI and Alternating Currents",
            "Electromagnetic Waves & Optics",
            "Dual Nature, Atoms & Nuclei",
            "Electronic Devices"
          ]
        },
        {
          name: "Chemistry",
          icon: "flask",
          chapters: [
            "Some Basic Concepts of Chemistry",
            "Structure of Atom",
            "Chemical Bonding",
            "Chemical Thermodynamics",
            "Solutions & Equilibrium",
            "Redox Reactions & Electrochemistry",
            "Chemical Kinetics",
            "Periodicity, p-, d- & f-Block Elements",
            "Coordination Compounds",
            "Organic Chemistry — Principles & Hydrocarbons",
            "Halogens, Oxygen & Nitrogen Compounds",
            "Biomolecules & Practical Chemistry"
          ]
        }
      ]
    },
    {
      id: "CUET-UG",
      name: "CUET UG",
      classLevel: "Competitive",
      syllabusVersion: "2026-27 NTA",
      subtitle: "NTA University Entrance CBT",
      cbtEnabled: true,
      marking: { correct: 5, wrong: -1, label: "+5 / -1" },
      subjects: [
        {
          name: "General Test",
          icon: "layers",
          chapters: [
            "Logical Reasoning",
            "Quantitative Reasoning",
            "General Knowledge & Current Affairs",
            "Numerical Ability & Data Interpretation"
          ]
        },
        {
          name: "Domain — Polity & Economics",
          icon: "scale",
          chapters: [
            "Indian Constitution",
            "Politics in India Since Independence",
            "Contemporary World Politics",
            "Introductory Microeconomics",
            "Macroeconomics",
            "Indian Economic Development"
          ]
        },
        {
          name: "English (Language)",
          icon: "pen",
          chapters: [
            "Reading Comprehension & Inference",
            "Verbal Ability & Rearrangement",
            "Vocabulary, Synonyms & Antonyms"
          ]
        }
      ]
    },
    {
      id: "SSC-CGL",
      name: "SSC CGL",
      classLevel: "Competitive",
      syllabusVersion: "2026-27 SSC",
      subtitle: "Tier-I Computer-Based Exam",
      cbtEnabled: true,
      marking: { correct: 2, wrong: -0.5, label: "+2 / -0.5" },
      subjects: [
        {
          name: "Quantitative Aptitude",
          icon: "sigma",
          chapters: [
            "Number System & Simplification",
            "Percentage, Profit & Loss",
            "Ratio, Mixture & Partnership",
            "Time & Work",
            "Time, Speed & Distance",
            "Simple & Compound Interest",
            "Algebra & Surds",
            "Geometry & Mensuration",
            "Trigonometry & Heights",
            "Data Interpretation"
          ]
        },
        {
          name: "General Awareness",
          icon: "globe",
          chapters: [
            "Indian Polity",
            "History & Culture",
            "Geography & Environment",
            "Indian Economy",
            "General Science",
            "Static GK & Current Affairs"
          ]
        },
        {
          name: "General Intelligence",
          icon: "cpu",
          chapters: [
            "Coding & Analogy",
            "Series & Classification",
            "Syllogism & Venn Diagrams",
            "Blood Relations & Direction Sense",
            "Non-Verbal & Spatial Reasoning"
          ]
        },
        {
          name: "English Comprehension",
          icon: "pen",
          chapters: [
            "Error Spotting & Sentence Improvement",
            "Idioms, One-Word Substitution & Cloze Test",
            "Active-Passive & Direct-Indirect Speech"
          ]
        }
      ]
    },
    {
      id: "UPSC-Prelims",
      name: "UPSC Prelims",
      classLevel: "Competitive",
      syllabusVersion: "2026-27 CSE",
      subtitle: "General Studies Paper I & II",
      cbtEnabled: false,
      marking: { correct: 2, wrong: -0.66, label: "+2 / -0.66" },
      subjects: [
        {
          name: "General Studies Paper I",
          icon: "scale",
          chapters: [
            "Indian Polity",
            "Modern Indian History",
            "Ancient, Medieval & Art-Culture",
            "Geography & Environment",
            "Indian Economy & Social Development",
            "Science & Technology",
            "Current Events of National & International Importance"
          ]
        },
        {
          name: "CSAT (Paper II)",
          icon: "layers",
          chapters: [
            "Comprehension & Logical Reasoning",
            "Basic Numeracy & Data Interpretation"
          ]
        }
      ]
    }
  ]
};

export const SCHEMA_TEMPLATE = JSON.stringify([
  {
    id: "custom_jee_101",
    exam: "JEE-Main",
    classLevel: "Competitive",
    subject: "Physics",
    chapter: "Electrostatics",
    syllabusVersion: "2026-27 NTA",
    difficulty: "Standard",
    expectedTimeSec: 90,
    question: "Two identical point charges $+q$ are separated by distance $2a$. What is the electric field at the exact midpoint between them?",
    options: [
      "$\\frac{2kq}{a^2}$",
      "$0$",
      "$\\frac{kq}{2a^2}$",
      "$\\frac{4kq}{a^2}$"
    ],
    correctIndex: 1,
    hint: "Electric field is a vector quantity; check the direction of fields due to both positive charges at the midpoint.",
    explanation: "At the midpoint, the electric fields due to both $+q$ charges have equal magnitude $\\frac{kq}{a^2}$ and opposite directions, cancelling to $0$.",
    source: "JEE Main Q-Bank"
  }
], null, 2);
