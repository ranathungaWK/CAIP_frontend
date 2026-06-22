import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  NodeProps,
  Handle,
  Position,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  Database,
  Layers,
  Globe,
  Cpu,
  Layout,
  Server,
  Info,
  X,
} from "lucide-react";
import { Project, ArchNode } from "../../data/mockData";

// ────────────────────────────────────────────────────────────────────────────
// Node type configuration
// ────────────────────────────────────────────────────────────────────────────

interface NodeStyle {
  bg: string;
  border: string;
  iconColor: string;
  icon: React.ReactNode;
  label: string;
}

const NODE_STYLES: Record<ArchNode["type"], NodeStyle> = {
  service: { bg: "#eff6ff", border: "#3b82f6", iconColor: "#3b82f6", icon: <Server size={14} />, label: "Service" },
  frontend: { bg: "#f0fdf4", border: "#22c55e", iconColor: "#22c55e", icon: <Layout size={14} />, label: "Frontend" },
  database: { bg: "#fdf4ff", border: "#a855f7", iconColor: "#a855f7", icon: <Database size={14} />, label: "Database" },
  queue: { bg: "#fff7ed", border: "#f97316", iconColor: "#f97316", icon: <Layers size={14} />, label: "Queue" },
  cache: { bg: "#fefce8", border: "#eab308", iconColor: "#ca8a04", icon: <Cpu size={14} />, label: "Cache" },
  external: { bg: "#f8fafc", border: "#94a3b8", iconColor: "#64748b", icon: <Globe size={14} />, label: "External" },
};

// ────────────────────────────────────────────────────────────────────────────
// Custom node component
// ────────────────────────────────────────────────────────────────────────────

function ArchNodeComponent({ data }: NodeProps) {
  const style = NODE_STYLES[data.nodeType as ArchNode["type"]] ?? NODE_STYLES.service;

  return (
    <div
      className="rounded-xl shadow-md"
      style={{
        background: style.bg,
        border: `2px solid ${style.border}`,
        minWidth: 160,
        maxWidth: 200,
        padding: "10px 14px",
        cursor: "default",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: style.border, border: "none", width: 8, height: 8 }} />
      <Handle type="target" position={Position.Left} style={{ background: style.border, border: "none", width: 8, height: 8 }} />

      <div className="flex items-start gap-2">
        <div className="flex items-center justify-center w-6 h-6 rounded-md mt-0.5 shrink-0" style={{ background: style.border + "22", color: style.iconColor }}>
          {style.icon}
        </div>
        <div className="min-w-0">
          <p style={{ fontSize: 13, fontWeight: 600, color: "#111827", lineHeight: 1.2, wordBreak: "break-word" }}>{data.label as string}</p>
          {data.technology && (
            <p style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>{data.technology as string}</p>
          )}
          <span className="inline-flex mt-1.5 px-1.5 py-0.5 rounded text-[9px]" style={{ background: style.border + "22", color: style.iconColor, fontWeight: 600 }}>
            {style.label}
          </span>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: style.border, border: "none", width: 8, height: 8 }} />
      <Handle type="source" position={Position.Right} style={{ background: style.border, border: "none", width: 8, height: 8 }} />
    </div>
  );
}

const NODE_TYPES = { archNode: ArchNodeComponent };

// ────────────────────────────────────────────────────────────────────────────
// Layout calculation (simple hierarchical)
// ────────────────────────────────────────────────────────────────────────────

const TYPE_ORDER: ArchNode["type"][] = ["frontend", "service", "queue", "database", "cache", "external"];

function buildLayout(archNodes: ArchNode[], archEdges: Project["archEdges"]): { nodes: Node[]; edges: Edge[] } {
  const grouped: Record<string, ArchNode[]> = {};
  for (const n of archNodes) {
    if (!grouped[n.type]) grouped[n.type] = [];
    grouped[n.type].push(n);
  }

  const nodes: Node[] = [];
  let y = 60;

  for (const type of TYPE_ORDER) {
    const group = grouped[type];
    if (!group || group.length === 0) continue;

    const totalWidth = group.length * 220;
    const startX = -(totalWidth / 2) + 100;

    group.forEach((n, i) => {
      nodes.push({
        id: n.id,
        type: "archNode",
        position: { x: startX + i * 220, y },
        data: { label: n.label, nodeType: n.type, technology: n.technology, repoId: n.repoId },
      });
    });

    y += 160;
  }

  const edges: Edge[] = (archEdges || []).map(e => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    type: "smoothstep",
    animated: e.type === "event",
    style: { stroke: e.type === "event" ? "#f97316" : e.type === "query" ? "#a855f7" : "#94a3b8", strokeWidth: 1.5 },
    labelStyle: { fontSize: 10, fill: "#6b7280" },
    labelBgStyle: { fill: "white", fillOpacity: 0.8 },
  }));

  return { nodes, edges };
}

