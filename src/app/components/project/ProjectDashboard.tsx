import { useState } from "react";
import { GitBranch, FolderOpen, CheckCircle2, Clock, Loader2, AlertCircle, Brain, Activity, Network } from "lucide-react";
import { Project, Repository, ProjectStatus, formatRelativeTime } from "../../data/mockData";
import { RepositoriesTab } from "./tabs/RepositoriesTab";
import { AnalysisTab } from "./tabs/AnalysisTab";
import { ResultsTab } from "./tabs/ResultsTab";
import { InputsTab } from "./tabs/InputsTab";
import { KnowledgeTab } from "./tabs/KnowledgeTab";

export type ProjectTab = "inputs" | "repositories" | "analysis" | "knowledge" | "results";

interface ProjectDashboardProps {
  project: Project;
  activeTab: ProjectTab;
  onTabChange: (tab: ProjectTab) => void;
  onUpdateProject: (updated: Project) => void;
}


function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "done") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-sm shadow-emerald-500/5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Analyzed
      </span>
    );
  }
  if (status === "analyzing") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-sm shadow-amber-500/5">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        Analyzing
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-sm shadow-rose-500/5">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" style={{ animationDuration: '2s' }} />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 border-zinc-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
      Not started
    </span>
  );
}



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
    onTabChange("knowledge");
  };

  return (
    <div className="flex flex-col h-full bg-[var(--background)] transition-colors duration-200">
      {/* Project Header Banner */}
      <div
        className="w-full shrink-0 border-b bg-[var(--card)]/50 dark:bg-zinc-950/40 backdrop-blur-sm transition-colors duration-200"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="mx-auto max-w-6xl px-6 sm:px-8 py-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left: Project identity */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mt-0.5">
                <FolderOpen size={18} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">
                    {project.name}
                  </h1>
                  <ProjectStatusBadge status={project.status} />
                </div>
                {project.description && (
                  <p className="text-xs sm:text-sm text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
                    {project.description}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Metadata capsule badges */}
            <div className="flex items-center gap-2.5 self-start md:self-center shrink-0 flex-wrap">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] shadow-xs">
                <GitBranch size={13} className="text-indigo-500" />
                <span className="text-[var(--foreground)] font-semibold">{project.repositories.length}</span>
                <span>{project.repositories.length === 1 ? "repository" : "repositories"}</span>
              </div>
              {project.lastAnalyzed && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] shadow-xs">
                  <Clock size={13} className="text-emerald-500" />
                  <span>Analyzed {formatRelativeTime(project.lastAnalyzed)}</span>
                </div>
              )}
            </div>
          </div>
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
        {activeTab === "analysis" && (
          <div className="h-full overflow-y-auto">
            <AnalysisTab projectId={project.id} onComplete={handleAnalysisComplete} autoStart={isAnalyzing || project.status === "analyzing"} />
          </div>
        )}
        {activeTab === "knowledge" && (
          <div className="h-full overflow-y-auto">
            <KnowledgeTab 
              projectId={project.id} 
              onProceedToArchitecture={() => onTabChange("results")} 
            />
          </div>
        )}
        {activeTab === "results" && (
          project.status === "done" ? (
            <ResultsTab projectId={project.id} repositories={project.repositories} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[var(--background)]">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-amber-500/10 text-amber-500 border border-amber-500/20 mb-4">
                <Brain size={22} />
              </div>
              <h3 className="text-base font-bold text-[var(--foreground)]">Knowledge Base Not Ready</h3>
              <p className="text-xs text-[var(--muted-foreground)] max-w-md mt-1 mb-5 leading-relaxed">
                You must complete code analysis and build the Knowledge Graph in the Knowledge Base tab before generating cloud architecture solutions.
              </p>
              <button
                onClick={() => onTabChange("knowledge")}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-sm"
              >
                Go to Knowledge Base &rarr;
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
