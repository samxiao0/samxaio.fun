import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Layers,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  User,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useTheme } from "@/components/ThemeProvider";
import { useUiStyle } from "@/components/UiStyleProvider";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { useTreasureHunt } from "@/components/TreasureHuntContext";

export const OPEN_COMMAND_PALETTE_EVENT = "samxiao:open-command-palette";

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { setUiStyle } = useUiStyle();
  const { content } = usePortfolioData();
  const { stage, advanceFromCommand } = useTreasureHunt();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    };
  }, []);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.profile.email);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 700);
    } catch {
      window.location.href = `mailto:${content.profile.email}`;
    }
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a page, project, or action..." />
      <CommandList>
        <CommandEmpty className="py-8 text-center font-mono text-xs uppercase text-muted-foreground">
          No matching commands found.
        </CommandEmpty>

        <CommandGroup heading="Pages">
          <CommandItem onSelect={() => go("/")}>
            <Home className="mr-2" />
            <span>Home</span>
            <CommandShortcut>/</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => go("/about")}>
            <User className="mr-2" />
            <span>About</span>
            <CommandShortcut>/about</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => go("/projects")}>
            <FolderGit2 className="mr-2" />
            <span>Projects</span>
            <CommandShortcut>/projects</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => go("/resume")}>
            <FileText className="mr-2" />
            <span>Resume</span>
            <CommandShortcut>/resume</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Projects">
          {content.projects.map((project) => (
            <CommandItem
              key={project.id}
              onSelect={() => {
                setOpen(false);
                navigate(`/projects?project=${encodeURIComponent(project.id)}`);
              }}
            >
              <FolderGit2 className="mr-2" />
              <span>{project.title}</span>
              <CommandShortcut>{project.category}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Quick Actions">
          {stage === 3 && (
            <CommandItem
              value="treasure x marks the spot vault"
              onSelect={() => {
                setOpen(false);
                advanceFromCommand();
              }}
            >
              <Compass className="mr-2" />
              <span>X Marks the Spot — Open Cipher Lock</span>
              <CommandShortcut>4/5</CommandShortcut>
            </CommandItem>
          )}
          <CommandItem onSelect={copyEmail}>
            {copied ? <Check className="mr-2" /> : <Copy className="mr-2" />}
            <span>{copied ? "Copied Email!" : `Copy Email (${content.profile.email})`}</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              toggleTheme();
              setOpen(false);
            }}
          >
            {theme === "dark" ? <Sun className="mr-2" /> : <Moon className="mr-2" />}
            <span>Switch to {theme === "dark" ? "Light" : "Dark"} Mode</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Interface Style">
          <CommandItem
            onSelect={() => {
              setUiStyle("minimal");
              setOpen(false);
            }}
          >
            <Sparkles className="mr-2" />
            <span>UI Style: Minimal (Default)</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setUiStyle("neobrutalist");
              setOpen(false);
            }}
          >
            <Layers className="mr-2" />
            <span>UI Style: Neo-Brutalist</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setUiStyle("ascii");
              setOpen(false);
            }}
          >
            <Terminal className="mr-2" />
            <span>UI Style: Clean Dark ASCII TUI</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
