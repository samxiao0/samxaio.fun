import { PROJECTS, type ProjectItem } from "@/data/projects";

export interface FocusArea {
  tag: string;
  headerBg: string;
  title: string;
  description: string;
  stack: string[];
}

export interface QuickFact {
  label: string;
  value: string;
  accent: string;
}

export interface SiteProfile {
  fullName: string;
  handle: string;
  roleTitle: string;
  heroBadge: string;
  heroBio: string;
  avatarUrl: string;
  cgpa: string;
  collegeShort: string;
  leadershipShort: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  tickerItems: string[];
  vibeModes: string[];
  focusAreas: FocusArea[];
  aboutHeadline: string;
  aboutIntro: string;
  aboutCraftTitle: string;
  aboutCraftBody: string;
  aboutSystemsTitle: string;
  aboutSystemsBody: string;
  quickFacts: QuickFact[];
  ctaHeadline: string;
  ctaDescription: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  highlights?: string;
}

export interface ResumeProjectItem {
  title: string;
  stack: string;
  bullets: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface ResumeData {
  fullName: string;
  location: string;
  email: string;
  phone: string;
  githubDisplay: string;
  githubUrl: string;
  linkedinDisplay: string;
  linkedinUrl: string;
  websiteDisplay: string;
  websiteUrl: string;
  pdfUrl: string;
  summary: string;
  coreSkills: string[];
  education: EducationItem[];
  technicalHighlights: string[];
  keyProjects: ResumeProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
}

export interface PortfolioContent {
  profile: SiteProfile;
  projects: ProjectItem[];
  resume: ResumeData;
}

export const DEFAULT_PROFILE: SiteProfile = {
  fullName: "Syed Mohammad Sameer",
  handle: "@samxiao0",
  roleTitle: "SAMXIAO // AI & Full-Stack Developer",
  heroBadge: "Final-Year B.Tech CSE (AI & ML)",
  heroBio:
    "I’m a final-year CSE (AI & ML) student driven by curiosity and building practical products—from intelligent computer vision systems to bold, full-stack web apps that solve real problems.",
  avatarUrl: "/channels4_profile-1024x576.jpg",
  cgpa: "CGPA 8.34",
  collegeShort: "AITS Kadapa",
  leadershipShort: "ThinkBotz Pres.",
  email: "syedsame2244@gmail.com",
  githubUrl: "https://github.com/samxiao0",
  linkedinUrl: "https://www.linkedin.com/in/samxiao0",
  websiteUrl: "https://samxiao.me",
  tickerItems: [
    "REACT",
    "TYPESCRIPT",
    "PYTHON",
    "COMPUTER VISION",
    "FIREBASE",
    "SUPABASE",
    "DENO",
    "TAILWIND CSS",
    "AI / ML",
  ],
  vibeModes: [
    "⚡ SHIPPING AI APPS",
    "🧠 TRAINING CV PIPELINES",
    "🖥️ TUNING OWN SERVERS",
    "☕ COFFEE -> TYPESCRIPT",
    "🚀 OPEN TO COLLABS",
  ],
  focusAreas: [
    {
      tag: "01 // INTELLIGENCE",
      headerBg: "bg-nb-yellow text-black",
      title: "AI & Computer Vision",
      description:
        "Building practical AI workflows with computer vision, face recognition, and LLM-driven classification.",
      stack: ["Python", "YOLOv7", "AI Workflows"],
    },
    {
      tag: "02 // INTERFACES",
      headerBg: "bg-nb-cyan text-black",
      title: "Full-Stack Web Apps",
      description:
        "Designing fast, responsive interfaces and real-time web applications with clean UX and strong typing.",
      stack: ["React", "TypeScript", "Tailwind CSS"],
    },
    {
      tag: "03 // BACKEND",
      headerBg: "bg-nb-lime text-black",
      title: "Cloud & Infrastructure",
      description:
        "Shipping production apps on serverless backends and managing self-hosted server infrastructure.",
      stack: ["Firebase", "Supabase", "Deno"],
    },
  ],
  aboutHeadline: "Curious builder turning ideas into practical software.",
  aboutIntro:
    "Hey! I’m Syed Mohammad Sameer (SAMXIAO), a final-year B.Tech CSE (AI & ML) student at Annamacharya Institute of Technology & Sciences.",
  aboutCraftTitle: "What I Love Building",
  aboutCraftBody:
    "I experiment with AI tools and modern web stacks to create student-focused and civic applications that solve everyday problems—from attendance management systems and object detection pipelines to AI-assisted reporting tools.",
  aboutSystemsTitle: "Infrastructure & Craft",
  aboutSystemsBody:
    "Right now I’m diving deeper into full-stack web architecture and managing my own servers—because understanding both the application layer and the underlying infrastructure makes everything faster and more resilient.",
  quickFacts: [
    { label: "Degree", value: "B.Tech CSE (AI & ML) — Final Year", accent: "bg-nb-yellow" },
    { label: "Institution", value: "AITS, Kadapa", accent: "bg-nb-cyan" },
    { label: "Currently", value: "Building AI & Web Apps", accent: "bg-nb-lime" },
    { label: "Leadership", value: "President, ThinkBotz", accent: "bg-nb-pink" },
    { label: "Focus", value: "AI Systems, Computer Vision & Full-Stack Web", accent: "bg-nb-cyan" },
    { label: "Availability", value: "Open to collaborations & roles", accent: "bg-nb-yellow" },
  ],
  ctaHeadline: "Let’s build something bold",
  ctaDescription:
    "Available for software engineering internships, AI/ML collaborations, and ambitious product ideas.",
};

export const DEFAULT_RESUME: ResumeData = {
  fullName: "SYED MOHAMMAD SAMEER",
  location: "Kadapa, Andhra Pradesh, India – 516001",
  email: "syedsame2244@gmail.com",
  phone: "+91 9951970441",
  githubDisplay: "github.com/samxiao0",
  githubUrl: "https://github.com/samxiao0",
  linkedinDisplay: "linkedin.com/in/samxiao0",
  linkedinUrl: "https://www.linkedin.com/in/samxiao0",
  websiteDisplay: "samxiao.me",
  websiteUrl: "https://samxiao.me",
  pdfUrl: "/resume.pdf",
  summary:
    "AI & ML undergraduate with hands-on experience in developing full-stack web applications and AI-powered systems using Python, React, Firebase, and Computer Vision technologies. Built and deployed practical solutions including attendance automation systems, civic issue reporting platforms, and AI-powered detection applications. Strong interest in software engineering, real-time systems, and scalable application development.",
  coreSkills: [
    "Python",
    "TypeScript",
    "React",
    "Tailwind CSS",
    "Firebase",
    "Supabase",
    "Deno",
    "Zustand",
    "Computer Vision",
    "YOLOv7",
    "PWA",
  ],
  education: [
    {
      degree: "Bachelor of Technology (B.Tech) — Computer Science & Engineering (AI & ML)",
      institution: "Annamacharya Institute of Technology & Sciences (AITS), Kadapa",
      period: "2023 – 2027 (Present) • CGPA: 8.34",
      highlights:
        "Coursework in Artificial Intelligence, Machine Learning, Data Structures, and Web Development. Built real-world projects including an Attendance Management System, Student Association Website, and Object Detection Software.",
    },
    {
      degree: "Senior Secondary (Class XII) — PCMB",
      institution: "Kendriya Vidyalaya, Kadapa",
      period: "Central Board of Secondary Education (CBSE) • Completed in 2022",
    },
    {
      degree: "Secondary School (Class X)",
      institution: "Montesorrie Indus School, Kurnool",
      period: "Central Board of Secondary Education (CBSE) • Completed in 2020",
    },
  ],
  technicalHighlights: [
    "Developed and deployed multiple full-stack web applications using React, TypeScript, Firebase, and Supabase.",
    "Experience building AI-powered systems using Computer Vision, YOLOv7, and real-time image analysis workflows.",
    "Built geolocation-enabled and realtime-enabled systems with modern web technologies and cloud services.",
    "Led technical events and student coordination activities as President of ThinkBotz.",
    "Experimented with LLaMA-based conversational AI assistant customization and AI automation workflows.",
  ],
  keyProjects: [
    {
      title: "BunkMaar – Student Attendance Management System",
      stack: "React • TypeScript • Vite • Tailwind CSS • Zustand • Firebase • Recharts • PWA",
      bullets: [
        "Developed a PWA-ready student attendance platform using React, TypeScript, Zustand, and Firebase for real-time attendance management.",
        "Implemented timetable, calendar, subject analytics, and attendance prediction features to estimate required attendance percentages.",
        "Designed responsive mobile-first interfaces with dark/light themes and offline-capable PWA functionality.",
      ],
    },
    {
      title: "Civic Eye – AI Civic Issue Reporting Platform (Ongoing)",
      stack: "React • TypeScript • Supabase • Deno • Tailwind CSS • React-Leaflet • AI/ML",
      bullets: [
        "Built a full-stack civic issue reporting platform using React, TypeScript, Supabase, and Deno serverless functions for real-time issue management.",
        "Implemented live camera-based location capture with EXIF GPS extraction and reverse geolocation for accurate automatic area tagging.",
        "Developed AI-powered image analysis workflows to classify issue type, department, and priority using structured AI responses.",
      ],
    },
    {
      title: "Group Photo Attendance System (Ongoing)",
      stack: "Python • Computer Vision • AI/ML",
      bullets: [
        "Building a two-stage pipeline using face detection and face recognition models for automated attendance systems.",
        "Researching optimization strategies for multi-face recognition and automated attendance processing.",
      ],
    },
  ],
  certifications: [
    { title: "Prompt Engineering for AI", issuer: "edX • 2024" },
    { title: "SAMSLESHANA 2024", issuer: "National Level Technical Symposium Certificate" },
    { title: "Smart India Hackathon", issuer: "Participant • 2024" },
  ],
  languages: [
    { name: "English", level: "Fluent" },
    { name: "Hindi", level: "Conversational" },
    { name: "Telugu", level: "Native" },
    { name: "Urdu", level: "Native" },
  ],
};

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  profile: DEFAULT_PROFILE,
  projects: PROJECTS,
  resume: DEFAULT_RESUME,
};
