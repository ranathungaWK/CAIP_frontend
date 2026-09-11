import { useEffect, useRef, useState } from "react";
import { 
  CheckCircle2, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  RotateCcw, 
  Trophy, 
  Eye, 
  X, 
  Layers, 
  Boxes, 
  Code2, 
  Share2, 
  FolderTree,
  BarChart2, 
  Activity
} from "lucide-react";
import { fetchApi } from "../../../utils/api";
import { toast } from "sonner";

interface Stage {
  id: string;
  label: string;
  description: string;
  durationMs: number;
  logs: string[];
}

const STAGES: Stage[] = [
  {
    id: "discovery",
    label: "Repository Discovery",
    description: "Cloning repositories and mapping the file system tree.",
    durationMs: 2400,
    logs: [
      "Fetching repository metadata via GitHub App...",
      "Cloning repositories...",
      "File tree extraction complete.",
    ],
  },
  {
    id: "folder_structure",
    label: "Folder Structure Mapping",
    description: "Analyzing directory hierarchies and building interactive file tree maps.",
    durationMs: 2000,
    logs: [
      "Walking workspace paths...",
      "Mapping hierarchical directory structures...",
      "Folder structure identified and saved.",
    ],
  },
  {
    id: "classification",
    label: "Repository Classification",
    description: "Categorizing files into source code, configs, manifests, and documentation.",
    durationMs: 2000,
    logs: [
      "Scanning directories and files...",
      "Enriching workspace node tags in the knowledge graph...",
      "Classification complete.",
    ],
  },
  {
    id: "technology",
    label: "Technology Discovery",
    description: "Parsing package manifests and infrastructure files for frameworks, databases, and tools.",
    durationMs: 3000,
    logs: [
      "Parsing package.json, requirements.txt, go.mod...",
      "Identifying Docker, Kubernetes, and Terraform configs...",
      "Technology discovery complete.",
    ],
  },
  {
    id: "code_knowledge",
    label: "Code Knowledge Extraction",
    description: "Extracting semantic classes, methods, parameters, and types via Language Server Protocol (LSP).",
    durationMs: 4000,
    logs: [
      "Starting workspace LSP server sessions...",
      "Analyzing source code structures and file scopes...",
      "Extracting semantic symbols and mapping ranges...",
      "LSP symbol extraction complete.",
    ],
  },
  {
    id: "semantic_relationships",
    label: "Semantic Relationship Extraction",
    description: "Extracting call graphs, import dependencies, endpoint routing, and database model persistence maps.",
    durationMs: 3500,
    logs: [
      "Analyzing semantic dependencies...",
      "Resolving call graph symbols and imports...",
      "Extracting endpoint mappings and storage persistence layers...",
      "Semantic relationship extraction complete.",
    ],
  },
  {
    id: "results",
    label: "Building Results",
    description: "Compiling summaries, technology graphs, and final architecture outputs.",
    durationMs: 2200,
    logs: [
      "Compiling per-repository summaries...",
      "Building unified architecture graphs...",
      "Analysis complete — results ready.",
    ],
  },
];

interface AnalysisTabProps {
  projectId: string;
  onComplete: () => void;
  autoStart?: boolean;
}

