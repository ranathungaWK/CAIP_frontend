import { useState } from "react";
import { Plus, ChevronRight, GitBranch, Clock, Loader2, Trash2, X } from "lucide-react";
import { Project, ProjectStatus, formatRelativeTime } from "../../data/mockData";

interface DashboardProps {
  projects: Project[];
  isLoading?: boolean;
  onOpenProject: (project: Project, tab: "project-inputs" | "project-repositories" | "project-analysis" | "project-results") => void;
  onCreateProject: (name: string, description: string) => Promise<void> | void;
  onDeleteProject: (id: string) => Promise<void> | void;
}

function ProjectCardStatusDot({ status }: { status: ProjectStatus }) {
  const config = {
    done: { label: "Analyzed", color: "bg-emerald-500", text: "text-emerald-500", bg: "bg-emerald-500/10" },
    analyzing: { label: "Analyzing", color: "bg-amber-500", text: "text-amber-500", bg: "bg-amber-500/10" },
    failed: { label: "Failed", color: "bg-rose-500", text: "text-rose-500", bg: "bg-rose-500/10" },
    not_started: { label: "Not started", color: "bg-zinc-400", text: "text-zinc-500 dark:text-zinc-400", bg: "bg-zinc-500/10" },
  }[status] || { label: "Not started", color: "bg-zinc-400", text: "text-zinc-500 dark:text-zinc-400", bg: "bg-zinc-500/10" };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-transparent ${config.bg} ${config.text}`}>
      <span className={`w-1 h-1 rounded-full ${config.color} ${status === "analyzing" ? "animate-pulse" : ""}`} />
      {config.label}
    </span>
  );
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm transition-all duration-300"
      style={{ background: "rgba(9, 9, 11, 0.6)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-2xl border shadow-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100"
        style={{ background: "var(--card)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-base font-bold text-[var(--foreground)]">Create project</h3>
          <button onClick={onClose} className="cursor-pointer p-1.5 rounded-lg hover:bg-[var(--accent)] transition-colors text-[var(--muted-foreground)] hover:text-foreground">
            <X size={15} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }} className="block mb-1.5">
              Project name <span style={{ color: "var(--destructive)" }}>*</span>
            </label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. E-Commerce Migration"
              className="w-full px-3 py-2.5 rounded-lg border outline-none transition-colors"
              style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)" }} className="block mb-1.5">
              Description <span style={{ fontSize: 11, opacity: 0.6, fontWeight: 400 }}>— optional</span>
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Migration of monolithic e-commerce platform to cloud-native architecture."
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border outline-none resize-none transition-colors"
              style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
            />
          </div>
        </div>

        <div className="flex gap-2.5 px-6 py-4 border-t bg-[var(--accent)]/30" style={{ borderColor: "var(--border)" }}>
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 py-2.5 rounded-lg border cursor-pointer hover:bg-[var(--card)] transition-colors text-[13px] font-semibold"
            style={{ borderColor: "var(--border)", color: "var(--foreground)", background: "var(--card)" }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || saving}
            className="flex-1 py-2.5 rounded-lg cursor-pointer transition-all flex items-center justify-center gap-2 text-[13px] font-semibold text-white shadow-sm hover:shadow-indigo-500/10"
            style={{ background: "#6366f1", opacity: name.trim() && !saving ? 1 : 0.5 }}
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
    <div className="max-w-5xl mx-auto px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            Projects
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            {projects.length} {projects.length === 1 ? "project" : "projects"} total
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all duration-200 bg-[#6366f1] text-white hover:bg-[#5053e3] shadow-md shadow-indigo-500/10 text-xs font-semibold hover:-translate-y-0.5"
        >
          <Plus size={14} /> New project
        </button>
      </div>

      {/* Project grid list */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 size={24} className="animate-spin text-[#6366f1] mb-4" />
          <p className="text-sm text-[var(--muted-foreground)]">Loading projects...</p>
        </div>
      ) : projects.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-2xl border-2 border-dashed"
          style={{ borderColor: "var(--border)" }}
        >
          <p className="text-base font-bold text-[var(--foreground)]">No projects yet</p>
          <p className="text-sm text-[var(--muted-foreground)] mt-2 mb-6">
            Create a project to start analyzing your architecture.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl cursor-pointer transition-all bg-[#6366f1] text-white hover:bg-[#5053e3] shadow-sm text-xs font-semibold"
          >
            <Plus size={14} /> New project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group relative flex flex-col justify-between p-6 rounded-2xl border bg-[var(--card)] hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer min-h-[170px]"
              style={{ borderColor: "var(--border)" }}
              onClick={() => {
                onOpenProject(project, "project-inputs");
              }}
            >
              {/* Card top banner/gradient */}
              <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <h3 className="text-base font-bold text-[var(--foreground)] group-hover:text-[#6366f1] transition-colors line-clamp-1">
                    {project.name}
                  </h3>
                  <ProjectCardStatusDot status={project.status} />
                </div>
                
                {project.description ? (
                  <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 leading-relaxed mb-6">
                    {project.description}
                  </p>
                ) : (
                  <p className="text-xs text-zinc-400 dark:text-zinc-600 italic line-clamp-2 leading-relaxed mb-6">
                    No description provided.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <span className="flex items-center gap-1.5">
                  <GitBranch size={13} className="text-zinc-400" />
                  <span className="font-semibold">{project.repositories.length} {project.repositories.length === 1 ? "repo" : "repos"}</span>
                </span>
                
                <div className="flex items-center gap-3">
                  <span className="text-[10px] opacity-75">
                    {project.lastAnalyzed ? `Analyzed ${formatRelativeTime(project.lastAnalyzed)}` : "Never analyzed"}
                  </span>

                  {/* Delete button (only show on hover, aligned as flex item to prevent overlap and layout shift) */}
                  <div 
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 min-w-[28px] flex justify-end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {deletingId === project.id ? (
                       <Loader2 size={14} className="animate-spin text-[var(--muted-foreground)]" />
                    ) : deleteConfirm === project.id ? (
                      <button
                        onClick={async (e) => { e.stopPropagation(); setDeletingId(project.id); try { await onDeleteProject(project.id); } finally { setDeletingId(null); setDeleteConfirm(null); } }}
                        className="px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all shadow-sm whitespace-nowrap"
                        style={{ background: "var(--destructive)", color: "var(--destructive-foreground)" }}
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(project.id); setTimeout(() => setDeleteConfirm(null), 3000); }}
                        className="p-1.5 rounded-lg hover:bg-[var(--accent)] cursor-pointer text-zinc-400 hover:text-red-500 transition-colors"
                        title="Delete project"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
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
