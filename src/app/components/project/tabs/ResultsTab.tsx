import { useState, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileCode2,
  AlertCircle,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Repository, FileTreeNode, RepoResult, LANG_DOT_COLOR } from "../../../data/mockData";
import { fetchApi } from "../../../utils/api";

interface ResultsTabProps {
  projectId: string;
  repositories: Repository[];
}


// ─── File tree ─────────────────────────────────────────────────────────────

function TreeNode({ node, depth = 0 }: { node: FileTreeNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 1);

  if (node.type === "file") {
    return (
      <div
        className="flex items-center gap-2 py-1 hover:bg-[var(--accent)]/50 rounded-lg px-2 cursor-default transition-colors"
        style={{ paddingLeft: depth * 16 + 8 }}
      >
        <FileCode2 size={13} className="text-[var(--muted-foreground)] shrink-0" />
        <span className="text-[12px] font-mono text-[var(--muted-foreground)]">{node.name}</span>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 py-1 w-full hover:bg-[var(--accent)] rounded-lg px-2 cursor-pointer text-left transition-colors"
        style={{ paddingLeft: depth * 16 + 8 }}
      >
        {open ? <ChevronDown size={13} className="text-[var(--muted-foreground)]" /> : <ChevronRight size={13} className="text-[var(--muted-foreground)]" />}
        {open ? <FolderOpen size={13} className="text-amber-500 shrink-0" /> : <Folder size={13} className="text-amber-500 shrink-0" />}
        <span className="text-[12px] font-bold font-mono text-[var(--foreground)]">{node.name}</span>
        {node.children && !open && (
          <span className="text-[10px] text-[var(--muted-foreground)] font-semibold font-mono">({node.children.length})</span>
        )}
      </button>
      {open && node.children && (
        <div className="space-y-0.5">
          {node.children.map((child, i) => (
            <TreeNode key={i} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Technology badge ──────────────────────────────────────────────────────

const TECH_COLORS: Record<string, { bg: string; text: string }> = {
  Django: { bg: "#064e3b", text: "#6ee7b7" },
  PostgreSQL: { bg: "#1e3a5f", text: "#93c5fd" },
  Redis: { bg: "#450a0a", text: "#fca5a5" },
  Celery: { bg: "#2e1065", text: "#c4b5fd" },
  Docker: { bg: "#0c1a2e", text: "#7dd3fc" },
  Nginx: { bg: "#14532d", text: "#86efac" },
  pytest: { bg: "#1a1a2e", text: "#c084fc" },
  "Next.js": { bg: "#1c1c1e", text: "#d4d4d8" },
  React: { bg: "#0c1a2e", text: "#7dd3fc" },
  "Tailwind CSS": { bg: "#0c1a2e", text: "#67e8f9" },
  "TanStack Query": { bg: "#1c0533", text: "#e879f9" },
  Zod: { bg: "#1a1500", text: "#fde68a" },
  Storybook: { bg: "#2d0922", text: "#fb7185" },
  Go: { bg: "#042f2e", text: "#6ee7b7" },
  gRPC: { bg: "#1e1b4b", text: "#a5b4fc" },
  Stripe: { bg: "#090b3b", text: "#818cf8" },
  Prometheus: { bg: "#431407", text: "#fb923c" },
};

function TechBadge({ name }: { name: string }) {
  const style = TECH_COLORS[name] ?? { bg: "#71717a", text: "#e4e4e7" };
  return (
    <span
      className="px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-200 hover:scale-105 select-none"
      style={{ 
        background: style.bg + "20",
        color: style.text, 
        borderColor: style.bg + "40"
      }}
    >
      {name}
    </span>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export function ResultsTab({ projectId, repositories }: ResultsTabProps) {
  // A repository is analyzed if its status is "done" (either via mock results or real pipeline run)
  const analyzed = repositories.filter((r) => r.status === "done" || r.result);
  const [selectedId, setSelectedId] = useState<string>(analyzed[0]?.id ?? "");
  const [loadedResults, setLoadedResults] = useState<Record<string, RepoResult>>({});
  const [loadingRepoId, setLoadingRepoId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const selected = analyzed.find((r) => r.id === selectedId);

  // Fetch results dynamically if not already loaded and not mocked
  useEffect(() => {
    if (!selectedId || !selected) return;
    
    // If the repo already has a mock result, we don't need to fetch
    if (selected.result) {
      return;
    }
    
    // If we've already loaded the result for this repo, don't fetch again
    if (loadedResults[selectedId]) {
      return;
    }

    let active = true;
    setLoadingRepoId(selectedId);
    setFetchError(null);

    fetchApi(`/api/repositories/${selectedId}/results/`)
      .then((res) => {
        if (active) {
          setLoadedResults((prev) => ({
            ...prev,
            [selectedId]: res,
          }));
        }
      })
      .catch((err) => {
        console.error("Error fetching repository results:", err);
        if (active) {
          setFetchError("Failed to fetch repository results. Verify that the scanner and technology discovery runs have completed.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingRepoId(null);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedId, selected]);

  // Resolve the active result: mock or live
  const activeResult = selected ? (selected.result || loadedResults[selectedId]) : undefined;

  if (analyzed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-[var(--background)] transition-colors duration-200">
        <AlertCircle size={32} style={{ color: "var(--muted-foreground)", opacity: 0.4 }} className="mb-3" />
        <p className="text-sm font-bold text-[var(--foreground)]">No results yet</p>
        <p className="text-xs text-[var(--muted-foreground)] mt-2">
          Run an analysis first to generate results.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 bg-[var(--background)] transition-colors duration-200">
      {/* Sidebar — repo selector */}
      <div
        className="flex flex-col border-r shrink-0 bg-[var(--card)]"
        style={{ width: 230, borderColor: "var(--border)" }}
      >
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
            Repositories
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {analyzed.map((repo) => (
            <button
              key={repo.id}
              onClick={() => setSelectedId(repo.id)}
              className={`flex items-center gap-2.5 w-full px-4 py-3 rounded-xl text-left cursor-pointer transition-all duration-200 mb-1 border ${
                selectedId === repo.id
                  ? "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] shadow-sm font-bold"
                  : "border-transparent text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                style={{ background: LANG_DOT_COLOR[repo.language] ?? "#94a3b8" }}
              />
              <span className="text-xs font-mono truncate">
                {repo.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main results */}
      <div className="flex-1 overflow-y-auto px-8 py-8">
        {loadingRepoId === selectedId ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 size={24} className="animate-spin text-[#6366f1] mb-3" />
            <p className="text-xs text-[var(--muted-foreground)]">Compiling repository architecture results...</p>
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center justify-center py-32 text-center max-w-md mx-auto">
            <AlertCircle size={24} className="text-rose-500 mb-3" />
            <p className="text-xs font-bold text-[var(--foreground)]">{fetchError}</p>
          </div>
        ) : selected && activeResult ? (
          <div className="max-w-3xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="flex items-center justify-center w-12 h-12 rounded-2xl shrink-0 border"
                style={{ background: "var(--card)", borderColor: "var(--border)" }}
              >
                <FileCode2 size={20} className="text-[#6366f1]" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)] font-mono">
                  {selected.name}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">{selected.fullName}</p>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
              {[
                { label: "Language", value: activeResult.language },
                { label: "Framework", value: activeResult.framework },
                { label: "Files", value: activeResult.fileCount.toLocaleString() },
                { label: "Directories", value: activeResult.dirCount.toLocaleString() },
                { label: "Lines of code", value: activeResult.linesOfCode.toLocaleString() },
                { label: "Branch", value: selected.branch },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="px-5 py-4 rounded-2xl border bg-[var(--card)] hover:shadow-md transition-shadow duration-300"
                  style={{ borderColor: "var(--border)" }}
                >
                  <p className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">{label}</p>
                  <p
                    className="text-base font-bold text-[var(--foreground)] mt-2 font-mono"
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Technologies */}
            {activeResult.technologies && activeResult.technologies.length > 0 && (
              <div className="mb-6 bg-[var(--card)] border rounded-2xl p-5" style={{ borderColor: "var(--border)" }}>
                <p className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider mb-4">
                  Technologies detected
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeResult.technologies.map((tech) => (
                    <TechBadge key={tech} name={tech} />
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div
              className="rounded-2xl border p-6 mb-6 transition-all duration-300 hover:shadow-md"
              style={{ borderColor: "rgba(99,102,241,0.25)", background: "rgba(99,102,241,0.03)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-[#6366f1] animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-wider text-[#6366f1]">Architecture Summary</p>
              </div>
              <p className="text-sm text-[var(--foreground)] leading-relaxed font-medium">
                {activeResult.summary}
              </p>
            </div>

            {/* File tree */}
            {activeResult.fileTree && activeResult.fileTree.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[var(--foreground)] uppercase tracking-wider mb-4">
                  Repository tree
                </p>
                <div
                  className="rounded-2xl border overflow-hidden bg-[var(--card)] shadow-sm"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div
                    className="px-5 py-3 border-b bg-[var(--accent)]/30"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span className="text-xs text-[var(--muted-foreground)] font-mono font-semibold">
                      {selected.name}/
                    </span>
                  </div>
                  <div className="p-4 space-y-0.5">
                    {activeResult.fileTree[0]?.children?.map((node, i) => (
                      <TreeNode key={i} node={node} depth={0} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24">
            <p className="text-xs text-[var(--muted-foreground)]">Select a repository to view architecture details.</p>
          </div>
        )}
      </div>
    </div>
  );
}
