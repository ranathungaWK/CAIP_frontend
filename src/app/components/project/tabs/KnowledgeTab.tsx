import { useState, useEffect, useRef, useCallback } from "react";
import {
  Loader2, AlertCircle, ArrowRight, RefreshCw,
  CheckCircle2, XCircle, Database, FileText, Lock, Unlock, Clock
} from "lucide-react";
import { toast } from "sonner";
import { fetchApi } from "../../../utils/api";

interface KnowledgeTabProps {
  projectId: string;
  onProceedToArchitecture?: () => void;
}

interface VectorDoc {
  artifact_id: string;
  file_name: string;
  artifact_type: string;
  status: "pending" | "processing" | "completed" | "failed" | "skipped";
  chunks: number;
  processing_time_ms: number | null;
  processed_at: string | null;
  error: string | null;
}

interface VectorStatus {
  overall_status: string;
  documents_total: number;
  documents_completed: number;
  documents_processing: number;
  documents_pending: number;
  documents_failed: number;
  documents_skipped: number;
  total_chunks: number;
  embedding_model: string;
  embedding_dimension: number;
  documents: VectorDoc[];
}

function DocStatusIcon({ status }: { status: VectorDoc["status"] }) {
  if (status === "completed" || status === "skipped")
    return <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />;
  if (status === "failed")
    return <XCircle size={13} className="text-rose-500 shrink-0" />;
  if (status === "processing")
    return <Loader2 size={13} className="animate-spin text-indigo-500 shrink-0" />;
  return <Clock size={13} className="text-zinc-400 shrink-0" />;
}

