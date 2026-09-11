import { useState } from "react";
import {
  ArrowLeft,
  Plus,
  GitBranch,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Play,
  RefreshCw,
  Trash2,
  ExternalLink,
  Network,
  Database,
  Layers,
  Cpu,
  Globe,
  Layout,
  Server,
  X,
  ChevronDown,
} from "lucide-react";
import { Project, Repository } from "../../data/mockData";

interface ProjectViewProps {
  project: Project;
  onBack: () => void;
  onViewArchitecture: (project: Project) => void;
}

const REPO_TYPE_ICONS: Record<Repository["type"], React.ReactNode> = {
  microservice: <Server size={14} />,
  frontend: <Layout size={14} />,
  infrastructure: <Layers size={14} />,
  monolith: <Cpu size={14} />,
};

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  typescript: "#3178C6",
  JavaScript: "#F7DF1E",
  javascript: "#F7DF1E",
  Python: "#3776AB",
  python: "#3776AB",
  Go: "#00ADD8",
  go: "#00ADD8",
  Java: "#B07219",
  java: "#B07219",
  Kotlin: "#A97BFF",
  kotlin: "#A97BFF",
  "C#": "#178600",
  csharp: "#178600",
  Rust: "#DEA584",
  rust: "#DEA584",
  PHP: "#4F5D95",
  php: "#4F5D95",
  "C++": "#F34B7D",
  cpp: "#F34B7D",
  C: "#555555",
  c: "#555555",
  
  Scala: "#C22D40",
  scala: "#C22D40",
  Ruby: "#701516",
  ruby: "#701516",
  Elixir: "#6E4A7E",
  elixir: "#6E4A7E",
  Dart: "#00B4AB",
  dart: "#00B4AB",
  "Objective-C": "#438EFF",
  objective_c: "#438EFF",
  "Objective-C++": "#438EFF",
  objective_cpp: "#438EFF",
  Swift: "#F05138",
  swift: "#F05138",
  Zig: "#EC915C",
  zig: "#EC915C",
  Haskell: "#5E5086",
  haskell: "#5E5086",
  OCaml: "#EF7A08",
  ocaml: "#EF7A08",
  "F#": "#B845FC",
  fsharp: "#B845FC",
  
  Bash: "#89E051",
  bash: "#89E051",
  PowerShell: "#012456",
  powershell: "#012456",
  Lua: "#000080",
  lua: "#000080",

  Vue: "#41B883",
  vue: "#41B883",
  Svelte: "#FF3E00",
  svelte: "#FF3E00",

  Terraform: "#7B42BC",
  terraform: "#7B42BC",
  Dockerfile: "#389DCD",
  dockerfile: "#389DCD",
  YAML: "#CB171E",
  yaml: "#CB171E",
  JSON: "#002B36",
  json: "#002B36",
  SQL: "#E38C00",
  sql: "#E38C00",
  Nginx: "#009639",
  nginx: "#009639",
  Helm: "#0F1626",
  helm: "#0F1626",
  "Node.js": "#339933",
  "node.js": "#339933",
};

function RepoStatusIcon({ status }: { status: Repository["status"] }) {
  if (status === "completed") return <CheckCircle2 size={14} className="text-green-500" />;
  if (status === "analyzing") return <Loader2 size={14} className="text-amber-500 animate-spin" />;
  if (status === "failed") return <AlertCircle size={14} className="text-red-500" />;
  return <Clock size={14} className="text-gray-400" />;
}

