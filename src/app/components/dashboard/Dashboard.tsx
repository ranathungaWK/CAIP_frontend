import { useState } from "react";
import { Plus, ChevronRight, GitBranch, CheckCircle2, Clock, AlertCircle, Loader2, Trash2, X } from "lucide-react";
import { Project, ProjectStatus, formatRelativeTime } from "../../data/mockData";

interface DashboardProps {
  projects: Project[];
  isLoading?: boolean;
  onOpenProject: (project: Project, tab: "project-inputs" | "project-repositories" | "project-analysis" | "project-results") => void;
  onCreateProject: (name: string, description: string) => Promise<void> | void;
  onDeleteProject: (id: string) => Promise<void> | void;
}

function StatusDot({ status }: { status: ProjectStatus }) {
  if (status === "done") return <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: "#22c55e" }}><CheckCircle2 size={12} /> Analyzed</span>;
  if (status === "analyzing") return <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: "#f59e0b" }}><Loader2 size={12} className="animate-spin" /> Analyzing</span>;
  if (status === "failed") return <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: "#ef4444" }}><AlertCircle size={12} /> Failed</span>;
  return <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: "var(--muted-foreground)" }}><Clock size={12} /> Not started</span>;
}

function CreateProjectModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, desc: string) => Promise<void> | void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate(name.trim(), desc.trim());
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.4)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] mx-4 rounded-xl border shadow-2xl"
        style={{ background: "var(--card)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>Create project</h3>
          <button onClick={onClose} className="cursor-pointer p-1 rounded hover:bg-[var(--accent)] transition-colors">
            <X size={15} style={{ color: "var(--muted-foreground)" }} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
              Project name <span style={{ color: "var(--destructive)" }}>*</span>
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="E-Commerce Migration"
              className="w-full px-3 py-2.5 rounded-lg border outline-none"
              style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
              Description <span style={{ fontSize: 11, color: "var(--muted-foreground)", fontWeight: 400 }}>— optional</span>
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Migration of monolithic e-commerce platform to cloud-native architecture."
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border outline-none resize-none"
              style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
            />
          </div>
        </div>

        <div className="flex gap-2.5 px-6 py-4 border-t" style={{ borderColor: "var(--border)" }}>
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2 rounded-lg border cursor-pointer hover:bg-[var(--accent)] transition-colors"
            style={{ fontSize: 13, fontWeight: 500, borderColor: "var(--border)", color: "var(--foreground)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || saving}
            className="flex-1 py-2 rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-2"
            style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white", opacity: name.trim() && !saving ? 1 : 0.5 }}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : null}
            {saving ? "Creating..." : "Create project"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dashboard({ projects, isLoading, onOpenProject, onCreateProject, onDeleteProject }: DashboardProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
            Projects
          </h1>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 3 }}>
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer transition-colors"
          style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
        >
          <Plus size={14} /> New project
        </button>
      </div>

      {/* Project list */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 size={24} className="animate-spin text-[#6366f1] mb-4" />
          <p style={{ fontSize: 14, color: "var(--muted-foreground)" }}>Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-xl border-2 border-dashed"
          style={{ borderColor: "var(--border)" }}
        >
          <p style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>No projects yet</p>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4, marginBottom: 20 }}>
            Create a project to start analyzing your architecture.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer"
            style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
          >
            <Plus size={14} /> New project
          </button>
        </div>
      ) : (
        <div
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: "var(--border)", background: "var(--card)" }}
        >
          {projects.map((project, i) => (
            <div
              key={project.id}
              className="group flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-[var(--accent)] transition-colors relative"
              style={{
                borderBottom: i < projects.length - 1 ? `1px solid var(--border)` : "none",
              }}
              onClick={() => {
                onOpenProject(project, "project-inputs");
              }}
            >
              {/* Status indicator */}
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  background:
                    project.status === "done" ? "#22c55e" :
                    project.status === "analyzing" ? "#f59e0b" :
                    project.status === "failed" ? "#ef4444" :
                    "#d4d4d8",
                }}
              />

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <p style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>
                  {project.name}
                </p>
                {project.description && (
                  <p className="truncate mt-0.5" style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                    {project.description}
                  </p>
                )}
              </div>

              {/* Metadata */}
              <div className="flex items-center gap-5 shrink-0">
                <div className="flex items-center gap-1.5" style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                  <GitBranch size={12} />
                  {project.repositories.length} {project.repositories.length === 1 ? "repo" : "repos"}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                  {project.lastAnalyzed ? `Analyzed ${formatRelativeTime(project.lastAnalyzed)}` : "Never analyzed"}
                </div>
                <StatusDot status={project.status} />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {deletingId === project.id ? (
                   <Loader2 size={13} className="animate-spin text-[var(--muted-foreground)] mx-2" />
                ) : deleteConfirm === project.id ? (
                  <button
                    onClick={async (e) => { e.stopPropagation(); setDeletingId(project.id); try { await onDeleteProject(project.id); } finally { setDeletingId(null); setDeleteConfirm(null); } }}
                    className="px-2 py-1 rounded text-xs cursor-pointer"
                    style={{ background: "var(--destructive)", color: "var(--destructive-foreground)" }}
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirm(project.id); setTimeout(() => setDeleteConfirm(null), 3000); }}
                    className="p-1.5 rounded hover:bg-[var(--muted)] cursor-pointer transition-colors"
                    title="Delete project"
                  >
                    <Trash2 size={13} style={{ color: "var(--muted-foreground)" }} />
                  </button>
                )}
                <ChevronRight size={14} style={{ color: "var(--muted-foreground)" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreate={onCreateProject}
        />
      )}
    </div>
  );
}
