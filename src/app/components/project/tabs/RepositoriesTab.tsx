import { useState, useEffect } from "react";
import { Plus, GitBranch, CheckCircle2, Clock, AlertCircle, Loader2, Trash2, Github, Play, Save } from "lucide-react";
import { Repository, RepoStatus, LANG_DOT_COLOR, formatRelativeTime } from "../../../data/mockData";
import { AddRepositoryWizard } from "../AddRepositoryWizard";
import { fetchApi } from "../../../utils/api";
import { toast } from "sonner";

interface RepositoriesTabProps {
  projectId: string;
  repositories: Repository[];
  projectStatus: string;
  onAddRepos: (repos: Omit<Repository, "id" | "result">[]) => void;
  onDeleteRepo: (id: string) => void;
  onRunAnalysis: () => void;
}

function StatusChip({ status }: { status: RepoStatus }) {
  const cfg = {
    idle: { label: "Not connected", color: "text-zinc-500 dark:text-zinc-400", bg: "bg-zinc-500/10", border: "border-zinc-500/20", icon: <Clock size={11} /> },
    ready: { label: "Ready", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", icon: <CheckCircle2 size={11} /> },
    analyzing: { label: "Analyzing", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", icon: <Loader2 size={11} className="animate-spin" /> },
    done: { label: "Done", color: "text-indigo-500", bg: "bg-indigo-500/10", border: "border-indigo-500/20", icon: <CheckCircle2 size={11} /> },
    failed: { label: "Failed", color: "text-rose-500", bg: "bg-rose-500/10", border: "border-rose-500/20", icon: <AlertCircle size={11} /> },
  }[status] || { label: "Not connected", color: "text-zinc-500", bg: "bg-zinc-500/10", border: "border-zinc-500/20", icon: <Clock size={11} /> };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
      <span className="shrink-0">{cfg.icon}</span>
      <span>{cfg.label}</span>
    </span>
  );
}

export function RepositoriesTab({ projectId, repositories, projectStatus, onAddRepos, onDeleteRepo, onRunAnalysis }: RepositoriesTabProps) {
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetchApi(`/api/projects/${projectId}/`, {
        method: "PATCH",
        body: JSON.stringify({ repository_data: repositories }),
      });
      toast.success("Repository configuration saved");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save repository configuration");
    } finally {
      setSaving(false);
    }
  };
  const [installationId, setInstallationId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("github_installed") === "true") {
      const instId = params.get("installation_id");
      if (instId) {
        setInstallationId(instId);
      }
      setShowWizard(true);
      setWizardStep(3);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const readyCount = repositories.filter((r) => r.status === "ready" || r.status === "done").length;
  const canAnalyze = readyCount > 0 && projectStatus !== "analyzing";

  return (
    <div className="px-8 py-8 max-w-5xl mx-auto bg-[var(--background)] transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)]">
            Repositories
          </h2>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            Connect source code repositories to include in the architecture analysis.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving || repositories.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer transition-all duration-200 text-xs font-semibold"
            style={{ 
              background: repositories.length === 0 ? "var(--muted)" : "#6366f1", 
              color: repositories.length === 0 ? "var(--muted-foreground)" : "white", 
              opacity: saving ? 0.7 : 1 
            }}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving..." : "Save Configuration"}
          </button>
          <button
            onClick={() => { setShowWizard(true); setWizardStep(1); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer transition-all duration-200 border bg-[var(--card)] hover:bg-[var(--accent)] text-xs font-semibold"
            style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
          >
            <Plus size={14} /> Add repository
          </button>
        </div>
      </div>

      {/* Analysis CTA */}
      {repositories.length > 0 && (
        <div
          className="flex items-center justify-between px-6 py-5 rounded-2xl border mb-6 transition-all shadow-sm"
          style={{
            borderColor: canAnalyze ? "rgba(99,102,241,0.2)" : "var(--border)",
            background: canAnalyze ? "rgba(99,102,241,0.03)" : "var(--card)",
          }}
        >
          <div>
            <p className="text-sm font-bold text-[var(--foreground)]">
              Repository Analysis
            </p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              {readyCount} of {repositories.length} {repositories.length === 1 ? "repository" : "repositories"} ready to analyze
            </p>
          </div>
          <button
            onClick={onRunAnalysis}
            disabled={!canAnalyze}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200"
            style={{
              background: canAnalyze ? "#6366f1" : "var(--muted)",
              color: canAnalyze ? "white" : "var(--muted-foreground)",
              cursor: canAnalyze ? "pointer" : "not-allowed",
              boxShadow: canAnalyze ? "0 4px 12px rgba(99, 102, 241, 0.15)" : "none",
            }}
          >
            <Play size={13} /> Analyze project
          </button>
        </div>
      )}

      {/* Repo list */}
      {repositories.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-2xl border-2 border-dashed"
          style={{ borderColor: "var(--border)" }}
        >
          <GitBranch size={32} style={{ color: "var(--muted-foreground)", opacity: 0.4 }} className="mb-3" />
          <p className="text-sm font-bold text-[var(--foreground)]">No repositories</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-2 mb-6">
            Add repositories to begin the architecture analysis.
          </p>
          <button
            onClick={() => { setShowWizard(true); setWizardStep(1); }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6366f1] text-white text-xs font-semibold hover:bg-[#5053e3] cursor-pointer"
          >
            <Plus size={13} /> Add repository
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border overflow-hidden shadow-sm bg-[var(--card)]" style={{ borderColor: "var(--border)" }}>
          {/* Table header */}
          <div
            className="grid px-6 py-3 border-b text-[10px] font-bold uppercase tracking-wider bg-[var(--accent)]/30"
            style={{
              gridTemplateColumns: "1.5fr 100px 100px 140px 100px 110px",
              borderColor: "var(--border)",
            }}
          >
            {["Repository", "Provider", "Branch", "Last analyzed", "Language", "Status"].map((h) => (
              <span key={h} className="text-[var(--muted-foreground)]">
                {h}
              </span>
            ))}
          </div>

          {/* Table rows */}
          {repositories.map((repo, i) => (
            <div
              key={repo.id}
              className="group grid items-center px-6 py-4 hover:bg-[var(--accent)]/30 transition-colors"
              style={{
                gridTemplateColumns: "1.5fr 100px 100px 140px 100px 110px",
                borderBottom: i < repositories.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              {/* Name */}
              <div className="flex flex-col justify-center min-w-0 pr-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Github size={14} className="text-[var(--muted-foreground)] flex-shrink-0" />
                  <span
                    className="truncate text-sm font-semibold text-[var(--foreground)] font-mono hover:text-[#6366f1] transition-colors"
                  >
                    {repo.name}
                  </span>
                </div>
                {repo.purpose && (
                  <span className="truncate mt-1 pl-6 text-xs text-[var(--muted-foreground)]">
                    {repo.purpose}
                  </span>
                )}
              </div>

              {/* Provider */}
              <span className="text-xs text-[var(--muted-foreground)] font-medium capitalize">
                {repo.provider}
              </span>

              {/* Branch */}
              <div className="flex items-center gap-1">
                <GitBranch size={12} className="text-[var(--muted-foreground)] animate-pulse" />
                <span className="text-xs text-[var(--muted-foreground)] font-mono">
                  {repo.branch}
                </span>
              </div>

              {/* Last analyzed */}
              <span className="text-xs text-[var(--muted-foreground)]">
                {repo.lastAnalyzed ? formatRelativeTime(repo.lastAnalyzed) : "Never"}
              </span>

              {/* Language */}
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ background: LANG_DOT_COLOR[repo.language] ?? "#94a3b8" }} />
                <span className="text-xs font-semibold text-[var(--muted-foreground)]">{repo.language}</span>
              </div>

              {/* Status + delete */}
              <div className="flex items-center justify-between gap-2">
                <StatusChip status={repo.status} />
                <div className="w-16 flex justify-end">
                  {deleteConfirm === repo.id ? (
                    <button
                      onClick={() => { onDeleteRepo(repo.id); setDeleteConfirm(null); }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all shadow-sm"
                      style={{ background: "var(--destructive)", color: "var(--destructive-foreground)" }}
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => { setDeleteConfirm(repo.id); setTimeout(() => setDeleteConfirm(null), 3000); }}
                      className="opacity-0 group-hover:opacity-100 cursor-pointer p-1 rounded-lg hover:bg-[var(--accent)] text-zinc-400 hover:text-red-500 transition-all"
                      title="Remove"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showWizard && (
        <AddRepositoryWizard 
          projectId={projectId}
          onClose={() => setShowWizard(false)} 
          onAdd={onAddRepos} 
          initialStep={wizardStep}
          installationId={installationId}
        />
      )}
    </div>
  );
}
