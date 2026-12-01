import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Globe, Github, Linkedin, Mail, MapPin, Phone, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { useUiStyle } from "@/components/UiStyleProvider";

const RESUME_SECTIONS = [
  { id: "summary", label: "summary" },
  { id: "skills", label: "skills" },
  { id: "education", label: "education" },
  { id: "highlights", label: "highlights" },
  { id: "projects", label: "projects" },
  { id: "certs", label: "certs" },
];

export default function Resume() {
  const { uiStyle } = useUiStyle();
  const isAscii = uiStyle === "ascii";
  const isBrutal = uiStyle === "neobrutalist";
  const { content } = usePortfolioData();
  const { resume } = content;

  return (
    <div className="min-h-screen">
      <Nav />
      <main
        id="main-content"
        className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-[72px] sm:pt-28 pb-16 sm:pb-24 animate-fade-in"
      >
        {/* Header */}
        <div className="mb-5 sm:mb-6 term-window p-4 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6">
            <div className="min-w-0">
              <p className="font-mono text-xs text-primary font-bold mb-1.5 sm:mb-2 uppercase">
                {isAscii ? "$ cat ~/resume.txt" : "Curriculum Vitae"}
              </p>
              <h1
                className={`text-xl sm:text-4xl font-bold tracking-tight mb-2 break-words ${
                  isBrutal || isAscii ? "uppercase" : ""
                }`}
              >
                {resume.fullName}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1.5 mb-4">
                <MapPin className="w-4 h-4 shrink-0 text-primary" />
                <span>{resume.location}</span>
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
                <a
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors break-all"
                  href={`mailto:${resume.email}`}
                >
                  <Mail className="w-3.5 h-3.5 text-primary" />
                  {resume.email}
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  {resume.phone}
                </span>
                <a
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                  href={resume.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="w-3.5 h-3.5 text-primary" />
                  {resume.githubDisplay}
                </a>
                <a
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                  href={resume.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin className="w-3.5 h-3.5 text-primary" />
                  {resume.linkedinDisplay}
                </a>
                <a
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                  href={resume.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  {resume.websiteDisplay}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 no-print shrink-0">
              <Button asChild>
                <a
                  href={resume.pdfUrl}
                  download="SYED_MOHAMMAD_SAMEER_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print
              </Button>
            </div>
          </div>
        </div>

        {/* Quick-Jump Section Bar */}
        <div className="mb-8 flex flex-wrap gap-2 no-print">
          {RESUME_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3 py-1.5 bg-card text-foreground font-mono text-[11px] font-bold uppercase tracking-wider term-btn hover:text-primary"
            >
              #{sec.label}
            </a>
          ))}
        </div>

        <div className="grid gap-6">
          {/* Professional Summary */}
          <Card id="summary" className="scroll-mt-24">
            <CardHeader className="border-b border-border bg-muted/70 py-3.5">
              <CardTitle className="uppercase text-base sm:text-lg text-primary">
                [01] Professional Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {resume.summary}
              </p>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card id="skills" className="scroll-mt-24">
            <CardHeader className="border-b border-border bg-muted/70 py-3.5 flex flex-row items-center justify-between gap-2">
              <CardTitle className="uppercase text-base sm:text-lg text-primary">
                [02] Core Technologies
              </CardTitle>
              <span className="font-mono text-[10px] text-muted-foreground uppercase hidden sm:inline">
                click skill → filter projects
              </span>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="flex flex-wrap gap-2">
                {resume.coreSkills.map((skill) => (
                  <Link key={skill} to={`/projects?q=${encodeURIComponent(skill)}`}>
                    <Badge
                      variant="outline"
                      className="px-3 py-1 cursor-pointer hover:border-primary hover:text-primary transition-colors"
                    >
                      [{skill}]
                    </Badge>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card id="education" className="scroll-mt-24">
            <CardHeader className="border-b border-border bg-muted/70 py-3.5">
              <CardTitle className="uppercase text-base sm:text-lg text-primary">
                [03] Education
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="space-y-6">
                {resume.education.map((edu, idx) => (
                  <div
                    key={`${edu.degree}-${idx}`}
                    className={`border-l-2 pl-4 ${
                      idx === 0 ? "border-primary" : "border-border"
                    }`}
                  >
                    <h3 className="font-bold text-base sm:text-lg">{edu.degree}</h3>
                    <p className="font-semibold text-sm text-primary">{edu.institution}</p>
                    <p className="font-mono text-xs uppercase text-muted-foreground mt-1">
                      {edu.period}
                    </p>
                    {edu.highlights && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                        <strong className="text-foreground">Highlights:</strong> {edu.highlights}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Technical Highlights */}
          <Card id="highlights" className="scroll-mt-24">
            <CardHeader className="border-b border-border bg-muted/70 py-3.5">
              <CardTitle className="uppercase text-base sm:text-lg text-primary">
                [04] Technical Highlights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ul className="list-disc list-inside text-xs sm:text-sm text-muted-foreground space-y-2">
                {resume.technicalHighlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Key Projects */}
          <Card id="projects" className="scroll-mt-24">
            <CardHeader className="border-b border-border bg-muted/70 py-3.5">
              <CardTitle className="uppercase text-base sm:text-lg text-primary">
                [05] Key Projects
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="space-y-4 text-xs sm:text-sm text-muted-foreground">
                {resume.keyProjects.map((proj, idx) => (
                  <div
                    key={`${proj.title}-${idx}`}
                    className="p-4 border border-border bg-background"
                  >
                    <h4 className="font-bold text-sm sm:text-base text-foreground">{proj.title}</h4>
                    <p className="mt-1 font-mono text-[11px] text-primary font-bold">{proj.stack}</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      {proj.bullets.filter(Boolean).map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Certifications & Languages */}
          <div id="certs" className="grid grid-cols-1 md:grid-cols-2 gap-6 scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border bg-muted/70 py-3.5">
                <CardTitle className="uppercase text-base sm:text-lg text-primary">
                  [06] Certifications
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                <div className="space-y-3 text-xs sm:text-sm text-muted-foreground">
                  {resume.certifications.map((cert, idx) => (
                    <div key={`${cert.title}-${idx}`}>
                      <h4 className="font-bold text-foreground">{cert.title}</h4>
                      <p>{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border bg-muted/70 py-3.5">
                <CardTitle className="uppercase text-base sm:text-lg text-primary">
                  [07] Languages
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                  {resume.languages.map((lang) => (
                    <div key={lang.name}>
                      <span className="font-bold text-foreground">{lang.name}</span>
                      <div className="text-muted-foreground">{lang.level}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
