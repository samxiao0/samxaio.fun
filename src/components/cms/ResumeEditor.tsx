import { useState } from "react";
import { Plus, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ResumeData } from "@/data/portfolioDefaults";
import { uploadAssetToGitHub } from "@/lib/githubStorage";

interface ResumeEditorProps {
  initialResume: ResumeData;
  onSave: (resume: ResumeData) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ResumeEditor({ initialResume, onSave, onNotify }: ResumeEditorProps) {
  const [resume, setResume] = useState<ResumeData>(initialResume);
  const [skillsText, setSkillsText] = useState(initialResume.coreSkills.join(", "));
  const [highlightsText, setHighlightsText] = useState(
    initialResume.technicalHighlights.join("\n"),
  );
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const result = await uploadAssetToGitHub(file, "documents");
      setResume((prev) => ({ ...prev, pdfUrl: result.rawUrl }));
      onNotify("Resume PDF uploaded to GitHub Storage!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "PDF upload failed.", true);
    } finally {
      setUploadingPdf(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated: ResumeData = {
        ...resume,
        coreSkills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        technicalHighlights: highlightsText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      await onSave(updated);
      onNotify("Resume saved to Firestore!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Failed to save resume.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-yellow text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">Resume Header &amp; PDF</CardTitle>
          <Button type="submit" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Resume"}
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Full Name</Label>
              <Input
                value={resume.fullName}
                onChange={(e) => setResume({ ...resume, fullName: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Location</Label>
              <Input
                value={resume.location}
                onChange={(e) => setResume({ ...resume, location: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Email</Label>
              <Input
                value={resume.email}
                onChange={(e) => setResume({ ...resume, email: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Phone</Label>
              <Input
                value={resume.phone}
                onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">
              Resume PDF URL or Upload to GitHub
            </Label>
            <div className="flex flex-col sm:flex-row gap-2 mt-1">
              <Input
                value={resume.pdfUrl}
                onChange={(e) => setResume({ ...resume, pdfUrl: e.target.value })}
                className="min-w-0 flex-1"
              />
              <label className="inline-flex items-center gap-1.5 px-3 bg-nb-cyan text-black font-mono text-xs font-bold uppercase cursor-pointer nb-interactive shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingPdf ? "..." : "Upload PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  disabled={uploadingPdf}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">Professional Summary</Label>
            <Textarea
              rows={4}
              value={resume.summary}
              onChange={(e) => setResume({ ...resume, summary: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">
              Core Skills (comma-separated)
            </Label>
            <Input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">
              Technical Highlights (one per line)
            </Label>
            <Textarea
              rows={5}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-lime text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">Education</CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setResume({
                ...resume,
                education: [
                  ...resume.education,
                  { degree: "", institution: "", period: "", highlights: "" },
                ],
              })
            }
          >
            <Plus className="w-3.5 h-3.5" />
            Add Education
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {resume.education.map((edu, idx) => (
            <div key={idx} className="p-4 border-2 border-foreground bg-background space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-bold uppercase">Entry #{idx + 1}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    setResume({
                      ...resume,
                      education: resume.education.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Input
                placeholder="Degree"
                value={edu.degree}
                onChange={(e) => {
                  const next = [...resume.education];
                  next[idx] = { ...next[idx], degree: e.target.value };
                  setResume({ ...resume, education: next });
                }}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    setResume({ ...resume, education: next });
                  }}
                />
                <Input
                  placeholder="Period & CGPA"
                  value={edu.period}
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], period: e.target.value };
                    setResume({ ...resume, education: next });
                  }}
                />
              </div>
              <Textarea
                placeholder="Highlights (optional)"
                value={edu.highlights || ""}
                onChange={(e) => {
                  const next = [...resume.education];
                  next[idx] = { ...next[idx], highlights: e.target.value };
                  setResume({ ...resume, education: next });
                }}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Key Projects */}
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-cyan text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">Resume Key Projects</CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setResume({
                ...resume,
                keyProjects: [...resume.keyProjects, { title: "", stack: "", bullets: [] }],
              })
            }
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {resume.keyProjects.map((proj, idx) => (
            <div key={idx} className="p-4 border-2 border-foreground bg-background space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-bold uppercase">Project #{idx + 1}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    setResume({
                      ...resume,
                      keyProjects: resume.keyProjects.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Input
                placeholder="Project title"
                value={proj.title}
                onChange={(e) => {
                  const next = [...resume.keyProjects];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setResume({ ...resume, keyProjects: next });
                }}
              />
              <Input
                placeholder="Tech stack line"
                value={proj.stack}
                onChange={(e) => {
                  const next = [...resume.keyProjects];
                  next[idx] = { ...next[idx], stack: e.target.value };
                  setResume({ ...resume, keyProjects: next });
                }}
              />
              <Textarea
                rows={3}
                placeholder="Bullets (one per line)"
                value={proj.bullets.join("\n")}
                onChange={(e) => {
                  const next = [...resume.keyProjects];
                  next[idx] = {
                    ...next[idx],
                    bullets: e.target.value.split("\n"),
                  };
                  setResume({ ...resume, keyProjects: next });
                }}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Certifications */}
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-pink text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">Certifications</CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setResume({
                ...resume,
                certifications: [...resume.certifications, { title: "", issuer: "" }],
              })
            }
          >
            <Plus className="w-3.5 h-3.5" />
            Add Cert
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          {resume.certifications.map((cert, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <Input
                className="md:col-span-5"
                placeholder="Certificate title"
                value={cert.title}
                onChange={(e) => {
                  const next = [...resume.certifications];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setResume({ ...resume, certifications: next });
                }}
              />
              <Input
                className="md:col-span-6"
                placeholder="Issuer & year"
                value={cert.issuer}
                onChange={(e) => {
                  const next = [...resume.certifications];
                  next[idx] = { ...next[idx], issuer: e.target.value };
                  setResume({ ...resume, certifications: next });
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="destructive"
                className="md:col-span-1"
                onClick={() =>
                  setResume({
                    ...resume,
                    certifications: resume.certifications.filter((_, i) => i !== idx),
                  })
                }
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}

          <div className="pt-4 flex justify-end">
            <Button type="submit" size="lg" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Full Resume"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