function AddRepoModal({ onClose, onAdd }: { onClose: () => void; onAdd: (repo: Omit<Repository, "id" | "status" | "lastAnalyzed">) => void }) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<Repository["type"]>("microservice");
  const [branch, setBranch] = useState("main");
  const [lang, setLang] = useState("TypeScript");
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  const types: Repository["type"][] = ["microservice", "frontend", "infrastructure", "monolith"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.5)" }} onClick={onClose}>
      <div className="w-full max-w-lg mx-4 p-6 rounded-2xl border border-[var(--border)] shadow-2xl" style={{ background: "var(--card)" }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: "var(--foreground)" }}>Register Repository</h3>
            <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 2 }}>Add a source code repository for analysis.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--accent)] cursor-pointer transition-colors">
            <X size={16} className="text-[var(--muted-foreground)]" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Repository URL *</label>
            <input
              value={url}
              onChange={e => { setUrl(e.target.value); if (!name) setName(e.target.value.split("/").pop() || ""); }}
              placeholder="github.com/org/repo-name"
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] outline-none"
              style={{ fontSize: 14, background: "var(--input-background)", color: "var(--foreground)" }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="repo-name"
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] outline-none"
                style={{ fontSize: 14, background: "var(--input-background)", color: "var(--foreground)" }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Branch</label>
              <input
                value={branch}
                onChange={e => setBranch(e.target.value)}
                placeholder="main"
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] outline-none"
                style={{ fontSize: 14, background: "var(--input-background)", color: "var(--foreground)" }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Type</label>
              <div className="relative">
                <button
                  onClick={() => setShowTypeMenu(!showTypeMenu)}
                  className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg border border-[var(--border)] cursor-pointer"
                  style={{ fontSize: 14, background: "var(--input-background)", color: "var(--foreground)" }}
                >
                  <span className="capitalize">{type}</span>
                  <ChevronDown size={14} className="text-[var(--muted-foreground)]" />
                </button>
                {showTypeMenu && (
                  <div className="absolute top-full left-0 mt-1 w-full rounded-lg border border-[var(--border)] shadow-lg z-10" style={{ background: "var(--card)" }}>
                    {types.map(t => (
                      <button
                        key={t}
                        onClick={() => { setType(t); setShowTypeMenu(false); }}
                        className="flex items-center gap-2 w-full px-3 py-2 hover:bg-[var(--accent)] transition-colors cursor-pointer capitalize"
                        style={{ fontSize: 13, color: "var(--foreground)" }}
                      >
                        {REPO_TYPE_ICONS[t]} {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Language</label>
              <input
                value={lang}
                onChange={e => setLang(e.target.value)}
                placeholder="Go, Python, TypeScript..."
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] outline-none"
                style={{ fontSize: 14, background: "var(--input-background)", color: "var(--foreground)" }}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-[var(--border)] cursor-pointer hover:bg-[var(--accent)] transition-colors" style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>
            Cancel
          </button>
          <button
            onClick={() => { if (url.trim()) { onAdd({ url, name: name || url.split("/").pop() || "repo", type, branch, language: lang }); onClose(); } }}
            disabled={!url.trim()}
            className="flex-1 py-2.5 rounded-lg cursor-pointer transition-colors"
            style={{ fontSize: 14, fontWeight: 500, background: "var(--primary)", color: "var(--primary-foreground)", opacity: url.trim() ? 1 : 0.5 }}
          >
            Register Repository
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProjectView({ project, onBack, onViewArchitecture }: ProjectViewProps) {
  const [repos, setRepos] = useState<Repository[]>(project.repositories || []);
  const [showAddModal, setShowAddModal] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleAddRepo = (repo: Omit<Repository, "id" | "status" | "lastAnalyzed">) => {
    setRepos(prev => [...prev, { ...repo, id: `r-${Date.now()}`, status: "pending" }]);
  };

  const handleDelete = (id: string) => {
    setRepos(prev => prev.filter(r => r.id !== id));
  };

  const handleAnalyze = () => {
    setAnalyzing(true);
    setRepos(prev => prev.map(r => r.status === "pending" ? { ...r, status: "analyzing" } : r));
    setTimeout(() => {
      setRepos(prev => prev.map(r => r.status === "analyzing" ? { ...r, status: "completed", lastAnalyzed: new Date().toISOString() } : r));
      setAnalyzing(false);
    }, 3000);
  };

  const pendingCount = repos.filter(r => r.status === "pending").length;
  const analyzingCount = repos.filter(r => r.status === "analyzing").length;
  const completedCount = repos.filter(r => r.status === "completed").length;
  const failedCount = repos.filter(r => r.status === "failed").length;

  const canViewArch = project.archNodes && project.archNodes.length > 0;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Breadcrumb / Back */}
      <button onClick={onBack} className="flex items-center gap-2 mb-6 cursor-pointer hover:opacity-70 transition-opacity" style={{ fontSize: 13, color: "var(--muted-foreground)" }}>
        <ArrowLeft size={14} /> Back to Projects
      </button>

      {/* Project header */}
      <div className="flex items-start justify-between mb-8 p-6 rounded-2xl border border-[var(--border)]" style={{ background: "var(--card)" }}>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
              <GitBranch size={18} />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>{project.name}</h1>
              <p style={{ fontSize: 13, color: "var(--muted-foreground)" }}>{project.description}</p>
            </div>
          </div>

          {/* Summary chips */}
          {project.summary && (
            <div className="flex flex-wrap gap-2 mt-4">
              {[
                { label: `${project.summary.services} Services`, icon: <Cpu size={12} />, color: "#6366f1" },
                { label: `${project.summary.databases} Databases`, icon: <Database size={12} />, color: "#0891b2" },
                { label: `${project.summary.queues} Queues`, icon: <Layers size={12} />, color: "#d97706" },
                { label: `${project.summary.caches} Caches`, icon: <RefreshCw size={12} />, color: "#16a34a" },
                { label: `${project.summary.external} External`, icon: <Globe size={12} />, color: "#9333ea" },
              ].map(({ label, icon, color }) => (
                <span key={label} className="flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: `${color}15`, color, fontSize: 12, fontWeight: 500 }}>
                  {icon} {label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 ml-4 shrink-0">
          {canViewArch && (
            <button
              onClick={() => onViewArchitecture(project)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] cursor-pointer hover:bg-[var(--accent)] transition-colors"
              style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}
            >
              <Network size={14} /> View Architecture
            </button>
          )}
          <button
            onClick={handleAnalyze}
            disabled={analyzing || (pendingCount === 0 && analyzingCount === 0)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition-colors"
            style={{ fontSize: 13, fontWeight: 500, background: "var(--primary)", color: "var(--primary-foreground)", opacity: (analyzing || (pendingCount === 0 && analyzingCount === 0)) ? 0.5 : 1 }}
          >
            {analyzing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {analyzing ? "Analyzing..." : "Run Analysis"}
          </button>
        </div>
      </div>

      {/* Analysis progress */}
      {(analyzingCount > 0 || analyzing) && (
        <div className="mb-6 p-4 rounded-xl border border-amber-200 flex items-center gap-3" style={{ background: "#fef3c7" }}>
          <Loader2 size={16} className="text-amber-600 animate-spin shrink-0" />
          <div className="flex-1">
            <p style={{ fontSize: 13, fontWeight: 500, color: "#92400e" }}>Analysis in progress</p>
            <p style={{ fontSize: 12, color: "#b45309" }}>{analyzingCount} {analyzingCount === 1 ? "repository" : "repositories"} being analyzed. This may take a few minutes.</p>
          </div>
          <div className="flex items-center gap-2" style={{ fontSize: 12, color: "#92400e" }}>
            <span className="px-2 py-0.5 rounded-full" style={{ background: "#fde68a" }}>{completedCount}/{repos.length} done</span>
          </div>
        </div>
      )}

      {/* Repos section */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>Repositories</h2>
          <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>
            {repos.length} registered · {completedCount} analyzed · {failedCount > 0 ? `${failedCount} failed` : ""}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer transition-colors border border-[var(--border)] hover:bg-[var(--accent)]"
          style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}
        >
          <Plus size={14} /> Add Repository
        </button>
      </div>

      {repos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl border-2 border-dashed border-[var(--border)]">
          <GitBranch size={36} className="text-[var(--muted-foreground)] mb-3 opacity-40" />
          <p style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>No repositories yet</p>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4, marginBottom: 16 }}>Register a repository to begin architecture analysis.</p>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer" style={{ fontSize: 13, fontWeight: 500, background: "var(--primary)", color: "var(--primary-foreground)" }}>
            <Plus size={14} /> Add Repository
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-hidden" style={{ background: "var(--card)" }}>
          {repos.map((repo, i) => (
            <div key={repo.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-[var(--accent)] transition-colors ${i < repos.length - 1 ? "border-b border-[var(--border)]" : ""}`}>
              {/* Type icon */}
              <div className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
                {REPO_TYPE_ICONS[repo.type]}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>{repo.name}</span>
                  <span className="capitalize px-1.5 py-0.5 rounded text-[10px] border border-[var(--border)]" style={{ color: "var(--muted-foreground)" }}>{repo.type}</span>
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="flex items-center gap-1 truncate" style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                    <ExternalLink size={10} /> {repo.url}
                  </span>
                  <span className="flex items-center gap-1" style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                    <GitBranch size={10} /> {repo.branch}
                  </span>
                </div>
              </div>

              {/* Language dot */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: LANG_COLORS[repo.language] || "#6b7280" }} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{repo.language}</span>
              </div>

              {/* Last analyzed */}
              {repo.lastAnalyzed && (
                <span style={{ fontSize: 11, color: "var(--muted-foreground)" }} className="shrink-0 hidden md:block">
                  {formatDate(repo.lastAnalyzed)}
                </span>
              )}

              {/* Status */}
              <div className="flex items-center gap-1.5 shrink-0">
                <RepoStatusIcon status={repo.status} />
                <span style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "capitalize" }}>{repo.status}</span>
              </div>

              {/* Actions */}
              <button onClick={() => handleDelete(repo.id)} className="p-1.5 rounded-md hover:bg-red-50 cursor-pointer transition-colors opacity-0 group-hover:opacity-100 shrink-0" style={{ color: "var(--destructive)" }}>
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAddModal && <AddRepoModal onClose={() => setShowAddModal(false)} onAdd={handleAddRepo} />}
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}