function DocStatusBadge({ status }: { status: VectorDoc["status"] }) {
  const map: Record<string, string> = {
    completed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    skipped:   "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    processing:"bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    failed:    "bg-rose-500/10 text-rose-500 border-rose-500/20",
    pending:   "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  };
  return (
    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${map[status] || map.pending}`}>
      {status === "skipped" ? "skipped (unchanged)" : status}
    </span>
  );
}

export function KnowledgeTab({ projectId, onProceedToArchitecture }: KnowledgeTabProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Step 1 — Knowledge Graph
  const [buildingKg, setBuildingKg] = useState(false);
  const [kgProgress, setKgProgress] = useState(0);
  const [kgProgressText, setKgProgressText] = useState("");
  const kgTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Step 2 — Vector Database
  const [buildingVdb, setBuildingVdb] = useState(false);
  const [vdbStatus, setVdbStatus] = useState<VectorStatus | null>(null);
  const vdbPollRef = useRef<NodeJS.Timeout | null>(null);

  const loadKnowledgeBase = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const res = await fetchApi(`/api/projects/${projectId}/knowledge-base/`);
      setData(res);
      // Sync vector status from knowledge-base response
      if (res?.vector_database) {
        // If a detailed status is needed, poll the dedicated endpoint
      }
    } catch (err: any) {
      console.error("Failed to load knowledge base:", err);
      setError("Failed to load project knowledge base data. Please try again.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [projectId]);

  const loadVdbStatus = useCallback(async () => {
    try {
      const res = await fetchApi(`/api/projects/${projectId}/vector-database-status/`);
      setVdbStatus(res);
      return res;
    } catch (err) {
      console.error("Failed to load vector DB status:", err);
      return null;
    }
  }, [projectId]);

  useEffect(() => {
    loadKnowledgeBase();
    loadVdbStatus();
    return () => {
      if (kgTimerRef.current) clearInterval(kgTimerRef.current);
      if (vdbPollRef.current) clearInterval(vdbPollRef.current);
    };
  }, [projectId]);

  // Poll vector status while processing
  const startVdbPolling = useCallback(() => {
    if (vdbPollRef.current) clearInterval(vdbPollRef.current);
    vdbPollRef.current = setInterval(async () => {
      const res = await loadVdbStatus();
      if (res && res.overall_status !== "processing" && res.overall_status !== "pending") {
        clearInterval(vdbPollRef.current!);
        vdbPollRef.current = null;
        setBuildingVdb(false);
        await loadKnowledgeBase(false);
        if (res.overall_status === "completed") {
          toast.success(
            `Vector database ready! ${res.total_chunks.toLocaleString()} chunks from ${res.documents_completed} documents.`
          );
        } else if (res.overall_status === "failed") {
          toast.error("Vector database build failed. Check document details below.");
        }
      }
    }, 3000);
  }, [loadVdbStatus, loadKnowledgeBase]);

  const handleBuildKnowledgeGraph = async () => {
    setBuildingKg(true);
    setKgProgress(15);
    setKgProgressText("Reading extracted repository facts...");

    kgTimerRef.current = setInterval(() => {
      setKgProgress((prev) => {
        if (prev < 40) { setKgProgressText("Ingesting code symbols & files into Neo4j..."); return prev + 10; }
        if (prev < 75) { setKgProgressText("Linking call graphs, imports & dependencies..."); return prev + 8; }
        if (prev < 90) { setKgProgressText("Verifying graph integrity and indexes..."); return prev + 3; }
        return prev;
      });
    }, 600);

    try {
      const res = await fetchApi(`/api/projects/${projectId}/build-knowledge-graph/`, { method: "POST" });
      if (kgTimerRef.current) clearInterval(kgTimerRef.current);
      setKgProgress(100);
      setKgProgressText("Knowledge Graph successfully built!");
      toast.success(
        `Knowledge Graph built! ${res.summary?.nodes_written || res.nodes_count || ""} nodes ingested.`
      );
      await loadKnowledgeBase(false);
    } catch (err: any) {
      if (kgTimerRef.current) clearInterval(kgTimerRef.current);
      toast.error(err.message || "Failed to build knowledge graph.");
    } finally {
      setTimeout(() => { setBuildingKg(false); setKgProgress(0); setKgProgressText(""); }, 1200);
    }
  };

  const handleBuildVectorDatabase = async () => {
    setBuildingVdb(true);
    try {
      await fetchApi(`/api/projects/${projectId}/build-vector-database/`, { method: "POST" });
      await loadVdbStatus();
      startVdbPolling();
      toast.info("Vector database build started. Processing documents...");
    } catch (err: any) {
      setBuildingVdb(false);
      toast.error(err.message || "Failed to start vector database build.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 bg-[var(--background)]">
        <Loader2 size={24} className="animate-spin text-indigo-600 mb-3" />
        <p className="text-xs text-[var(--muted-foreground)]">Loading Knowledge Base status...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-[var(--background)]">
        <AlertCircle size={28} className="text-rose-500 mb-2" />
        <p className="text-sm font-bold text-[var(--foreground)]">{error || "No data available"}</p>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">Please verify backend server status.</p>
      </div>
    );
  }

  const kg = data.knowledge_graph || {};
  const vdb = vdbStatus || data.vector_database || {};
  const isKgCompleted = kg.status === "completed" || (kg.nodes_count > 0 && kg.relationships_count > 0);
  const canBuildKg = kg.status === "ready_to_build" || isKgCompleted;
  const docsCount = data.documents?.length || 0;

  const isVectorDbBuilt = vdb.overall_status === "completed" || vdb.status === "completed";
  const isVdbProcessing = buildingVdb || vdb.overall_status === "processing" || vdb.overall_status === "pending";
  const canBuildVdb = isKgCompleted && docsCount > 0;

  // Progress bar for vector DB
  const vdbProgress = vdb.documents_total > 0
    ? Math.round(((vdb.documents_completed || 0) + (vdb.documents_skipped || 0)) / vdb.documents_total * 100)
    : 0;

  const vdbDocs: VectorDoc[] = vdbStatus?.documents || [];

  return (
    <div className="px-8 py-8 max-w-4xl mx-auto space-y-6 bg-[var(--background)] transition-colors duration-200">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)]">
          Knowledge Base Preparation
        </h2>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
          Complete the two preparation steps below before viewing architecture solutions.
        </p>
      </div>

      <div className="space-y-4">

        {/* ─── Step 1: Knowledge Graph ─── */}
        <div className="p-5 rounded-xl border bg-[var(--card)] shadow-xs transition-all" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                isKgCompleted
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  : buildingKg
                  ? "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)]"
              }`}>
                {isKgCompleted ? <CheckCircle2 size={16} /> : buildingKg ? <Loader2 size={15} className="animate-spin" /> : "1"}
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-[var(--foreground)]">Step 1: Build Knowledge Graph</h3>
                  {isKgCompleted ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Completed</span>
                  ) : buildingKg ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 animate-pulse">Building...</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">Pending</span>
                  )}
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Populate the graph database with repository symbols, call paths, and dependencies.
                </p>
                {isKgCompleted && !buildingKg && (
                  <div className="flex items-center gap-3 mt-2.5 text-xs text-[var(--muted-foreground)]">
                    <span><strong>{kg.nodes_count?.toLocaleString() || 0}</strong> Nodes</span>
                    <span>•</span>
                    <span><strong>{kg.relationships_count?.toLocaleString() || 0}</strong> Relationships</span>
                    <span>•</span>
                    <span>Score: <strong>{kg.champion_score?.toLocaleString() || 0} pts</strong></span>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 self-end sm:self-center">
              <button
                onClick={handleBuildKnowledgeGraph}
                disabled={buildingKg || !canBuildKg}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isKgCompleted
                    ? "border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[var(--foreground)]"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {buildingKg ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Ingesting...
                  </>
                ) : isKgCompleted ? (
                  <>
                    <RefreshCw size={12} /> Rebuild
                  </>
                ) : (
                  <>
                    <Database size={12} /> Build
                  </>
                )}
              </button>
            </div>
          </div>

          {buildingKg && (
            <div className="mt-4 pt-3.5 border-t border-[var(--border)] space-y-1.5 animate-in fade-in duration-200">
              <div className="flex justify-between text-[11px] text-[var(--muted-foreground)]">
                <span>{kgProgressText}</span>
                <span className="font-semibold">{kgProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full transition-all duration-300" style={{ width: `${kgProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* ─── Step 2: Vector Database ─── */}
        <div className="p-5 rounded-xl border bg-[var(--card)] shadow-xs" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                isVectorDbBuilt
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  : isVdbProcessing
                  ? "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)]"
              }`}>
                {isVectorDbBuilt ? <CheckCircle2 size={16} />
                  : isVdbProcessing ? <Loader2 size={15} className="animate-spin" />
                  : "2"}
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-bold text-[var(--foreground)]">Step 2: Vectorize Uploaded Files</h3>
                  {isVectorDbBuilt ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Completed</span>
                  ) : isVdbProcessing ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 animate-pulse">Processing...</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
                      {isKgCompleted ? "Ready" : "Locked"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Generate semantic embeddings from uploaded documents, IaC, and configuration files.
                </p>

                {/* Summary stats */}
                {isVectorDbBuilt && (
                  <div className="flex items-center gap-3 mt-2.5 text-xs text-[var(--muted-foreground)]">
                    <span><strong>{vdb.total_chunks?.toLocaleString() || 0}</strong> chunks</span>
                    <span>•</span>
                    <span><strong>{vdb.documents_completed || 0}</strong> documents</span>
                    {vdb.embedding_model && <><span>•</span><span className="font-mono text-[10px]">{vdb.embedding_model}</span></>}
                  </div>
                )}
                {!isVectorDbBuilt && !isVdbProcessing && (
                  <div className="flex items-center gap-2 mt-2 text-xs text-[var(--muted-foreground)]">
                    <span><strong>{docsCount}</strong> documents ready to vectorize</span>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 self-end sm:self-center">
              <button
                onClick={handleBuildVectorDatabase}
                disabled={!canBuildVdb || isVdbProcessing}
                title={!isKgCompleted ? "Complete Step 1 first" : docsCount === 0 ? "Upload files in the project first" : ""}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isVectorDbBuilt
                    ? "border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[var(--foreground)] cursor-pointer"
                    : canBuildVdb && !isVdbProcessing
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)] opacity-60 cursor-not-allowed"
                }`}
              >
                {isVdbProcessing ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Processing...
                  </>
                ) : isVectorDbBuilt ? (
                  <>
                    <RefreshCw size={12} /> Rebuild
                  </>
                ) : (
                  <>
                    <FileText size={12} /> Build
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Progress bar while vectorizing */}
          {isVdbProcessing && vdbStatus && vdbStatus.documents_total > 0 && (
            <div className="mt-4 pt-3.5 border-t border-[var(--border)] space-y-1.5 animate-in fade-in duration-200">
              <div className="flex justify-between text-[11px] text-[var(--muted-foreground)]">
                <span>
                  {vdbStatus.documents_completed + vdbStatus.documents_skipped} / {vdbStatus.documents_total} documents processed
                  {vdbStatus.documents_processing > 0 && ` · ${vdbStatus.documents_processing} active`}
                </span>
                <span className="font-semibold">{vdbProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${vdbProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Per-document status rows */}
          {vdbDocs.length > 0 && (
            <div className="mt-4 pt-3.5 border-t border-[var(--border)] space-y-1.5 animate-in fade-in duration-200">
              <p className="text-[11px] font-semibold text-[var(--muted-foreground)] mb-2">Document Status</p>
              <div className="space-y-1">
                {vdbDocs.map((doc) => (
                  <div
                    key={doc.artifact_id}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-[var(--muted)]/40"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <DocStatusIcon status={doc.status} />
                      <span className="text-[11px] text-[var(--foreground)] truncate">{doc.file_name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {doc.chunks > 0 && (
                        <span className="text-[10px] text-[var(--muted-foreground)]">{doc.chunks} chunks</span>
                      )}
                      <DocStatusBadge status={doc.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Footer */}
      {onProceedToArchitecture && (
        <div className="pt-2 flex flex-col sm:flex-row items-end sm:items-center justify-between gap-3 border-t border-[var(--border)] mt-4">
          <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
            {isKgCompleted && isVectorDbBuilt ? (
              <Unlock size={13} className="text-emerald-500 shrink-0" />
            ) : (
              <Lock size={12} className="text-amber-500 shrink-0" />
            )}
            <span className={isKgCompleted && isVectorDbBuilt ? "text-emerald-500 font-medium" : ""}>
              {!isKgCompleted
                ? "Complete Step 1 (Knowledge Graph) and Step 2 (Vector Database) to unlock Architecture."
                : !isVectorDbBuilt
                ? "Locked: Step 2 (Vector Database) must be completed before proceeding to Architecture."
                : "All preparation steps completed."}
            </span>
          </div>

          <button
            onClick={() => {
              if (!isKgCompleted || !isVectorDbBuilt) {
                toast.info("Step 2 (Vector Database) must be completed before proceeding to Architecture.");
                return;
              }
              onProceedToArchitecture();
            }}
            disabled={!isKgCompleted || !isVectorDbBuilt}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all select-none ${
              isKgCompleted && isVectorDbBuilt
                ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-sm"
                : "bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)] opacity-60 cursor-not-allowed"
            }`}
          >
            {(!isKgCompleted || !isVectorDbBuilt) && <Lock size={12} className="text-amber-500" />}
            Proceed to Architecture <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
