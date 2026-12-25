(() => {
  "use strict";

  const oxfordUrl = "https://www.sbs.ox.ac.uk/programmes/youth-programmes";
  const downingUrl = "https://www.dow.cam.ac.uk/international-programme";
  const imperialUrl = "https://www.imperial.ac.uk/lifelong-learning/for-individuals/global-summer-experiences/global-summer-school/";
  const lseGenerateUrl = "https://info.lse.ac.uk/staff/divisions/research-and-innovation/generate/schools-programme";
  const lseSummerUrl = "https://www.lse.ac.uk/study-at-lse/summer-schools/summer-school/how-to-apply";
  const uclOnlineUrl = "https://www.ucl.ac.uk/study/clie/pre-university";
  const bartlettUrl = "https://www.ucl.ac.uk/bartlett/architecture/study/short-courses/bartlett-summer-schools-2027";
  const verified = "2026-12-25";

  window.UK_SCHOOLS = [
    { id: "oxford", name: "University of Oxford", shortName: "Oxford", region: "UK", location: "Oxford, England", url: oxfordUrl },
    { id: "cambridge", name: "University of Cambridge", shortName: "Cambridge", region: "UK", location: "Cambridge, England", url: downingUrl,
      note: "The high-school listings are run by Downing College, a college of the University of Cambridge." },
    { id: "imperial", name: "Imperial College London", shortName: "Imperial", region: "UK", location: "London, England", url: imperialUrl },
    { id: "lse", name: "London School of Economics and Political Science", shortName: "LSE", region: "UK", location: "London, England", url: lseGenerateUrl },
    { id: "ucl", name: "University College London", shortName: "UCL", region: "UK", location: "London, England", url: uclOnlineUrl },
  ];

  const oxfordYouth = {
    schoolId: "oxford", status: "Open", international: "Eligible", formats: ["Residential"],
    ageMin: 15, ageMax: 18,
    eligibility: "Students from any country who are aged 15–18 on 31 August 2027. Applicants whose first language is not English should have B2 English or higher. An interview follows the online application.",
    deadlines: [], deadlineNote: "Rolling admissions",
    cost: { amount: 8995, currency: "GBP", note: "Includes tuition, accommodation, meals, and excursions." },
    applyUrl: oxfordUrl + "/youth-programmes-application",
    verified,
  };

  const downingYouth = {
    schoolId: "cambridge", status: "Open", international: "Eligible", formats: ["Residential"],
    ageMin: 15, ageMax: 17,
    eligibility: "Non-UK citizens who are currently in education, aged 15–17 throughout the programme, and proficient in English. A parent or guardian must submit the application.",
    deadlines: [],
    applyUrl: downingUrl + "/dcip-2027-applications",
    verified,
  };

  const bartlett = {
    schoolId: "ucl", status: "Upcoming", international: "Eligible",
    subjects: ["Arts", "Engineering"], formats: ["Commuter"],
    deadlines: [{ label: "Applications open", date: "2027-02-01", time: "12:00", zone: "Europe/London" }],
    sourceUrl: bartlettUrl,
    verified,
  };

  window.UK_PROGRAMS = [
    {
      ...oxfordYouth,
      id: "oxford-ai-pioneers", name: "AI and Machine Learning Pioneers Summer School",
      subjects: ["STEM", "Engineering"],
      summary: "A two-week residential course at Oxford Saïd that explores artificial intelligence, machine learning, and responsible technology design.",
      sessions: [{ label: "Residential session", start: "2027-07-18", end: "2027-07-31" }],
      sourceUrl: oxfordUrl + "/ai-and-machine-learning-pioneers-summer-school",
    },
    {
      ...oxfordYouth,
      id: "oxford-business-leaders", name: "Future Business Leaders Summer School",
      subjects: ["Business", "Social Sciences"],
      summary: "Study business fundamentals and leadership at Oxford Saïd, choose a specialist pathway, and build a final business proposal.",
      sessions: [
        { label: "Session 1", start: "2027-07-04", end: "2027-07-17" },
        { label: "Session 2", start: "2027-07-18", end: "2027-07-31" },
      ],
      sourceUrl: oxfordUrl + "/future-business-leaders-summer-school",
    },
    {
      ...oxfordYouth,
      id: "oxford-future-entrepreneurs", name: "Future Entrepreneurs Summer School",
      subjects: ["Business"],
      summary: "A two-week Oxford Saïd programme on entrepreneurship. Learn from founders and develop a venture concept.",
      sessions: [{ label: "Residential session", start: "2027-08-01", end: "2027-08-14" }],
      sourceUrl: oxfordUrl + "/future-entrepreneurs-summer-school",
    },
    {
      ...oxfordYouth,
      id: "oxford-global-strategists", name: "Future Global Strategists Summer School",
      subjects: ["Social Sciences", "Business", "STEM"],
      summary: "An Oxford programme on economics, geopolitics, and technology, jointly developed by Saïd Business School and the university's economics and politics departments.",
      sessions: [{ label: "Residential session", start: "2027-08-01", end: "2027-08-14" }],
      sourceUrl: oxfordUrl + "/future-global-strategists-summer-school",
    },
    {
      ...downingYouth,
      id: "cambridge-downing-exploratory", name: "Downing College International Exploratory Programme",
      subjects: ["Summer Academics"],
      summary: "A two-week Cambridge college experience run by Downing College, with teaching across subjects and opportunities to explore academic interests.",
      sessions: [
        { label: "Jesus College session", start: "2027-06-06", end: "2027-06-19" },
        { label: "Downing College session 1", start: "2027-07-11", end: "2027-07-24" },
        { label: "Downing College session 2", start: "2027-07-25", end: "2027-08-07" },
      ],
      cost: { amount: 7000, currency: "GBP", note: "The college collects £200 at submission. Check its payment terms for details." },
      sourceUrl: downingUrl + "/international-exploratory-programme",
    },
    {
      ...downingYouth,
      id: "cambridge-downing-specialist", name: "Downing College International Specialist Programme",
      subjects: ["Summer Academics", "Research"],
      summary: "A two-week subject-focused residential programme run by Downing College. Required online preparation opens on 14 June for session 1 and 28 June for session 2.",
      sessions: [
        { label: "Residential session 1", start: "2027-07-11", end: "2027-07-24" },
        { label: "Residential session 2", start: "2027-07-25", end: "2027-08-07" },
      ],
      cost: { amount: 9000, currency: "GBP", note: "The college collects £200 at submission. Check its payment terms for details." },
      sourceUrl: downingUrl + "/international-specialist-programme",
    },
    {
      id: "imperial-global-summer", schoolId: "imperial", name: "Imperial Global Summer School",
      subjects: ["STEM", "Engineering"], formats: ["Residential"],
      status: "Upcoming", international: "Eligible", ageMin: 16, ageMax: 17,
      eligibility: "Open to UK and international students aged 16–17 throughout the programme. Imperial assesses academic achievement and English proficiency.",
      summary: "A two-week residential STEM programme at South Kensington. Subjects include engineering, chemistry, physics, medicine and life sciences, and data science and AI. Check track availability for each session.",
      sessions: [
        { label: "Session 1", start: "2027-06-28", end: "2027-07-09" },
        { label: "Session 2", start: "2027-07-26", end: "2027-08-06" },
      ],
      deadlines: [], deadlineNote: "Opens January 2027",
      cost: { amount: 8150, currency: "GBP", note: "Includes accommodation and meals. Each track closes when it fills." },
      sourceUrl: imperialUrl,
      noticeUrl: imperialUrl + "applying/registeryourinterest/",
      verified,
    },
    {
      id: "lse-generate-innovation", schoolId: "lse", name: "LSE Generate Summer Innovation Bootcamps",
      subjects: ["Business", "Social Sciences"], formats: ["Commuter"],
      status: "Open", international: "Eligible", ageMin: 15, ageMax: 19,
      eligibility: "The organiser's 2027 briefing lists ages 15–19. International students can attend. Students arrange their own accommodation.",
      summary: "A five-day entrepreneurship bootcamp on LSE's London campus covering social enterprise, design thinking, and pitching an idea.",
      sessions: [
        { label: "Week 1", start: "2027-07-05", end: "2027-07-09" },
        { label: "Week 2", start: "2027-07-12", end: "2027-07-16" },
        { label: "Week 3", start: "2027-07-19", end: "2027-07-23" },
        { label: "Week 4", start: "2027-07-26", end: "2027-07-30" },
      ],
      deadlines: [],
      cost: { amount: 1250, currency: "GBP", note: "Standard fee for one five-day week. Accommodation is arranged separately." },
      sourceUrl: lseGenerateUrl,
      applyUrl: "https://lsegenerate1.typeform.com/to/xmTB11jf",
      verified,
    },
    {
      id: "lse-summer-school-100", schoolId: "lse", name: "LSE Summer School · 100-level courses",
      subjects: ["Economics", "Business", "Social Sciences", "Summer Academics"], formats: ["Residential", "Commuter"],
      status: "Open", international: "Limited",
      eligibility: "High school leavers who have not started university must provide proof of a university offer. This route covers 100-level courses. Check the individual course prerequisites and LSE's English requirements.",
      summary: "Introductory university-level courses in London. Students can book residence accommodation separately, subject to availability and the university's rules for under-18s.",
      sessions: [
        { label: "Session 1", start: "2027-06-14", end: "2027-07-02" },
        { label: "Session 2", start: "2027-07-05", end: "2027-07-23" },
        { label: "Session 3", start: "2027-07-26", end: "2027-08-13" },
      ],
      deadlines: [], deadlineNote: "Apply while courses have space",
      cost: { amount: 4620, currency: "GBP", note: "Standard tuition for one session. Application fee and accommodation are separate." },
      sourceUrl: lseSummerUrl,
      applyUrl: lseSummerUrl,
      verified,
    },
    {
      id: "ucl-pre-university-online", schoolId: "ucl", name: "Pre-University Online Course for High School Students",
      subjects: ["Summer Academics", "Humanities", "Social Sciences"], formats: ["Online"],
      status: "Open", international: "Eligible", ageMin: 16, ageMax: 18,
      eligibility: "High school students aged 16–18 throughout the course who use English as an additional language. UCL requires a GPA of at least 70% in the previous school year and assesses English proficiency.",
      summary: "Two weeks of academic writing, presentations, research, and an introduction to studying at a UK university. An online induction is scheduled for 23 July.",
      sessions: [{ label: "Online course", start: "2027-07-26", end: "2027-08-06" }],
      deadlines: [{ label: "Application deadline", date: "2027-06-28", time: "12:00", zone: "Europe/London" }],
      cost: { amount: 995, currency: "GBP", note: "Includes tuition and course materials." },
      sourceUrl: uclOnlineUrl,
      applyUrl: "https://web.clie.ucl.ac.uk/application-form/register?courseID=1356",
      verified,
    },
    {
      ...bartlett,
      id: "ucl-bartlett-14-16", name: "The Bartlett Summer School · Ages 14–16",
      ageMin: 14, ageMax: 16,
      eligibility: "Ages 14–16, with a minimum age of 14 at the start. UCL asks visiting students under 18 who stay alone in London to arrange a UK-based guardian.",
      summary: "A five-day on-campus introduction to architectural drawing, model-making, and design. Students arrange their own accommodation.",
      sessions: [
        { label: "Five-day session 1", start: "2027-07-26", end: "2027-07-30" },
        { label: "Five-day session 2", start: "2027-08-09", end: "2027-08-13" },
      ],
      cost: { amount: 1200, currency: "GBP", note: "Per session. Accommodation is separate." },
    },
    {
      ...bartlett,
      id: "ucl-bartlett-16-18", name: "The Bartlett Summer School · Ages 16–18",
      ageMin: 16, ageMax: 18,
      eligibility: "Ages 16–18, with a minimum age of 16 at the start. UCL asks visiting students under 18 who stay alone in London to arrange a UK-based guardian.",
      summary: "An on-campus architecture and design programme. Longer options offer an individual project. Students arrange their own accommodation.",
      sessions: [
        { label: "Five-day session 1", start: "2027-07-05", end: "2027-07-09" },
        { label: "Five-day session 2", start: "2027-07-12", end: "2027-07-16" },
        { label: "Five-day session 3", start: "2027-07-19", end: "2027-07-23" },
        { label: "Five-day session 4", start: "2027-08-02", end: "2027-08-06" },
        { label: "Ten-day session", start: "2027-08-02", end: "2027-08-13" },
        { label: "Fifteen-day session", start: "2027-07-05", end: "2027-07-23" },
      ],
      cost: { amount: 1200, currency: "GBP", note: "Five days £1,200, ten days £2,150, and fifteen days £3,150. Accommodation is separate." },
    },
  ];
})();
