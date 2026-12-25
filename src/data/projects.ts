export type ProjectCategory = "AI & ML" | "Full-Stack" | "Web";

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  category: ProjectCategory;
  status?: "Live" | "Ongoing";
  featured?: boolean;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "bunkmaar",
    title: "BunkMaar – Attendance Manager",
    description:
      "PWA-ready student attendance platform with timetable tracking, subject analytics, and smart attendance percentage predictions.",
    image: "/Screenshot 2026-05-24 141528.png",
    category: "Full-Stack",
    status: "Live",
    featured: true,
    tags: ["React", "TypeScript", "Firebase", "Zustand", "PWA"],
    liveUrl: "https://bunkmaar.tech",
    githubUrl: "https://github.com/samxiao0/bunkmaar",
  },
  {
    id: "civic-eye",
    title: "Civic Eye – AI Issue Reporter",
    description:
      "Full-stack civic issue reporting platform with live EXIF GPS extraction, reverse geolocation, and AI-powered department & priority classification.",
    category: "AI & ML",
    status: "Ongoing",
    featured: true,
    tags: ["React", "TypeScript", "Supabase", "Deno", "AI/ML"],
  },
  {
    id: "resumerip",
    title: "ResumeRip",
    description:
      "Upload your resume and receive multi-perspective AI feedback and roasts tailored for Indian tech job markets.",
    image: "/resumerip.png",
    category: "AI & ML",
    status: "Live",
    featured: true,
    tags: ["AI", "React", "Resume", "Vercel"],
    liveUrl: "https://resumereip.vercel.app",
    githubUrl: "https://github.com/ThinkBotz/resumerip",
  },
  {
    id: "group-photo-attendance",
    title: "Group Photo Attendance System",
    description:
      "Two-stage computer vision pipeline combining face detection and recognition models to automate multi-student classroom attendance.",
    category: "AI & ML",
    status: "Ongoing",
    tags: ["Python", "Computer Vision", "Face Recognition", "AI/ML"],
  },
  {
    id: "portfolio-website",
    title: "Portfolio Website",
    description:
      "Responsive personal portfolio built with Vite, React, TypeScript, and Tailwind CSS featuring custom SVG artwork and searchable project showcases.",
    image: "/Screenshot 2026-05-24 141240.png",
    category: "Web",
    status: "Live",
    tags: ["React", "Vite", "Tailwind CSS", "TypeScript"],
    liveUrl: "https://samxiao.fun",
    githubUrl: "https://github.com/samxiao0/samxaio.fun",
  },
];