// ────────────────────────────────────────────────────────────────────────────
// Legend
// ────────────────────────────────────────────────────────────────────────────

function Legend() {
  const [open, setOpen] = useState(true);

  return (
    <div className="absolute top-4 left-4 z-10 rounded-xl border border-[var(--border)] shadow-lg overflow-hidden" style={{ background: "var(--card)" }}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 w-full cursor-pointer hover:bg-[var(--accent)] transition-colors"
        style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)" }}
      >
        <Info size={12} className="text-[var(--muted-foreground)]" />
        Legend
        {!open && <span className="ml-auto text-[var(--muted-foreground)]">▸</span>}
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-1.5">
          {Object.entries(NODE_STYLES).map(([type, style]) => (
            <div key={type} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ background: style.border }} />
              <span style={{ fontSize: 11, color: "var(--muted-foreground)", textTransform: "capitalize" }}>{type}</span>
            </div>
          ))}
          <div className="border-t border-[var(--border)] pt-1.5 mt-1.5 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 border-t-2 border-gray-400" />
              <span style={{ fontSize: 10, color: "var(--muted-foreground)" }}>HTTP / gRPC</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 border-t-2 border-dashed border-orange-500" />
              <span style={{ fontSize: 10, color: "var(--muted-foreground)" }}>Event</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 border-t-2 border-purple-500" />
              <span style={{ fontSize: 10, color: "var(--muted-foreground)" }}>Query</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Summary panel
// ────────────────────────────────────────────────────────────────────────────

function SummaryPanel({ project }: { project: Project }) {
  if (!project.summary) return null;
  const items = [
    { label: "Services", value: project.summary.services, color: "#3b82f6" },
    { label: "Databases", value: project.summary.databases, color: "#a855f7" },
    { label: "Queues", value: project.summary.queues, color: "#f97316" },
    { label: "Caches", value: project.summary.caches, color: "#eab308" },
    { label: "External", value: project.summary.external, color: "#94a3b8" },
  ];
  return (
    <div className="absolute top-4 right-4 z-10 rounded-xl border border-[var(--border)] shadow-lg p-4" style={{ background: "var(--card)", minWidth: 180 }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--foreground)", marginBottom: 10 }}>Architecture Summary</p>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
              <span style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{item.label}</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Main component
// ────────────────────────────────────────────────────────────────────────────

interface ArchitectureGraphProps {
  project: Project;
  onBack: () => void;
}

export function ArchitectureGraph({ project, onBack }: ArchitectureGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    if (!project.archNodes) return { nodes: [], edges: [] };
    return buildLayout(project.archNodes, project.archEdges);
  }, [project]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0" style={{ background: "var(--card)" }}>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-[var(--accent)] cursor-pointer transition-colors">
            <ArrowLeft size={16} className="text-[var(--muted-foreground)]" />
          </button>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>{project.name} — Architecture</h2>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
              {project.archNodes?.length ?? 0} components · {project.archEdges?.length ?? 0} connections
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full" style={{ background: "#dcfce7", color: "#16a34a", fontSize: 12, fontWeight: 500 }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Analysis complete
          </span>
        </div>
      </div>

      {/* Graph canvas */}
      <div className="flex-1 relative" style={{ background: "#fafafa" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e2e8f0" />
          <Controls
            className="rounded-xl overflow-hidden border border-[var(--border)] shadow-sm"
            style={{ bottom: 16, left: 16 }}
          />
          <MiniMap
            style={{ bottom: 16, right: 16, borderRadius: 12, border: "1px solid var(--border)" }}
            nodeColor={node => NODE_STYLES[(node.data as { nodeType: ArchNode["type"] }).nodeType]?.border ?? "#94a3b8"}
            maskColor="rgba(255,255,255,0.7)"
          />
        </ReactFlow>

        <Legend />
        <SummaryPanel project={project} />
      </div>
    </div>
  );
}