export function AnalysisTab({ projectId, onComplete, autoStart = false }: AnalysisTabProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [stagesDone, setStagesDone] = useState<Set<number>>(new Set());
  const [logLines, setLogLines] = useState<{ stageId: string; text: string }[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [started, setStarted] = useState(autoStart);
  const logRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [finalizing, setFinalizing] = useState(false);
  const [showFinalizeModal, setShowFinalizeModal] = useState(false);
  const [finalizedData, setFinalizedData] = useState<any>(null);

  // Inspector Modal State
  const [inspectingJob, setInspectingJob] = useState<any | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"overview" | "technologies" | "code" | "relationships" | "classification">("overview");

  // Helper to calculate total information score for a job
  const getJobScore = (job: any) => {
    if (!job) return 0;
    const meta = job.metadata || {};
    const dirs = meta.directories || 0;
    const files = meta.files || 0;
    const rels = meta.relationships || 0;
    const techs = meta.technology_discovery?.technologies_found || 0;
    const symbols = meta.code_knowledge?.total_symbols || 0;
    const behavioral = meta.semantic_relationships?.total_relationships || 0;
    return dirs + files + rels + techs + symbols + behavioral;
  };

  // Compute champion analysis job (highest score among completed runs)
  const completedJobs = allJobs.filter((j) => j.status === "Completed");
  const championJob = completedJobs.reduce((best, current) => {
    if (!best) return current;
    return getJobScore(current) > getJobScore(best) ? current : best;
  }, null as any);

  // Auto-scroll logs
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [logLines]);

  // Load initial jobs list
  const loadJobs = async () => {
    try {
      const jobs = await fetchApi(`/api/projects/${projectId}/analysis-jobs/`);
      if (jobs) {
        setAllJobs(jobs);
      }
    } catch (err) {
      console.error("Failed to load initial jobs:", err);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [projectId]);

  const handleStartAnalysis = async () => {
    setStarted(true);
    setFailed(false);
    setErrorMessage(null);
    setDone(false);
    setStageIndex(0);
    setStagesDone(new Set());
    setStageProgress(0);
    setLogLines([{ stageId: "discovery", text: "Initializing repository scanner on backend..." }]);

    try {
      await fetchApi(`/api/projects/${projectId}/analyze/`, { method: "POST" });
      const jobs = await fetchApi(`/api/projects/${projectId}/analysis-jobs/`);
      if (jobs) setAllJobs(jobs);
    } catch (err: any) {
      console.error(err);
      setFailed(true);
      setErrorMessage(err.message || "Failed to trigger analysis on the backend.");
      setLogLines((prev) => [...prev, { stageId: "discovery", text: `Error triggering scan: ${err.message || "Connection refused"}` }]);
    }
  };

  const handleRerun = () => {
    handleStartAnalysis();
  };

  const handleFinalizeAndComplete = async () => {
    setFinalizing(true);
    try {
      const res = await fetchApi(`/api/projects/${projectId}/select-best-analysis/`, { method: "POST" });
      toast.success(`Analysis finalized with score ${res.best_job_score?.toLocaleString() || ""}! Moving to Knowledge Base...`);
      await loadJobs();
      if (onComplete) {
        onComplete();
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to finalize analysis.");
    } finally {
      setFinalizing(false);
    }
  };

  // Start immediately if autoStart is true
  useEffect(() => {
    if (autoStart && !started) {
      handleStartAnalysis();
    }
  }, [autoStart]);

  // Polling logic
  useEffect(() => {
    if (!started || failed || done) {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }

    const checkStatus = async () => {
      try {
        const jobs = await fetchApi(`/api/projects/${projectId}/analysis-jobs/`);
        if (!jobs || jobs.length === 0) return;
        setAllJobs(jobs);

        // Take the latest scan job
        const latestJob = jobs[0];
        const currentStep = latestJob.metadata?.current_step || "discovery";
        const meta = latestJob.metadata || {};
        
        if (latestJob.status === "Pending") {
          setStageIndex(0);
          setStageProgress(15);
          setLogLines((prev) => {
            if (prev.some(l => l.text.includes("Cloning repository"))) return prev;
            return [...prev, { stageId: "discovery", text: `Cloning repository: ${latestJob.repository}...` }];
          });
        } else if (latestJob.status === "Running") {
          if (currentStep === "discovery") {
            setStageIndex(0);
            setStageProgress(40);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Cloning repository"))) return prev;
              return [...prev, { stageId: "discovery", text: `Cloning repository: ${latestJob.repository}...` }];
            });
          } else if (currentStep === "folder_structure") {
            setStageIndex(1);
            setStagesDone(new Set([0]));
            setStageProgress(45);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Mapping hierarchical directory"))) return prev;
              return [
                ...prev,
                { stageId: "folder_structure", text: "Cloning complete." },
                { stageId: "folder_structure", text: "Walking workspace paths..." },
                { stageId: "folder_structure", text: "Mapping hierarchical directory structures..." }
              ];
            });
          } else if (currentStep === "classification") {
            setStageIndex(2);
            setStagesDone(new Set([0, 1]));
            setStageProgress(55);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Scanning files"))) return prev;
              return [
                ...prev,
                { stageId: "classification", text: "Folder structure mapped and saved." },
                { stageId: "classification", text: "Scanning files and directories in workspace..." }
              ];
            });
          } else if (currentStep === "technology") {
            setStageIndex(3);
            setStagesDone(new Set([0, 1, 2]));
            setStageProgress(65);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Parsing package manifests"))) return prev;
              return [
                ...prev,
                { stageId: "technology", text: "Repository files classified." },
                { stageId: "technology", text: "Parsing package manifests and infrastructure files..." }
              ];
            });
          } else if (currentStep === "code_knowledge") {
            setStageIndex(4);
            setStagesDone(new Set([0, 1, 2, 3]));
            setStageProgress(80);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Analyzing source code"))) return prev;
              return [
                ...prev,
                { stageId: "code_knowledge", text: "Technology discovery complete." },
                { stageId: "code_knowledge", text: "Analyzing source code structures and extracting symbols via LSP..." }
              ];
            });
          } else if (currentStep === "semantic_relationships") {
            setStageIndex(5);
            setStagesDone(new Set([0, 1, 2, 3, 4]));
            setStageProgress(90);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Resolving call graph"))) return prev;
              return [
                ...prev,
                { stageId: "semantic_relationships", text: "Code knowledge extraction complete." },
                { stageId: "semantic_relationships", text: "Resolving call graph symbols, import scopes, routes, and data persistence..." }
              ];
            });
          } else if (currentStep === "results") {
            setStageIndex(6);
            setStagesDone(new Set([0, 1, 2, 3, 4, 5]));
            setStageProgress(98);
            setLogLines((prev) => {
              if (prev.some(l => l.text.includes("Compiling summary"))) return prev;
              return [
                ...prev,
                { stageId: "results", text: "Semantic relationship extraction complete." },
                { stageId: "results", text: "Compiling architecture summary and mapping graph..." }
              ];
            });
          }
        } else if (latestJob.status === "Completed") {
          setStageIndex(7);
          setStagesDone(new Set([0, 1, 2, 3, 4, 5, 6]));
          setStageProgress(100);
          
          setLogLines((prev) => {
            if (prev.some(l => l.text.includes("Scan complete"))) return prev;
            const techStats = meta.technology_discovery || {};
            const codeStats = meta.code_knowledge || {};
            const relStats = meta.semantic_relationships || {};
            return [
              ...prev,
              { stageId: "results", text: "Walking directories completed." },
              { stageId: "results", text: `Created ${meta.directories || 0} DIRECTORY nodes.` },
              { stageId: "results", text: `Created ${meta.files || 0} FILE nodes.` },
              { stageId: "results", text: `Created ${meta.relationships || 0} CONTAINS relationships.` },
              { stageId: "results", text: `Discovered ${techStats.technologies_found || 0} technologies.` },
              { stageId: "results", text: `Extracted ${codeStats.total_symbols || 0} semantic symbols.` },
              { stageId: "results", text: `Extracted ${relStats.total_relationships || 0} behavioral relationships.` },
              { stageId: "results", text: "Scan complete — all evidence successfully saved." }
            ];
          });
          setDone(true);
        } else if (latestJob.status === "Failed") {
          setFailed(true);
          setErrorMessage(latestJob.error_message || "Analysis failed on backend.");
          setLogLines((prev) => [
            ...prev,
            { stageId: "results", text: `Job execution failed: ${latestJob.error_message}` }
          ]);
        }
      } catch (err: any) {
        console.error("Polling error:", err);
      }
    };

    // Initial check
    checkStatus();

    // Set interval
    pollingRef.current = setInterval(checkStatus, 1500);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [started, failed, done, projectId]);

  return (
    <div className="px-8 py-8 max-w-4xl mx-auto space-y-6">
      {/* ─────────────────────────────────────────────────────────────────────────────
          1. CHAMPION ANALYSIS BANNER (Clean, theme-compliant card)
      ───────────────────────────────────────────────────────────────────────────── */}
      {championJob && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <Trophy size={11} className="shrink-0" />
                  Champion Analysis
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  Score: <span className="font-semibold text-[var(--foreground)]">{getJobScore(championJob).toLocaleString()} pts</span>
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  • {championJob.completed_at ? new Date(championJob.completed_at).toLocaleDateString() : ""}
                </span>
              </div>

              <h3 className="text-sm font-bold text-[var(--foreground)] tracking-tight">
                {championJob.repository ? championJob.repository.replace("https://github.com/", "").replace(".git", "") : "Primary Repository"}
              </h3>
              
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5 max-w-xl">
                Highest-scoring analysis run selected for this project with complete AST symbols, technologies, and semantic relationships.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setInspectingJob(championJob);
                  setInspectorTab("overview");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <Eye size={13} />
                Inspect Champion Analysis
              </button>
            </div>
          </div>

          {/* Clean Metric Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3.5 border-t border-[var(--border)] text-xs">
            <div className="p-2.5 rounded-lg bg-[var(--muted)]/30 border border-[var(--border)] flex items-center gap-2.5">
              <FolderTree size={14} className="text-[var(--muted-foreground)] shrink-0" />
              <div className="truncate">
                <span className="text-[10px] text-[var(--muted-foreground)] block uppercase font-medium">Tree</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {championJob.metadata?.directories || 0} Dirs • {championJob.metadata?.files || 0} Files
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--muted)]/30 border border-[var(--border)] flex items-center gap-2.5">
              <Boxes size={14} className="text-[var(--muted-foreground)] shrink-0" />
              <div className="truncate">
                <span className="text-[10px] text-[var(--muted-foreground)] block uppercase font-medium">Technologies</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {championJob.metadata?.technology_discovery?.technologies_found || 0} Discovered
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--muted)]/30 border border-[var(--border)] flex items-center gap-2.5">
              <Code2 size={14} className="text-[var(--muted-foreground)] shrink-0" />
              <div className="truncate">
                <span className="text-[10px] text-[var(--muted-foreground)] block uppercase font-medium">Code Symbols</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {championJob.metadata?.code_knowledge?.total_symbols || 0} Symbols
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--muted)]/30 border border-[var(--border)] flex items-center gap-2.5">
              <Share2 size={14} className="text-[var(--muted-foreground)] shrink-0" />
              <div className="truncate">
                <span className="text-[10px] text-[var(--muted-foreground)] block uppercase font-medium">Relationships</span>
                <span className="font-semibold text-[var(--foreground)]">
                  {championJob.metadata?.semantic_relationships?.total_relationships || 0} Extracted
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          2. ACTIVE / TRIGGER ANALYSIS SECTION
      ───────────────────────────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-[var(--foreground)] tracking-tight">
              {!started ? (championJob ? "Analysis Engine" : "Analysis Ready") : done ? "Analysis Complete" : failed ? "Analysis Failed" : "Analyzing Repositories…"}
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {failed
                ? `An error occurred: ${errorMessage}`
                : !started
                ? championJob
                  ? "A champion analysis is active. You can run a new scan round at any time."
                  : "Click the button below to begin analyzing your connected repositories."
                : done
                ? "Repository scan pipeline complete. View metrics below or proceed to Architecture view."
                : "CAIP multi-step analysis worker is parsing code structures, technologies, and relationships."}
            </p>
          </div>

          {!started && (
            <button
              onClick={handleStartAnalysis}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors bg-[#6366f1] hover:bg-[#4f46e5] text-white shrink-0"
            >
              <ArrowRight size={13} /> {championJob ? "Run New Scan Round" : "Start Analysis"}
            </button>
          )}
        </div>

        {/* Stage progress list */}
        <div className="space-y-2.5 mb-5">
          {STAGES.map((stage, idx) => {
            const isActive = started && stageIndex === idx && !done && !failed;
            const isDone = started && (stagesDone.has(idx) || done) && !failed;
            const isPending = (!started || idx > stageIndex) && !done && !failed;

            return (
              <div
                key={stage.id}
                className="rounded-lg border p-3.5 transition-colors"
                style={{
                  borderColor: failed && stageIndex === idx ? "rgba(239,68,68,0.3)" : isActive ? "rgba(99,102,241,0.3)" : isDone ? "rgba(34,197,94,0.25)" : "var(--border)",
                  background: failed && stageIndex === idx ? "rgba(239,68,68,0.03)" : isActive ? "rgba(99,102,241,0.02)" : "var(--card)",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center w-5 h-5 rounded-full shrink-0"
                    style={{
                      background: failed && stageIndex === idx ? "rgba(239,68,68,0.1)" : isDone ? "rgba(34,197,94,0.1)" : isActive ? "rgba(99,102,241,0.1)" : "var(--muted)",
                    }}
                  >
                    {failed && stageIndex === idx ? (
                      <AlertCircle size={12} className="text-rose-500" />
                    ) : isDone ? (
                      <CheckCircle2 size={12} className="text-emerald-500" />
                    ) : isActive ? (
                      <Loader2 size={12} className="text-[#6366f1] animate-spin" />
                    ) : (
                      <span className="text-[10px] font-semibold text-[var(--muted-foreground)]">{idx + 1}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[var(--foreground)]">
                      {stage.label}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">
                      {stage.description}
                    </p>
                  </div>

                  {isDone && !isActive && (
                    <span className="text-[11px] font-semibold text-emerald-500">Complete</span>
                  )}
                  {failed && stageIndex === idx && (
                    <span className="text-[11px] font-semibold text-rose-500">Failed</span>
                  )}
                </div>

                {isActive && (
                  <div className="mt-2.5">
                    <div className="h-1 rounded-full overflow-hidden bg-[var(--muted)]">
                      <div
                        className="h-full rounded-full transition-all duration-100 bg-[#6366f1]"
                        style={{ width: `${stageProgress}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1.5">
                      {Math.round(stageProgress)}%
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live log terminal */}
        {logLines.length > 0 && (
          <div className="rounded-lg border border-[var(--border)] overflow-hidden mb-5">
            <div className="px-3.5 py-1.5 border-b border-[var(--border)] flex items-center justify-between bg-[var(--muted)]/40">
              <span className="text-[11px] font-medium text-[var(--muted-foreground)]">Pipeline Terminal Log</span>
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">LIVE</span>
            </div>
            <div
              ref={logRef}
              className="overflow-y-auto px-3.5 py-2.5 space-y-1 font-mono bg-[var(--card)]"
              style={{ maxHeight: 160 }}
            >
              {logLines.map((line, i) => (
                <p key={i} className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                  <span className="text-[var(--foreground)] opacity-40 mr-2">$</span>
                  {line.text}
                </p>
              ))}
              {!done && !failed && (
                <p className="text-[11px] text-[#6366f1]">
                  <span className="animate-pulse">▊</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {(done || failed) && (
          <div className="flex justify-end gap-2.5 pt-1">
            <button
              onClick={handleRerun}
              disabled={finalizing}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              Rerun Analysis
            </button>
            
            {done && (
              <button
                onClick={handleFinalizeAndComplete}
                disabled={finalizing}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#6366f1] hover:bg-[#4f46e5] text-white transition-colors cursor-pointer"
              >
                {finalizing ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Finalizing...
                  </>
                ) : (
                  <>
                    Finalize & Proceed to Knowledge Base <ArrowRight size={12} />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────────
          3. CHAMPION / JOB INSPECTOR MODAL (Clean, theme-compliant dialog)
      ───────────────────────────────────────────────────────────────────────────── */}
      {inspectingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-[820px] max-h-[85vh] flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl overflow-hidden animate-in zoom-in-98 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold bg-[var(--muted)] text-[var(--foreground)]">
                  {championJob && inspectingJob.id === championJob.id ? <Trophy size={16} className="text-emerald-500" /> : <Activity size={16} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[var(--foreground)]">
                      {championJob && inspectingJob.id === championJob.id ? "Champion Analysis Details" : "Analysis Round Details"}
                    </h3>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
                      {inspectingJob.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">
                    {inspectingJob.repository ? inspectingJob.repository.replace("https://github.com/", "").replace(".git", "") : "Repository Analysis"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setInspectingJob(null)}
                className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Tab Navigator */}
            <div className="flex items-center gap-1 px-6 border-b border-[var(--border)] bg-[var(--muted)]/20 overflow-x-hidden shrink-0">
              {[
                { id: "overview", label: "Overview & Score", icon: <BarChart2 size={12} /> },
                { id: "technologies", label: `Technologies (${inspectingJob.metadata?.technology_discovery?.technologies_found || 0})`, icon: <Boxes size={12} /> },
                { id: "code", label: `Code Symbols (${inspectingJob.metadata?.code_knowledge?.total_symbols || 0})`, icon: <Code2 size={12} /> },
                { id: "relationships", label: `Relationships (${inspectingJob.metadata?.semantic_relationships?.total_relationships || 0})`, icon: <Share2 size={12} /> },
                { id: "classification", label: "File Categories", icon: <Layers size={12} /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setInspectorTab(tab.id as any)}
                  className={`flex items-center gap-1.5 py-2.5 px-3 text-xs font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    inspectorTab === tab.id
                      ? "border-[#6366f1] text-[#6366f1]"
                      : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* TAB 1: OVERVIEW */}
              {inspectorTab === "overview" && (
                <div className="space-y-4">
                  {/* Score Highlight Box */}
                  <div className="p-3.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] block">
                        Information Yield Score
                      </span>
                      <p className="text-xl font-bold text-[var(--foreground)] mt-0.5">
                        {getJobScore(inspectingJob).toLocaleString()}{" "}
                        <span className="text-xs font-normal text-[var(--muted-foreground)]">points</span>
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-[var(--muted-foreground)] space-y-0.5">
                      <p>Tree: <strong>{(inspectingJob.metadata?.directories || 0) + (inspectingJob.metadata?.files || 0)}</strong></p>
                      <p>Tech + Symbols: <strong>{(inspectingJob.metadata?.technology_discovery?.technologies_found || 0) + (inspectingJob.metadata?.code_knowledge?.total_symbols || 0)}</strong></p>
                      <p>Relationships: <strong>{(inspectingJob.metadata?.relationships || 0) + (inspectingJob.metadata?.semantic_relationships?.total_relationships || 0)}</strong></p>
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 space-y-0.5">
                      <span className="text-[10px] text-[var(--muted-foreground)] uppercase font-medium">Repository URL</span>
                      <p className="font-medium text-[var(--foreground)] truncate">{inspectingJob.repository || "N/A"}</p>
                    </div>

                    <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 space-y-0.5">
                      <span className="text-[10px] text-[var(--muted-foreground)] uppercase font-medium">Branch</span>
                      <p className="font-medium text-[var(--foreground)]">{inspectingJob.metadata?.scan_context?.branch || "main"}</p>
                    </div>

                    <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 space-y-0.5">
                      <span className="text-[10px] text-[var(--muted-foreground)] uppercase font-medium">Started At</span>
                      <p className="font-medium text-[var(--foreground)]">
                        {inspectingJob.started_at ? new Date(inspectingJob.started_at).toLocaleString() : "N/A"}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 space-y-0.5">
                      <span className="text-[10px] text-[var(--muted-foreground)] uppercase font-medium">Completed At</span>
                      <p className="font-medium text-[var(--foreground)]">
                        {inspectingJob.completed_at ? new Date(inspectingJob.completed_at).toLocaleString() : "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Summary Metric Counters */}
                  <div>
                    <h4 className="font-semibold text-[var(--foreground)] mb-2">Extracted Graph Metrics</h4>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.directories || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Dirs</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.files || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Files</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.technology_discovery?.technologies_found || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Techs</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.code_knowledge?.total_symbols || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Symbols</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.semantic_relationships?.total_relationships || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Relations</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                        <span className="text-sm font-bold text-[var(--foreground)] block">{inspectingJob.metadata?.relationships || 0}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] uppercase">Structure</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: TECHNOLOGIES */}
              {inspectorTab === "technologies" && (
                <div className="space-y-3">
                  {inspectingJob.metadata?.technology_summary && Object.keys(inspectingJob.metadata.technology_summary).length > 0 ? (
                    <div className="space-y-2.5">
                      {Object.entries(inspectingJob.metadata.technology_summary).map(([category, items]: [string, any]) => (
                        <div key={category} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 space-y-1.5">
                          <span className="text-[10px] font-semibold tracking-wider uppercase text-[var(--muted-foreground)]">
                            {category.replace(/_/g, " ")}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.isArray(items) && items.map((tech: string, i: number) => (
                              <span 
                                key={i}
                                className="px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--card)] border border-[var(--border)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-[var(--muted-foreground)]">
                      No technology breakdown records found.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: CODE KNOWLEDGE & SYMBOLS */}
              {inspectorTab === "code" && (
                <div className="space-y-3.5">
                  <div>
                    <h4 className="font-semibold text-[var(--foreground)] mb-2">Extracted Symbol Types</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {inspectingJob.metadata?.code_knowledge?.symbol_types && 
                        Object.entries(inspectingJob.metadata.code_knowledge.symbol_types).map(([type, count]: [string, any]) => (
                          <div key={type} className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)] flex justify-between items-center">
                            <span className="text-[var(--muted-foreground)]">{type}</span>
                            <span className="font-semibold text-[var(--foreground)]">{count}</span>
                          </div>
                        ))
                      }
                    </div>
                  </div>

                  {inspectingJob.metadata?.code_knowledge?.languages && (
                    <div>
                      <h4 className="font-semibold text-[var(--foreground)] mb-2">Language Breakdown</h4>
                      <div className="space-y-1.5">
                        {Object.entries(inspectingJob.metadata.code_knowledge.languages).map(([lang, data]: [string, any]) => (
                          <div key={lang} className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)]/20 flex justify-between items-center">
                            <span className="font-medium text-[var(--foreground)] uppercase">{lang}</span>
                            <span className="text-[var(--muted-foreground)]">
                              <strong>{data.symbols || 0}</strong> symbols
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SEMANTIC RELATIONSHIPS */}
              {inspectorTab === "relationships" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {inspectingJob.metadata?.semantic_relationships?.relationship_summary && 
                      Object.entries(inspectingJob.metadata.semantic_relationships.relationship_summary).map(([relType, count]: [string, any]) => (
                        <div key={relType} className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)] flex justify-between items-center">
                          <span className="font-medium text-[var(--foreground)] text-[11px]">{relType}</span>
                          <span className="font-semibold text-[var(--muted-foreground)]">{count}</span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}

              {/* TAB 5: CLASSIFICATION */}
              {inspectorTab === "classification" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {inspectingJob.metadata?.classification && 
                      Object.entries(inspectingJob.metadata.classification).map(([category, count]: [string, any]) => (
                        <div key={category} className="p-2.5 rounded-lg border border-[var(--border)] bg-[var(--card)] flex justify-between items-center">
                          <span className="text-[var(--muted-foreground)] text-[11px] capitalize">{category.replace(/_/g, " ")}</span>
                          <span className="font-semibold text-[var(--foreground)]">{count}</span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[var(--border)] bg-[var(--card)] flex items-center justify-between shrink-0">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Branch: <strong className="text-[var(--foreground)]">{inspectingJob.metadata?.scan_context?.branch || "main"}</strong>
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setInspectingJob(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInspectingJob(null);
                    onComplete();
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#6366f1] hover:bg-[#4f46e5] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Go to Architecture <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Finalize Modal */}
      {showFinalizeModal && finalizedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl animate-in zoom-in-98 duration-150">
            <div className="flex items-center gap-2.5 mb-3 text-emerald-500">
              <CheckCircle2 size={20} />
              <h3 className="text-base font-bold text-[var(--foreground)]">
                Database Finalized
              </h3>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <p className="text-[var(--muted-foreground)] leading-relaxed">
                CAIP has automatically identified the champion analysis round based on the volume of collected metrics. Duplicate runs have been cleared to keep the database optimized.
              </p>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 p-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Selected Run:</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    Champion Analysis
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Information Score:</span>
                  <span className="font-semibold text-emerald-500">
                    {finalizedData.best_job_score} points
                  </span>
                </div>
                <hr className="border-[var(--border)]" />
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Duplicate Runs Cleared:</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {finalizedData.deleted_jobs_count} runs
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Pruned Graph Nodes:</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {finalizedData.deleted_items_count} nodes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">Pruned Graph Relationships:</span>
                  <span className="font-semibold text-[var(--foreground)]">
                    {finalizedData.deleted_relationships_count} edges
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowFinalizeModal(false);
                  onComplete();
                }}
                className="w-full py-2 rounded-lg font-semibold cursor-pointer text-center text-white bg-[#6366f1] hover:bg-[#4f46e5] transition-colors"
              >
                Proceed to Architecture View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
