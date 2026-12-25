import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface RouteSeo {
  title: string;
  description: string;
}

const ROUTE_META: Record<string, RouteSeo> = {
  "/contact": {title:"Contact | SAMXIAO",description:"Get in touch with Syed Mohammad Sameer."},
  "/": {
    title: "SAMXIAO | Syed Mohammad Sameer — AI & Full-Stack Developer",
    description:
      "Official portfolio of SAMXIAO (Syed Mohammad Sameer) — Final-year B.Tech CSE (AI & ML) student, AI builder, and Full-Stack Developer.",
  },
  "/about": {
    title: "About SAMXIAO | Syed Mohammad Sameer",
    description:
      "Learn about SAMXIAO (Syed Mohammad Sameer) — B.Tech CSE (AI & ML) student at AITS Kadapa, ThinkBotz President, and builder of AI & web apps.",
  },
  "/projects": {
    title: "Projects by SAMXIAO | BunkMaar, Civic Eye, ResumeRip",
    description:
      "Explore projects built by SAMXIAO (Syed Mohammad Sameer): BunkMaar attendance manager, Civic Eye AI reporter, ResumeRip, and computer vision pipelines.",
  },
  "/resume": {
    title: "Resume — SAMXIAO (Syed Mohammad Sameer)",
    description:
      "View or download the resume of Syed Mohammad Sameer (SAMXIAO) — education, skills, certifications, and AI/full-stack projects.",
  },
};

function upsertMeta(selector: string, attrName: "name" | "property", attrValue: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

const SeoHead = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? {
      title: "SAMXIAO | Syed Mohammad Sameer",
      description:
        "Official portfolio of SAMXIAO (Syed Mohammad Sameer) — AI & Full-Stack Developer.",
    };

    const canonicalUrl = `https://samxiao.in${pathname === "/" ? "/" : pathname}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', "name", "description", meta.description);
    upsertMeta('meta[property="og:title"]', "property", "og:title", meta.title);
    upsertMeta('meta[property="og:description"]', "property", "og:description", meta.description);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", meta.description);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pathname]);

  return null;
};

export default SeoHead;
