import { ReactNode } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  GitBranch,
  Settings,
  LogOut,
  ChevronRight,
  Cpu,
  Brain,
  Activity,
  Network,
} from "lucide-react";
import { Project } from "../../data/mockData";

export type AppPage =
  | "dashboard"
  | "project-inputs"
  | "project-repositories"
  | "project-knowledge"
  | "project-analysis"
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
  requiresProject?: boolean;
}

const TOP_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={15} /> },
  { id: "settings", label: "Settings", icon: <Settings size={15} /> },
];

const PROJECT_NAV: NavItem[] = [
  { id: "project-repositories", label: "Repositories", icon: <GitBranch size={15} />, requiresProject: true },
  { id: "project-inputs", label: "Inputs & Artifacts", icon: <FolderOpen size={15} />, requiresProject: true },
  { id: "project-knowledge", label: "Knowledge Base", icon: <Brain size={15} />, requiresProject: true },
  { id: "project-analysis", label: "Analysis", icon: <Activity size={15} />, requiresProject: true },
  { id: "project-results", label: "Architecture", icon: <Network size={15} />, requiresProject: true },
];

export function AppShell({ children, page, onNavigate, activeProject, onLogout, userName, userEmail }: AppShellProps) {
  const isProjectPage = page.startsWith("project-");

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--background)]">
      {/* ── Sidebar ────────────────────────────────────────────────────── */}
      <aside
        className="flex flex-col shrink-0 h-full border-r"
        style={{
          width: 208,
          background: "var(--sidebar)",
          borderColor: "var(--sidebar-border)",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => onNavigate("dashboard")}
          className="flex items-center gap-2.5 px-4 h-14 shrink-0 border-b cursor-pointer hover:bg-[var(--sidebar-accent)] transition-colors text-left"
          style={{ borderColor: "var(--sidebar-border)" }}
        >
          <div
            className="flex items-center justify-center w-6 h-6 rounded-md shrink-0"
            style={{ background: "var(--sidebar-primary)" }}
          >
            <Cpu size={13} className="text-white" />
          </div>
          <span
            className="tracking-tight"
            style={{ fontSize: 14, fontWeight: 600, color: "var(--sidebar-primary-foreground)" }}
          >
            CAIP
          </span>
        </button>

        {/* Main nav */}
        <nav className="flex flex-col px-2 pt-3 gap-0.5">
          {TOP_NAV.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={page === item.id}
              onClick={() => onNavigate(item.id)}
            />
          ))}
        </nav>

        {/* Project sub-nav */}
        {activeProject && (
          <>
            <div
              className="mx-3 mt-4 mb-2 border-t"
              style={{ borderColor: "var(--sidebar-border)" }}
            />
            <div className="px-3 mb-1">
              <div
                className="flex items-center gap-1.5 px-1.5 py-1 rounded"
                style={{ cursor: "default" }}
              >
                <span
                  className="truncate"
                  style={{ fontSize: 11, fontWeight: 600, color: "#52525b", letterSpacing: "0.05em", textTransform: "uppercase" }}
                >
                  {activeProject.name}
                </span>
              </div>
            </div>
            <nav className="flex flex-col px-2 gap-0.5">
              {PROJECT_NAV.map((item) => (
                <NavButton
                  key={item.id}
                  item={item}
                  active={page === item.id}
                  onClick={() => onNavigate(item.id)}
                />
              ))}
            </nav>
          </>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* User */}
        <div
          className="px-2 py-3 border-t"
          style={{ borderColor: "var(--sidebar-border)" }}
        >
          <div
            className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-[var(--sidebar-accent)] transition-colors group"
            style={{ cursor: "default" }}
          >
            <div
              className="flex items-center justify-center w-6 h-6 rounded-full shrink-0"
              style={{
                background: "var(--sidebar-primary)",
                color: "white",
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              {userName[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="truncate"
                style={{ fontSize: 12, fontWeight: 500, color: "var(--sidebar-accent-foreground)" }}
              >
                {userName}
              </p>
              <p
                className="truncate"
                style={{ fontSize: 10, color: "var(--sidebar-foreground)" }}
              >
                {userEmail}
              </p>
            </div>
            <button
              onClick={onLogout}
              className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity cursor-pointer"
              title="Sign out"
            >
              <LogOut size={13} style={{ color: "var(--sidebar-foreground)" }} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Topbar breadcrumb */}
        <header
          className="flex items-center px-6 h-14 shrink-0 border-b gap-2"
          style={{ borderColor: "var(--border)", background: "var(--background)" }}
        >
          <span style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
            {isProjectPage && activeProject ? (
              <>
                <button
                  onClick={() => onNavigate("dashboard")}
                  className="hover:text-foreground transition-colors cursor-pointer"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  Projects
                </button>
                <ChevronRight size={12} className="inline mx-1 opacity-40" />
                <span style={{ color: "var(--foreground)", fontWeight: 500 }}>
                  {activeProject.name}
                </span>
                <ChevronRight size={12} className="inline mx-1 opacity-40" />
                <span style={{ color: "var(--muted-foreground)" }}>
                  {page === "project-inputs" ? "Inputs & Artifacts" :
                   page === "project-repositories" ? "Repositories" :
                   page === "project-knowledge" ? "Knowledge Base" :
                   page === "project-analysis" ? "Analysis" : "Architecture"}
                </span>
              </>
            ) : page === "settings" ? (
              "Settings"
            ) : (
              "Projects"
            )}
          </span>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

function NavButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-md w-full text-left transition-colors cursor-pointer relative"
      style={{
        fontSize: 13,
        fontWeight: active ? 500 : 400,
        color: active ? "var(--sidebar-accent-foreground)" : "var(--sidebar-foreground)",
        background: active ? "var(--sidebar-accent)" : "transparent",
      }}
    >
      {active && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-full"
          style={{ background: "var(--sidebar-primary)" }}
        />
      )}
      <span
        style={{
          color: active ? "var(--sidebar-accent-foreground)" : "var(--sidebar-foreground)",
          opacity: active ? 1 : 0.7,
        }}
      >
        {item.icon}
      </span>
      {item.label}
    </button>
  );
}
