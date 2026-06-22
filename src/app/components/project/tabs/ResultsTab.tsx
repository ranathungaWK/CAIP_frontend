import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  FileCode2,
  AlertCircle,
  Database,
  Layers,
  Sparkles,
} from "lucide-react";
import { Repository, FileTreeNode, LANG_DOT_COLOR } from "../../../data/mockData";

interface ResultsTabProps {
  repositories: Repository[];
}

// ─── File tree ─────────────────────────────────────────────────────────────

function TreeNode({ node, depth = 0 }: { node: FileTreeNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 1);

  if (node.type === "file") {
    return (
      <div
        className="flex items-center gap-1.5 py-0.5 hover:bg-[var(--accent)] rounded px-1.5 cursor-default"
        style={{ paddingLeft: depth * 16 + 6 }}
      >
        <FileCode2 size={12} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>{node.name}</span>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 py-0.5 w-full hover:bg-[var(--accent)] rounded px-1.5 cursor-pointer text-left"
        style={{ paddingLeft: depth * 16 + 6 }}
      >
        {open ? <ChevronDown size={12} style={{ color: "var(--muted-foreground)" }} /> : <ChevronRight size={12} style={{ color: "var(--muted-foreground)" }} />}
        {open ? <FolderOpen size={12} style={{ color: "#f59e0b" }} /> : <Folder size={12} style={{ color: "#f59e0b" }} />}
        <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-mono)" }}>{node.name}</span>
        {node.children && !open && (
          <span style={{ fontSize: 10, color: "var(--muted-foreground)" }}>({node.children.length})</span>
        )}
      </button>
      {open && node.children && (
        <div>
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
  const style = TECH_COLORS[name] ?? { bg: "var(--muted)", text: "var(--muted-foreground)" };
  return (
    <span
      className="px-2.5 py-1 rounded-md"
      style={{ fontSize: 12, fontWeight: 500, background: style.bg, color: style.text }}
    >
      {name}
    </span>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export function ResultsTab({ repositories }: ResultsTabProps) {
  const analyzed = repositories.filter((r) => r.result);
  const [selectedId, setSelectedId] = useState<string>(analyzed[0]?.id ?? "");

  const selected = analyzed.find((r) => r.id === selectedId);

  if (analyzed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <AlertCircle size={32} style={{ color: "var(--muted-foreground)", opacity: 0.4 }} className="mb-3" />
        <p style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>No results yet</p>
        <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4 }}>
          Run an analysis first to generate results.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0">
      {/* Sidebar — repo selector */}
      <div
        className="flex flex-col border-r shrink-0"
        style={{ width: 220, borderColor: "var(--border)" }}
      >
        <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Repositories
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {analyzed.map((repo) => (
            <button
              key={repo.id}
              onClick={() => setSelectedId(repo.id)}
              className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-left cursor-pointer transition-colors mb-0.5"
              style={{
                background: selectedId === repo.id ? "var(--accent)" : "transparent",
                color: selectedId === repo.id ? "var(--foreground)" : "var(--muted-foreground)",
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: LANG_DOT_COLOR[repo.language] ?? "#94a3b8" }}
              />
              <span style={{ fontSize: 13, fontFamily: "var(--font-mono)", fontWeight: selectedId === repo.id ? 500 : 400 }}>
                {repo.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main results */}
      {selected && selected.result && (
        <div className="flex-1 overflow-y-auto px-8 py-8">
          <div className="max-w-2xl">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
                style={{ background: "var(--muted)" }}
              >
                <FileCode2 size={18} style={{ color: "var(--muted-foreground)" }} />
              </div>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", fontFamily: "var(--font-mono)", letterSpacing: "-0.01em" }}>
                  {selected.name}
                </h2>
                <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>{selected.fullName}</p>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: "Language", value: selected.result.language },
                { label: "Framework", value: selected.result.framework },
                { label: "Files", value: selected.result.fileCount.toLocaleString() },
                { label: "Directories", value: selected.result.dirCount.toLocaleString() },
                { label: "Lines of code", value: selected.result.linesOfCode.toLocaleString() },
                { label: "Branch", value: selected.branch },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="px-4 py-3 rounded-xl border"
                  style={{ borderColor: "var(--border)", background: "var(--card)" }}
                >
                  <p style={{ fontSize: 11, fontWeight: 500, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</p>
                  <p
                    style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)", marginTop: 3, fontFamily: "var(--font-mono)" }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Technologies */}
            <div className="mb-6">
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 10 }}>
                Technologies detected
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.result.technologies.map((tech) => (
                  <TechBadge key={tech} name={tech} />
                ))}
              </div>
            </div>

            {/* Summary */}
            <div
              className="rounded-xl border p-5 mb-6"
              style={{ borderColor: "rgba(99,102,241,0.25)", background: "rgba(99,102,241,0.03)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} style={{ color: "#6366f1" }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: "#6366f1" }}>AI Summary</p>
              </div>
              <p style={{ fontSize: 13, color: "var(--foreground)", lineHeight: 1.7 }}>
                {selected.result.summary}
              </p>
            </div>

            {/* File tree */}
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 10 }}>
                Repository tree
              </p>
              <div
                className="rounded-xl border overflow-hidden"
                style={{ borderColor: "var(--border)", background: "var(--card)" }}
              >
                <div
                  className="px-4 py-2.5 border-b"
                  style={{ background: "var(--input-background)", borderColor: "var(--border)" }}
                >
                  <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontFamily: "var(--font-mono)" }}>
                    {selected.name}/
                  </span>
                </div>
                <div className="p-3">
                  {selected.result.fileTree[0]?.children?.map((node, i) => (
                    <TreeNode key={i} node={node} depth={0} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
