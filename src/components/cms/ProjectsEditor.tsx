import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Star, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectCategory, ProjectItem } from "@/data/projects";
import { uploadAssetToGitHub } from "@/lib/githubStorage";

interface ProjectsEditorProps {
  initialProjects: ProjectItem[];
  onSave: (projects: ProjectItem[]) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const EMPTY_PROJECT: ProjectItem = {
  id: "",
  title: "",
  description: "",
  image: "",
  category: "Full-Stack",
  status: "Live",
  featured: false,
  tags: [],
  liveUrl: "",
  githubUrl: "",
};

export function ProjectsEditor({ initialProjects, onSave, onNotify }: ProjectsEditorProps) {
  const [items, setItems] = useState<ProjectItem[]>(initialProjects);
  const [draft, setDraft] = useState<ProjectItem>(EMPTY_PROJECT);
  const [tagsText, setTagsText] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const startEdit = (index: number) => {
    const target = items[index];
    setEditingIndex(index);
    setDraft({ ...target });
    setTagsText(target.tags.join(", "));
  };

  const resetForm = () => {
    setEditingIndex(null);
    setDraft(EMPTY_PROJECT);
    setTagsText("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadAssetToGitHub(file, "images");
      setDraft((prev) => ({ ...prev, image: result.cdnUrl }));
      onNotify("Image uploaded to GitHub Storage.");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Image upload failed.", true);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const upsertProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.description.trim()) {
      onNotify("Project title and description are required.", true);
      return;
    }

    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const slug =
      draft.id.trim() ||
      draft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const cleanItem: ProjectItem = {
      ...draft,
      id: slug,
      title: draft.title.trim(),
      description: draft.description.trim(),
      image: draft.image?.trim() || undefined,
      liveUrl: draft.liveUrl?.trim() || undefined,
      githubUrl: draft.githubUrl?.trim() || undefined,
      tags: parsedTags,
    };

    if (editingIndex !== null) {
      setItems((prev) => prev.map((it, idx) => (idx === editingIndex ? cleanItem : it)));
    } else {
      setItems((prev) => [cleanItem, ...prev]);
    }
    resetForm();
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setItems(copy);
  };

  const toggleFeatured = (index: number) => {
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, featured: !it.featured } : it)),
    );
  };

  const deleteItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
    if (editingIndex === index) resetForm();
  };

  const handlePersist = async () => {
    setSaving(true);
    try {
      await onSave(items);
      onNotify("Projects saved to Firestore!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Failed to save projects.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-yellow text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">
            {editingIndex !== null ? "Edit Project" : "Add New Project"}
          </CardTitle>
          {editingIndex !== null && (
            <Button type="button" size="sm" variant="outline" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={upsertProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="font-mono text-xs uppercase font-bold">Title *</Label>
                <Input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. BunkMaar"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="font-mono text-xs uppercase font-bold">Category</Label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as ProjectCategory })
                    }
                    className="mt-1 flex h-10 w-full border-2 border-foreground bg-background px-3 py-2 text-sm font-bold"
                  >
                    <option value="AI & ML">AI &amp; ML</option>
                    <option value="Full-Stack">Full-Stack</option>
                    <option value="Web">Web</option>
                  </select>
                </div>
                <div>
                  <Label className="font-mono text-xs uppercase font-bold">Status</Label>
                  <select
                    value={draft.status || "Live"}
                    onChange={(e) =>
                      setDraft({ ...draft, status: e.target.value as "Live" | "Ongoing" })
                    }
                    className="mt-1 flex h-10 w-full border-2 border-foreground bg-background px-3 py-2 text-sm font-bold"
                  >
                    <option value="Live">Live</option>
                    <option value="Ongoing">Ongoing</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <Label className="font-mono text-xs uppercase font-bold">Description *</Label>
              <Textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                placeholder="What does this project do?"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="font-mono text-xs uppercase font-bold">
                  Tags (comma-separated)
                </Label>
                <Input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="React, TypeScript, Firebase"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="font-mono text-xs uppercase font-bold">
                  Image URL or GitHub Upload
                </Label>
                <div className="flex flex-col sm:flex-row gap-2 mt-1">
                  <Input
                    value={draft.image || ""}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    placeholder="/screenshot.png or CDN URL"
                    className="min-w-0 flex-1"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 bg-nb-cyan text-black font-mono text-xs font-bold uppercase cursor-pointer nb-interactive shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="font-mono text-xs uppercase font-bold">Live Demo URL</Label>
                <Input
                  value={draft.liveUrl || ""}
                  onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="font-mono text-xs uppercase font-bold">GitHub Source URL</Label>
                <Input
                  value={draft.githubUrl || ""}
                  onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(draft.featured)}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                  className="w-4 h-4 accent-primary"
                />
                Feature on Home Page
              </label>

              <Button type="submit" variant="secondary">
                <Plus className="w-4 h-4" />
                {editingIndex !== null ? "Update in List" : "Add to List"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-cyan text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">
            Current Projects ({items.length})
          </CardTitle>
          <Button type="button" onClick={handlePersist} disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save to Live Site"}
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          {items.map((proj, idx) => (
            <div
              key={`${proj.id}-${idx}`}
              className="p-4 border-2 border-foreground bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-bold text-foreground">{proj.title}</span>
                  <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-muted border border-foreground">
                    {proj.category}
                  </span>
                  {proj.featured && (
                    <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-nb-lime text-black border border-foreground">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">{proj.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant={proj.featured ? "secondary" : "outline"}
                  onClick={() => toggleFeatured(idx)}
                  title="Toggle Featured on Home"
                >
                  <Star className="w-3.5 h-3.5" />
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => moveItem(idx, -1)}>
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => moveItem(idx, 1)}>
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => startEdit(idx)}>
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteItem(idx)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
