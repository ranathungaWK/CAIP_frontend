import { useState } from "react";
import { GitBranch, FolderOpen, CheckCircle2, Clock, Loader2, AlertCircle, Brain, Activity, Network } from "lucide-react";
import { Project, Repository, ProjectStatus, formatRelativeTime } from "../../data/mockData";
import { RepositoriesTab } from "./tabs/RepositoriesTab";
import { AnalysisTab } from "./tabs/AnalysisTab";
import { ResultsTab } from "./tabs/ResultsTab";
import { InputsTab } from "./tabs/InputsTab";

export type ProjectTab = "inputs" | "repositories" | "knowledge" | "analysis" | "results";

interface ProjectDashboardProps {
  project: Project;
  activeTab: ProjectTab;
  onTabChange: (tab: ProjectTab) => void;
  onUpdateProject: (updated: Project) => void;
}

function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "done") return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e", fontSize: 12, fontWeight: 500 }}><CheckCircle2 size={11} /> Analyzed</span>;
  if (status === "analyzing") return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b", fontSize: 12, fontWeight: 500 }}><Loader2 size={11} className="animate-spin" /> Analyzing</span>;
  if (status === "failed") return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", fontSize: 12, fontWeight: 500 }}><AlertCircle size={11} /> Failed</span>;
  return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: "var(--muted)", color: "var(--muted-foreground)", fontSize: 12, fontWeight: 500 }}><Clock size={11} /> Not started</span>;
}

const TABS: { id: ProjectTab; label: string; icon: React.ReactNode }[] = [
  { id: "inputs", label: "Inputs & Artifacts", icon: <FolderOpen size={14} /> },
  { id: "repositories", label: "Repositories", icon: <GitBranch size={14} /> },
  { id: "knowledge", label: "Knowledge Base", icon: <Brain size={14} /> },
  { id: "analysis", label: "Analysis Jobs", icon: <Activity size={14} /> },
  { id: "results", label: "Architecture", icon: <Network size={14} /> },
];

export function ProjectDashboard({ project, activeTab, onTabChange, onUpdateProject }: ProjectDashboardProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAddRepos = (newRepos: Omit<Repository, "id" | "result">[]) => {
    const withIds: Repository[] = newRepos.map((r, i) => ({
      ...r,
      id: `r-${Date.now()}-${i}`,
    }));
    onUpdateProject({
      ...project,
      repositories: [...project.repositories, ...withIds],
    });
  };

  const handleDeleteRepo = (id: string) => {
    onUpdateProject({
      ...project,
      repositories: project.repositories.filter((r) => r.id !== id),
    });
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    onUpdateProject({ ...project, status: "analyzing" });
    onTabChange("analysis");
  };

  const handleAnalysisComplete = () => {
    const updatedRepos = project.repositories.map((r) => ({
      ...r,
      status: "done" as const,
      lastAnalyzed: new Date().toISOString(),
    }));
    onUpdateProject({
      ...project,
      status: "done",
      repositories: updatedRepos,
      lastAnalyzed: new Date().toISOString(),
    });
    setIsAnalyzing(false);
    onTabChange("results");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Project header */}
      <div
        className="px-8 py-5 border-b shrink-0"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <div className="flex items-center justify-between mb-1">
          <h1 style={{ fontSize: 17, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
            {project.name}
          </h1>
          <ProjectStatusBadge status={project.status} />
        </div>
        {project.description && (
          <p style={{ fontSize: 13, color: "var(--muted-foreground)" }}>{project.description}</p>
        )}
        <div className="flex items-center gap-4 mt-2">
          <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            {project.repositories.length} {project.repositories.length === 1 ? "repository" : "repositories"}
          </span>
          {project.lastAnalyzed && (
            <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
              Last analyzed {formatRelativeTime(project.lastAnalyzed)}
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mt-4 -mb-5 border-b" style={{ borderColor: "var(--border)" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex items-center gap-1.5 px-4 py-2.5 cursor-pointer transition-colors relative"
              style={{
                fontSize: 13,
                fontWeight: activeTab === tab.id ? 500 : 400,
                color: activeTab === tab.id ? "var(--foreground)" : "var(--muted-foreground)",
              }}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ background: "#6366f1" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "inputs" && (
          <div className="h-full overflow-y-auto">
            <InputsTab project={project} onUpdateProject={onUpdateProject} />
          </div>
        )}
        {activeTab === "repositories" && (
          <div className="h-full overflow-y-auto">
            <RepositoriesTab
              projectId={project.id}
              repositories={project.repositories}
              projectStatus={project.status}
              onAddRepos={handleAddRepos}
              onDeleteRepo={handleDeleteRepo}
              onRunAnalysis={handleRunAnalysis}
            />
          </div>
        )}
        {activeTab === "knowledge" && (
          <div className="h-full overflow-y-auto p-8">
            <h2 style={{ fontSize: 18, fontWeight: 600, color: "var(--foreground)" }}>Unified Knowledge Base</h2>
            <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4 }}>
              View facts, entities, and relationships extracted from repositories and artifacts.
            </p>
            <div className="mt-8 p-6 border rounded-lg border-dashed text-center" style={{ borderColor: "var(--border)" }}>
              <p className="text-sm text-[var(--muted-foreground)]">Knowledge graph coming soon...</p>
            </div>
          </div>
        )}
        {activeTab === "analysis" && (
          <div className="h-full overflow-y-auto">
            <AnalysisTab onComplete={handleAnalysisComplete} autoStart={isAnalyzing || project.status === "analyzing"} />
          </div>
        )}
        {activeTab === "results" && (
          <ResultsTab repositories={project.repositories} />
        )}
      </div>
    </div>
  );
}
