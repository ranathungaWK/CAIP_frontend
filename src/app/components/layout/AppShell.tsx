import { ReactNode, useState, useEffect } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  GitBranch,
  Settings,
  LogOut,
  Cpu,
  Brain,
  Activity,
  Network,
  Sun,
  Moon,
  ChevronDown,
  Sparkles,
  Lock,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Project } from "../../data/mockData";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

export type AppPage =
  | "dashboard"
  | "project-inputs"
  | "project-repositories"
  | "project-analysis"
  | "project-knowledge"
  | "project-results"
  | "settings";

interface AppShellProps {
  children: ReactNode;
  page: AppPage;
  onNavigate: (page: AppPage) => void;
  activeProject: Project | null;
  onLogout: () => void;
  userName: string;
  userEmail: string;
}

interface NavItem {
  id: AppPage;
  label: string;
  icon: ReactNode;
}

const DASHBOARD_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={14} /> },
  { id: "settings", label: "Settings", icon: <Settings size={14} /> },
];

const PROJECT_NAV: NavItem[] = [
  { id: "project-repositories", label: "Repositories", icon: <GitBranch size={14} /> },
  { id: "project-inputs", label: "Inputs & Artifacts", icon: <FolderOpen size={14} /> },
  { id: "project-analysis", label: "Analysis", icon: <Activity size={14} /> },
  { id: "project-knowledge", label: "Knowledge Base", icon: <Brain size={14} /> },
  { id: "project-results", label: "Architecture", icon: <Network size={14} /> },
];

export function AppShell({
  children,
  page,
  onNavigate,
  activeProject,
  onLogout,
  userName,
  userEmail,
}: AppShellProps) {
  const isProjectPage = page.startsWith("project-");

  // ── Theme State & Effect ──────────────────────────────────────────────────
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("caip-theme");
      if (saved === "light" || saved === "dark") return saved;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("caip-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  // Keyboard shortcut Alt + T for theme toggling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "t" || e.key === "T")) {
        e.preventDefault();
        toggleTheme();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--background)] transition-colors duration-200">
      {/* ── Top Navigation Bar (Rootcode Capsule Style) ────────────────────── */}
      <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-10 pt-4 pb-2 shrink-0 bg-transparent transition-colors duration-200">
        <div
          className="mx-auto max-w-6xl h-14 flex items-center justify-between px-6 sm:px-8 rounded-full border bg-[var(--card)]/80 dark:bg-zinc-950/85 backdrop-blur-2xl shadow-xl shadow-black/5 dark:shadow-black/35 transition-all duration-200"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Left: Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate("dashboard")}
              className="flex items-center gap-2.5 group cursor-pointer text-left focus:outline-none"
              title="Go to Dashboard"
            >
              {/* Concentric geometric hexagon (matching Rootcode's iconic mark) */}
              <div className="relative flex items-center justify-center w-7 h-7 text-indigo-500 transition-transform duration-300 group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 21 7.2 21 16.8 12 22 3 16.8 3 7.2 12 2" />
                  <polygon points="12 6.5 17 9.4 17 14.6 12 17.5 7 14.6 7 9.4 12 6.5" strokeWidth="1.6" fill="currentColor" fillOpacity="0.18" />
                </svg>
              </div>
              <span className="font-bold tracking-tight text-[15px] text-[var(--foreground)]">
                CAIP
              </span>
            </button>
          </div>

          {/* Center: Navigation Links (Pristine Rootcode Typography with Underline) */}
          <nav className="flex items-center gap-6 sm:gap-8">
            {(isProjectPage && activeProject ? PROJECT_NAV : DASHBOARD_NAV).map((item) => {
              const active = page === item.id;
              const isLocked = item.id === "project-results" && activeProject?.status !== "done";

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (isLocked) {
                      toast.info("Please build your Knowledge Graph in Knowledge Base first.");
                      onNavigate("project-knowledge");
                      return;
                    }
                    onNavigate(item.id);
                  }}
                  className="relative py-1 text-[13px] font-medium transition-colors cursor-pointer select-none whitespace-nowrap focus:outline-none flex items-center"
                >
                  <span
                    className={`transition-colors duration-150 flex items-center gap-1 ${
                      active
                        ? "text-[var(--foreground)] font-semibold"
                        : isLocked
                        ? "text-[var(--muted-foreground)]/50 hover:text-[var(--muted-foreground)]/80"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isLocked && (
                      <span className="text-amber-500 opacity-80" title="Complete Knowledge Base first">
                        <Lock size={10} />
                      </span>
                    )}
                  </span>

                  {/* Active underline directly below text (Rootcode style) */}
                  {active && (
                    <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-indigo-500 dark:bg-indigo-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Theme Toggle & User Profile Capsule (Rootcode "Talk to us" style) */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center w-8 h-8 rounded-full text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors cursor-pointer"
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode (Alt+T)`}
            >
              {theme === "dark" ? (
                <Moon size={15} className="text-indigo-400" />
              ) : (
                <Sun size={15} className="text-amber-500" />
              )}
            </button>

            {/* High-contrast Pill Button (Rootcode "Talk to us" equivalent) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-all duration-200 cursor-pointer shadow-md focus:outline-none select-none"
                >
                  <div className="flex items-center justify-center w-5 h-5 rounded-full text-white text-[10px] font-bold bg-indigo-600 shadow-sm">
                    {userName[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
                    {userName}
                  </span>
                  <ChevronDown size={11} className="opacity-70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-1.5 shadow-xl border border-[var(--border)] bg-[var(--popover)] rounded-2xl">
                <DropdownMenuLabel className="font-normal px-2.5 py-2">
                  <div className="flex flex-col space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">{userName}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)] truncate">{userEmail}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[var(--border)]" />
                <DropdownMenuItem
                  onClick={() => onNavigate("dashboard")}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs cursor-pointer rounded-lg hover:bg-[var(--accent)] text-[var(--foreground)]"
                >
                  <LayoutDashboard size={14} className="text-[var(--muted-foreground)]" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onNavigate("settings")}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs cursor-pointer rounded-lg hover:bg-[var(--accent)] text-[var(--foreground)]"
                >
                  <Settings size={14} className="text-[var(--muted-foreground)]" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={toggleTheme}
                  className="flex items-center justify-between px-2.5 py-2 text-xs cursor-pointer rounded-lg hover:bg-[var(--accent)] text-[var(--foreground)]"
                >
                  <span className="flex items-center gap-2">
                    {theme === "dark" ? <Moon size={14} className="text-indigo-400" /> : <Sun size={14} className="text-amber-500" />}
                    <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                  </span>
                  <span className="text-[10px] opacity-40 font-mono">Alt+T</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[var(--border)]" />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="flex items-center gap-2 px-2.5 py-2 text-xs cursor-pointer rounded-lg text-rose-500 hover:bg-rose-500/10 focus:text-rose-500 focus:bg-rose-500/10 font-medium"
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* ── Main Workspace Content (Full Width) ─────────────────────────── */}
      <main className="flex-1 overflow-auto bg-[var(--background)] transition-colors duration-200">
        {children}
      </main>
    </div>
  );
}
