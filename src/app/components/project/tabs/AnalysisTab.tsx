import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ArrowRight, Loader2, AlertCircle } from "lucide-react";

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
      "Cloning e-commerce-frontend @ main",
      "Cloning e-commerce-backend @ main",
      "Cloning payment-service @ main",
      "File tree extraction complete — 524 files across 3 repos",
    ],
  },
  {
    id: "detection",
    label: "Technology Detection",
    description: "Identifying languages, frameworks, and infrastructure components.",
    durationMs: 3000,
    logs: [
      "Parsing package.json, requirements.txt, go.mod...",
      "Detected: Next.js 15, Django 4.2, Go 1.22",
      "Detected databases: PostgreSQL (×2), Redis",
      "Detected messaging: Celery (task queue)",
      "Detected containers: Docker, docker-compose",
      "Building technology dependency graph...",
    ],
  },
  {
    id: "results",
    label: "Building Results",
    description: "Generating architecture summaries and service maps.",
    durationMs: 2200,
    logs: [
      "Generating per-repository summaries...",
      "Building service dependency graph...",
      "Identifying API contracts between services...",
      "Analysis complete — results ready",
    ],
  },
];

interface AnalysisTabProps {
  onComplete: () => void;
  autoStart?: boolean;
}

export function AnalysisTab({ onComplete }: AnalysisTabProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [stagesDone, setStagesDone] = useState<Set<number>>(new Set());
  const [logLines, setLogLines] = useState<{ stageId: string; text: string }[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(autoStart || false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!started) return;
    let cancelled = false;

    const runStage = (idx: number) => {
      if (idx >= STAGES.length) {
        if (!cancelled) { setDone(true); }
        return;
      }
      const stage = STAGES[idx];
      const tickMs = 60;
      const ticks = stage.durationMs / tickMs;
      let tick = 0;
      let logIdx = 0;
      const logInterval = Math.floor(ticks / stage.logs.length);

      const interval = setInterval(() => {
        if (cancelled) { clearInterval(interval); return; }
        tick++;
        setStageProgress(Math.min((tick / ticks) * 100, 100));

        if (tick % logInterval === 0 && logIdx < stage.logs.length) {
          const line = stage.logs[logIdx++];
          setLogLines((prev) => [...prev, { stageId: stage.id, text: line }]);
        }

        if (tick >= ticks) {
          clearInterval(interval);
          setStagesDone((prev) => new Set([...prev, idx]));
          setStageProgress(0);
          setTimeout(() => { if (!cancelled) { setStageIndex(idx + 1); runStage(idx + 1); } }, 300);
        }
      }, tickMs);
    };

    runStage(0);
    return () => { cancelled = true; };
  }, [started]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [logLines]);

  return (
    <div className="px-8 py-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>
          {!started ? "Analysis Ready" : done ? "Analysis complete" : failed ? "Analysis failed" : "Analyzing…"}
        </h2>
        <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 3 }}>
          {!started
            ? "Click the button below to begin analyzing your repositories."
            : done
            ? "All repositories have been analyzed. View the results below."
            : "CAIP is analyzing your repositories. This usually takes under a minute."}
        </p>
        {!started && (
          <button
            onClick={() => setStarted(true)}
            className="mt-4 flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer transition-colors"
            style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
          >
            <ArrowRight size={14} /> Start Analysis
          </button>
        )}
      </div>

      {/* Stage list */}
      <div className="space-y-4 mb-8">
        {STAGES.map((stage, idx) => {
          const isActive = stageIndex === idx && !done;
          const isDone = stagesDone.has(idx) || done;
          const isPending = idx > stageIndex && !done;

          return (
            <div
              key={stage.id}
              className="rounded-xl border p-5"
              style={{
                borderColor: isActive ? "rgba(99,102,241,0.4)" : isDone ? "rgba(34,197,94,0.3)" : "var(--border)",
                background: isActive ? "rgba(99,102,241,0.03)" : "var(--card)",
              }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="flex items-center justify-center w-6 h-6 rounded-full shrink-0"
                  style={{
                    background: isDone ? "rgba(34,197,94,0.1)" : isActive ? "rgba(99,102,241,0.1)" : "var(--muted)",
                  }}
                >
                  {isDone ? (
                    <CheckCircle2 size={13} style={{ color: "#22c55e" }} />
                  ) : isActive ? (
                    <Loader2 size={13} style={{ color: "#6366f1" }} className="animate-spin" />
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)" }}>{idx + 1}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p style={{ fontSize: 14, fontWeight: 600, color: isPending ? "var(--muted-foreground)" : "var(--foreground)" }}>
                    {stage.label}
                  </p>
                  <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 1 }}>{stage.description}</p>
                </div>
                {isDone && !isActive && (
                  <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 500 }}>Complete</span>
                )}
              </div>

              {isActive && (
                <div className="mt-3">
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: "var(--muted)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-100"
                      style={{ width: `${stageProgress}%`, background: "#6366f1" }}
                    />
                  </div>
                  <p style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 6 }}>
                    {Math.round(stageProgress)}%
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Log output */}
      {logLines.length > 0 && (
        <div
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: "var(--border)" }}
        >
          <div
            className="px-4 py-2.5 border-b flex items-center gap-2"
            style={{ background: "#0c0c0e", borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ background: "#ef4444" }} />
              <span className="w-3 h-3 rounded-full" style={{ background: "#f59e0b" }} />
              <span className="w-3 h-3 rounded-full" style={{ background: "#22c55e" }} />
            </div>
            <span style={{ fontSize: 11, color: "#71717a", marginLeft: 4 }}>Analysis log</span>
          </div>
          <div
            ref={logRef}
            className="overflow-y-auto px-4 py-3 space-y-1"
            style={{ background: "#0d0d11", maxHeight: 200 }}
          >
            {logLines.map((line, i) => (
              <p key={i} style={{ fontSize: 12, color: "#a1a1aa", fontFamily: "var(--font-mono)", lineHeight: 1.6 }}>
                <span style={{ color: "#52525b", marginRight: 8 }}>$</span>
                {line.text}
              </p>
            ))}
            {!done && (
              <p style={{ fontSize: 12, color: "#6366f1", fontFamily: "var(--font-mono)" }}>
                <span className="animate-pulse">▊</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* View results CTA */}
      {done && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={onComplete}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
            style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
          >
            View results <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
