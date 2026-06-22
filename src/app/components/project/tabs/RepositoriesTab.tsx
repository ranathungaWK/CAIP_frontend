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
    idle: { label: "Not connected", color: "#71717a", icon: <Clock size={11} /> },
    ready: { label: "Ready", color: "#22c55e", icon: <CheckCircle2 size={11} /> },
    analyzing: { label: "Analyzing", color: "#f59e0b", icon: <Loader2 size={11} className="animate-spin" /> },
    done: { label: "Done", color: "#6366f1", icon: <CheckCircle2 size={11} /> },
    failed: { label: "Failed", color: "#ef4444", icon: <AlertCircle size={11} /> },
  }[status];
  return (
    <span className="flex items-center gap-1" style={{ fontSize: 12, color: cfg.color, fontWeight: 500 }}>
      {cfg.icon} {cfg.label}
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
      // Clean up URL without reloading
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const readyCount = repositories.filter((r) => r.status === "ready" || r.status === "done").length;
  const canAnalyze = readyCount > 0 && projectStatus !== "analyzing";

  return (
    <div className="px-8 py-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
            Repositories
          </h2>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 3 }}>
            Connect source code repositories to include in the architecture analysis.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving || repositories.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer transition-colors"
            style={{ fontSize: 13, fontWeight: 500, background: repositories.length === 0 ? "var(--muted)" : "#6366f1", color: repositories.length === 0 ? "var(--muted-foreground)" : "white", opacity: saving ? 0.7 : 1 }}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving..." : "Save Configuration"}
          </button>
          <button
            onClick={() => { setShowWizard(true); setWizardStep(1); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer transition-colors border hover:bg-[var(--accent)]"
            style={{ fontSize: 13, fontWeight: 500, borderColor: "var(--border)", color: "var(--foreground)" }}
          >
            <Plus size={14} /> Add repository
          </button>
        </div>
      </div>

      {/* Analysis CTA */}
      {repositories.length > 0 && (
        <div
          className="flex items-center justify-between px-5 py-4 rounded-xl border mb-6"
          style={{
            borderColor: canAnalyze ? "rgba(99,102,241,0.3)" : "var(--border)",
            background: canAnalyze ? "rgba(99,102,241,0.04)" : "var(--card)",
          }}
        >
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
              Repository Analysis
            </p>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>
              {readyCount} of {repositories.length} {repositories.length === 1 ? "repository" : "repositories"} ready
            </p>
          </div>
          <button
            onClick={onRunAnalysis}
            disabled={!canAnalyze}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer transition-colors"
            style={{
              fontSize: 13,
              fontWeight: 500,
              background: canAnalyze ? "#6366f1" : "var(--muted)",
              color: canAnalyze ? "white" : "var(--muted-foreground)",
              cursor: canAnalyze ? "pointer" : "not-allowed",
            }}
          >
            <Play size={13} /> Analyze project
          </button>
        </div>
      )}

      {/* Repo list */}
      {repositories.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 rounded-xl border-2 border-dashed"
          style={{ borderColor: "var(--border)" }}
        >
          <GitBranch size={32} style={{ color: "var(--muted-foreground)", opacity: 0.4 }} className="mb-3" />
          <p style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>No repositories</p>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4, marginBottom: 20 }}>
            Add repositories to begin the architecture analysis.
          </p>
          <button
            onClick={() => { setShowWizard(true); setWizardStep(1); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer"
            style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
          >
            <Plus size={13} /> Add repository
          </button>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          {/* Table header */}
          <div
            className="grid px-5 py-2.5 border-b"
            style={{
              gridTemplateColumns: "1fr 100px 80px 120px 80px 80px",
              borderColor: "var(--border)",
              background: "var(--input-background)",
            }}
          >
            {["Repository", "Provider", "Branch", "Last analyzed", "Language", "Status"].map((h) => (
              <span key={h} style={{ fontSize: 11, fontWeight: 500, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {h}
              </span>
            ))}
          </div>

          {repositories.map((repo, i) => (
            <div
              key={repo.id}
              className="group grid items-center px-5 py-3.5 hover:bg-[var(--accent)] transition-colors"
              style={{
                gridTemplateColumns: "1fr 100px 80px 120px 80px 80px",
                borderBottom: i < repositories.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              {/* Name */}
              <div className="flex flex-col justify-center min-w-0 pr-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Github size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                  <span
                    className="truncate"
                    style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-mono)" }}
                  >
                    {repo.name}
                  </span>
                </div>
                {repo.purpose && (
                  <span className="truncate mt-1 pl-5" style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
                    {repo.purpose}
                  </span>
                )}
              </div>

              {/* Provider */}
              <span style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "capitalize" }}>
                {repo.provider}
              </span>

              {/* Branch */}
              <div className="flex items-center gap-1">
                <GitBranch size={11} style={{ color: "var(--muted-foreground)" }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                  {repo.branch}
                </span>
              </div>

              {/* Last analyzed */}
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                {repo.lastAnalyzed ? formatRelativeTime(repo.lastAnalyzed) : "Never"}
              </span>

              {/* Language */}
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: LANG_DOT_COLOR[repo.language] ?? "#94a3b8" }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{repo.language}</span>
              </div>

              {/* Status + delete */}
              <div className="flex items-center justify-between">
                <StatusChip status={repo.status} />
                {deleteConfirm === repo.id ? (
                  <button
                    onClick={() => { onDeleteRepo(repo.id); setDeleteConfirm(null); }}
                    className="px-1.5 py-0.5 rounded text-xs cursor-pointer"
                    style={{ background: "var(--destructive)", color: "var(--destructive-foreground)", fontSize: 10 }}
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    onClick={() => { setDeleteConfirm(repo.id); setTimeout(() => setDeleteConfirm(null), 3000); }}
                    className="opacity-0 group-hover:opacity-100 cursor-pointer p-1 rounded hover:bg-[var(--muted)] transition-all"
                    title="Remove"
                  >
                    <Trash2 size={12} style={{ color: "var(--muted-foreground)" }} />
                  </button>
                )}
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
