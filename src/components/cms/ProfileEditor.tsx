import { useState } from "react";
import { Save, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SiteProfile } from "@/data/portfolioDefaults";
import { uploadAssetToGitHub } from "@/lib/githubStorage";

interface ProfileEditorProps {
  initialProfile: SiteProfile;
  onSave: (profile: SiteProfile) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ProfileEditor({ initialProfile, onSave, onNotify }: ProfileEditorProps) {
  const [profile, setProfile] = useState<SiteProfile>(initialProfile);
  const [tickerText, setTickerText] = useState(initialProfile.tickerItems.join(", "));
  const [vibesText, setVibesText] = useState(initialProfile.vibeModes.join("\n"));
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const result = await uploadAssetToGitHub(file, "images");
      setProfile((prev) => ({ ...prev, avatarUrl: result.cdnUrl }));
      onNotify("Avatar uploaded to GitHub Storage!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Avatar upload failed.", true);
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...profile,
        tickerItems: tickerText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        vibeModes: vibesText
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
      });
      onNotify("Home & About profile saved to Firestore!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Failed to save profile.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-lime text-black py-4 flex flex-row items-center justify-between">
          <CardTitle className="uppercase text-lg">Home Hero &amp; Links</CardTitle>
          <Button type="submit" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Full Name</Label>
              <Input
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Role Subtitle</Label>
              <Input
                value={profile.roleTitle}
                onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Hero Sticker Badge</Label>
              <Input
                value={profile.heroBadge}
                onChange={(e) => setProfile({ ...profile, heroBadge: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">College Short Label</Label>
              <Input
                value={profile.collegeShort}
                onChange={(e) => setProfile({ ...profile, collegeShort: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">
              Profile Photo URL or Upload to GitHub
            </Label>
            <div className="flex flex-col sm:flex-row gap-2 mt-1">
              <Input
                value={profile.avatarUrl}
                onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                className="min-w-0 flex-1"
              />
              <label className="inline-flex items-center gap-1.5 px-3 bg-nb-cyan text-black font-mono text-xs font-bold uppercase cursor-pointer nb-interactive shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingAvatar ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <Label className="font-mono text-xs uppercase font-bold">Hero Bio</Label>
            <Textarea
              rows={3}
              value={profile.heroBio}
              onChange={(e) => setProfile({ ...profile, heroBio: e.target.value })}
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="font-mono text-xs uppercase font-bold">
                Marquee Items (comma-separated)
              </Label>
              <Input
                value={tickerText}
                onChange={(e) => setTickerText(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">
                Vibe Button Modes (one per line)
              </Label>
              <Textarea
                rows={3}
                value={vibesText}
                onChange={(e) => setVibesText(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b-2 border-foreground bg-nb-cyan text-black py-4">
          <CardTitle className="uppercase text-lg">About Page Content</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label className="font-mono text-xs uppercase font-bold">About Headline</Label>
            <Input
              value={profile.aboutHeadline}
              onChange={(e) => setProfile({ ...profile, aboutHeadline: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="font-mono text-xs uppercase font-bold">About Intro</Label>
            <Textarea
              rows={3}
              value={profile.aboutIntro}
              onChange={(e) => setProfile({ ...profile, aboutIntro: e.target.value })}
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Card 1 Body</Label>
              <Textarea
                rows={4}
                value={profile.aboutCraftBody}
                onChange={(e) => setProfile({ ...profile, aboutCraftBody: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs uppercase font-bold">Card 2 Body</Label>
              <Textarea
                rows={4}
                value={profile.aboutSystemsBody}
                onChange={(e) => setProfile({ ...profile, aboutSystemsBody: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <Label className="font-mono text-xs uppercase font-bold">Quick Facts</Label>
            {profile.quickFacts.map((fact, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Input
                  value={fact.label}
                  onChange={(e) => {
                    const next = [...profile.quickFacts];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setProfile({ ...profile, quickFacts: next });
                  }}
                />
                <Input
                  value={fact.value}
                  onChange={(e) => {
                    const next = [...profile.quickFacts];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setProfile({ ...profile, quickFacts: next });
                  }}
                />
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" size="lg" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Profile & About"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
