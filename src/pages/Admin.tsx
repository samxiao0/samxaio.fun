import { useState } from "react";
import { Database, LogOut, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import Nav from "@/components/Nav";
import NotFound from "@/pages/NotFound";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTreasureHunt } from "@/components/TreasureHuntContext";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { ALLOWED_ADMIN_EMAIL } from "@/lib/firebase";
import {
  saveProfileToFirestore,
  saveProjectsToFirestore,
  saveResumeToFirestore,
  seedAllToFirestore,
} from "@/lib/portfolioService";
import { ProjectsEditor } from "@/components/cms/ProjectsEditor";
import { ResumeEditor } from "@/components/cms/ResumeEditor";
import { ProfileEditor } from "@/components/cms/ProfileEditor";

const Admin = () => {
  const { vaultUnlocked } = useTreasureHunt();
  const { user, isAuthenticated, loading, authError, isConfigured, signInWithGoogle, logout } =
    useAdminAuth();
  const { content, refresh } = usePortfolioData();

  const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const [seeding, setSeeding] = useState(false);

  const notify = (text: string, isError = false) => {
    setNotice({ text, isError });
    window.setTimeout(() => setNotice(null), 5000);
  };

  // Stealth guard: hide the vault behind 404 unless unlocked via the 3-step treasure hunt or already signed in
  if (!loading && !vaultUnlocked && !isAuthenticated) {
    return <NotFound />;
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Nav />
        <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 text-center font-mono text-sm uppercase">
          Checking Vault Authorization...
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen">
        <Nav />
        <main className="max-w-lg mx-auto px-6 pt-32 pb-24">
          <Card className="animate-pop-in">
            <CardHeader className="border-b-2 border-foreground bg-nb-yellow text-black text-center">
              <div className="mx-auto mb-3 w-12 h-12 bg-white text-black border-2 border-black shadow-[3px_3px_0px_#0d0d0d] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <CardTitle className="uppercase">Owner Vault</CardTitle>
              <CardDescription className="text-black/80 font-mono text-xs font-bold uppercase">
                Restricted strictly to {ALLOWED_ADMIN_EMAIL}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {!isConfigured && (
                <Alert className="border-2 border-foreground bg-muted">
                  <ShieldAlert className="w-4 h-4" />
                  <AlertDescription className="text-xs leading-relaxed">
                    Firebase env vars are not set yet. Add{" "}
                    <code>VITE_FIREBASE_API_KEY</code>, <code>VITE_FIREBASE_AUTH_DOMAIN</code>,{" "}
                    <code>VITE_FIREBASE_PROJECT_ID</code>, and <code>VITE_FIREBASE_APP_ID</code>{" "}
                    to <code>.env</code> (see <code>.env.example</code>).
                  </AlertDescription>
                </Alert>
              )}

              {authError && (
                <Alert variant="destructive" className="border-2 border-foreground">
                  <AlertDescription className="text-xs font-bold">{authError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="button"
                size="lg"
                className="w-full"
                onClick={signInWithGoogle}
                disabled={!isConfigured}
              >
                Sign in with Google ({ALLOWED_ADMIN_EMAIL})
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedAllToFirestore(content);
      await refresh();
      notify("Seeded current portfolio data to Firestore!");
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to seed Firestore.", true);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main id="main-content" className="max-w-5xl mx-auto px-6 pt-28 pb-24">
        {/* Top Owner Header */}
        <div className="mb-8 border-[3px] border-foreground bg-card shadow-brutal p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 mb-2 bg-nb-lime text-black border-2 border-foreground font-mono text-xs font-bold uppercase">
              Verified Owner: {user?.email}
            </span>
            <h1 className="text-3xl font-extrabold uppercase tracking-tight">
              Portfolio Live CMS
            </h1>
            <p className="text-xs font-mono text-muted-foreground mt-1">
              Firestore Database + GitHub Asset Storage
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => refresh()}>
              <RefreshCw className="w-3.5 h-3.5" />
              Reload
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? "Seeding..." : "Sync Defaults to Firestore"}
            </Button>
            <Button type="button" variant="destructive" size="sm" onClick={() => logout()}>
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </div>

        {notice && (
          <Alert
            className={`mb-6 border-2 border-foreground shadow-brutal-sm ${
              notice.isError ? "bg-destructive text-destructive-foreground" : "bg-nb-lime text-black"
            }`}
          >
            <AlertDescription className="font-mono text-xs font-bold uppercase">
              {notice.text}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="projects">
          <TabsList className="mb-6">
            <TabsTrigger value="projects">Projects ({content.projects.length})</TabsTrigger>
            <TabsTrigger value="resume">Resume</TabsTrigger>
            <TabsTrigger value="profile">Home &amp; About</TabsTrigger>
          </TabsList>

          <TabsContent value="projects">
            <ProjectsEditor
              initialProjects={content.projects}
              onSave={async (projects) => {
                await saveProjectsToFirestore(projects);
                await refresh();
              }}
              onNotify={notify}
            />
          </TabsContent>

          <TabsContent value="resume">
            <ResumeEditor
              initialResume={content.resume}
              onSave={async (resume) => {
                await saveResumeToFirestore(resume);
                await refresh();
              }}
              onNotify={notify}
            />
          </TabsContent>

          <TabsContent value="profile">
            <ProfileEditor
              initialProfile={content.profile}
              onSave={async (profile) => {
                await saveProfileToFirestore(profile);
                await refresh();
              }}
              onNotify={notify}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
