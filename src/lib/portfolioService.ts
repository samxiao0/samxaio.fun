import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  DEFAULT_PORTFOLIO_CONTENT,
  type PortfolioContent,
  type ResumeData,
  type SiteProfile,
} from "@/data/portfolioDefaults";
import type { ProjectItem } from "@/data/projects";

const COLLECTION = "portfolio";

export async function fetchPortfolioContent(): Promise<PortfolioContent> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_PORTFOLIO_CONTENT;
  }

  try {
    const [profileSnap, projectsSnap, resumeSnap] = await Promise.all([
      getDoc(doc(db, COLLECTION, "profile")),
      getDoc(doc(db, COLLECTION, "projects")),
      getDoc(doc(db, COLLECTION, "resume")),
    ]);

    const profile = profileSnap.exists()
      ? { ...DEFAULT_PORTFOLIO_CONTENT.profile, ...(profileSnap.data() as Partial<SiteProfile>) }
      : DEFAULT_PORTFOLIO_CONTENT.profile;

    const projectsData = projectsSnap.exists()
      ? (projectsSnap.data() as { items?: ProjectItem[] })
      : null;
    const projects =
      projectsData?.items && Array.isArray(projectsData.items)
        ? projectsData.items
        : DEFAULT_PORTFOLIO_CONTENT.projects;

    const resume = resumeSnap.exists()
      ? { ...DEFAULT_PORTFOLIO_CONTENT.resume, ...(resumeSnap.data() as Partial<ResumeData>) }
      : DEFAULT_PORTFOLIO_CONTENT.resume;

    return { profile, projects, resume };
  } catch (err) {
    console.warn("Falling back to default portfolio content:", err);
    return DEFAULT_PORTFOLIO_CONTENT;
  }
}

function assertDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured yet. Add VITE_FIREBASE_* environment variables.");
  }
  return db;
}

export async function saveProfileToFirestore(profile: SiteProfile): Promise<void> {
  const firestore = assertDb();
  await setDoc(doc(firestore, COLLECTION, "profile"), {
    ...profile,
    updatedAt: new Date().toISOString(),
  });
}

export async function saveProjectsToFirestore(projects: ProjectItem[]): Promise<void> {
  const firestore = assertDb();
  await setDoc(doc(firestore, COLLECTION, "projects"), {
    items: projects,
    updatedAt: new Date().toISOString(),
  });
}

export async function saveResumeToFirestore(resume: ResumeData): Promise<void> {
  const firestore = assertDb();
  await setDoc(doc(firestore, COLLECTION, "resume"), {
    ...resume,
    updatedAt: new Date().toISOString(),
  });
}

export async function seedAllToFirestore(content: PortfolioContent): Promise<void> {
  await Promise.all([
    saveProfileToFirestore(content.profile),
    saveProjectsToFirestore(content.projects),
    saveResumeToFirestore(content.resume),
  ]);
}
