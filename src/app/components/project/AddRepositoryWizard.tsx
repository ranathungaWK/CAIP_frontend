import { useState, useEffect } from "react";
import {
  X,
  Github,
  GitlabIcon,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Lock,
  Search,
  ChevronLeft,
} from "lucide-react";
import { GitHubRepo, MOCK_GITHUB_REPOS, Repository, LANG_DOT_COLOR } from "../../data/mockData";

interface AddRepositoryWizardProps {
  projectId?: string;
  onClose: () => void;
  onAdd: (repos: Omit<Repository, "id" | "result">[]) => void;
  initialStep?: 1 | 2 | 3 | 4 | 5;
  installationId?: string | null;
}

type Step = 1 | 2 | 3 | 4 | 5;
type Provider = "github" | "gitlab" | "bitbucket";

export function AddRepositoryWizard({ projectId, onClose, onAdd, initialStep = 1, installationId }: AddRepositoryWizardProps) {
  const [step, setStep] = useState<Step>(initialStep as Step);
  const [provider, setProvider] = useState<Provider>("github");
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [selected, setSelected] = useState<Map<number, string>>(new Map());
  const [search, setSearch] = useState("");

  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [errorRepos, setErrorRepos] = useState<string | null>(null);

  const [repoBranches, setRepoBranches] = useState<Map<number, string[]>>(new Map());
  const [loadingBranches, setLoadingBranches] = useState(false);

  const [purposes, setPurposes] = useState<Map<number, string>>(new Map());

  useEffect(() => {
    if (step === 3 && installationId) {
      setLoadingRepos(true);
      fetch(`http://localhost:8000/api/github/repositories/?installation_id=${installationId}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setRepos(data);
          } else {
            setErrorRepos(data.error || "Failed to load repositories");
          }
        })
        .catch(err => setErrorRepos(err.message))
        .finally(() => setLoadingRepos(false));
    }
  }, [step, installationId]);

  useEffect(() => {
    if (step === 4 && installationId) {
      let isMounted = true;
      const fetchBranches = async () => {
        setLoadingBranches(true);
        const nextBranches = new Map(repoBranches);
        try {
          for (const [repoId, _] of selected.entries()) {
            if (!nextBranches.has(repoId)) {
              const repo = repos.find(r => r.id === repoId);
              if (repo) {
                const res = await fetch(`http://localhost:8000/api/github/branches/?installation_id=${installationId}&repo=${repo.fullName}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                  nextBranches.set(repoId, data);
                }
              }
            }
          }
          if (isMounted) setRepoBranches(nextBranches);
        } catch (err) {
          console.error(err);
        } finally {
          if (isMounted) setLoadingBranches(false);
        }
      };
      fetchBranches();
      return () => { isMounted = false; };
    }
  }, [step, installationId, selected, repos]);

  const filtered = repos.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleInstall = () => {
    setInstalling(true);
    // Use the dummy app name from .env, or fallback to the one you just created.
    // Replace 'dummy-caip-app' with your actual GitHub App name if it's different.
    const appName = import.meta.env.VITE_GITHUB_APP_NAME || "dummy-caip-app";
    if (projectId) {
      localStorage.setItem("caip_installing_project", projectId);
    }
    window.location.href = `https://github.com/apps/${appName}/installations/new`;
  };

  const handleAdd = () => {
    const newRepos: Omit<Repository, "id" | "result">[] = repos.filter((r) =>
      selected.has(r.id)
    ).map((r) => ({
      name: r.name,
      fullName: r.fullName,
      provider: "github",
      branch: selected.get(r.id) || r.defaultBranch,
      purpose: purposes.get(r.id) || "",
      status: "ready",
      language: r.language,
      installationId: installationId || "inst_mock_001",
    }));
    onAdd(newRepos);
    onClose();
  };

  const toggleRepo = (repo: GitHubRepo) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(repo.id)) {
        next.delete(repo.id);
      } else {
        next.set(repo.id, repo.defaultBranch);
      }
      return next;
    });
  };

  const updateBranch = (id: number, branch: string) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(id)) {
        next.set(id, branch);
      }
      return next;
    });
  };

  const updatePurpose = (id: number, purpose: string) => {
    setPurposes((prev) => {
      const next = new Map(prev);
      next.set(id, purpose);
      return next;
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] mx-4 rounded-xl border shadow-2xl overflow-hidden"
        style={{ background: "var(--card)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>
              {step === 1 ? "Select provider" : step === 2 ? "Connect GitHub" : step === 3 ? "Select repositories" : step === 4 ? "Configure Branches" : "Set Purpose"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>
              Step {step} of 5
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-[var(--accent)] cursor-pointer transition-colors">
            <X size={15} style={{ color: "var(--muted-foreground)" }} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-between w-full px-6 pt-4 pb-3.5 border-b" style={{ borderColor: "var(--border)" }}>
          {[1, 2, 3, 4, 5].map((s, idx) => {
            const label = ["Provider", "Connect", "Select", "Branches", "Purpose"][idx];
            const isCompleted = s < step;
            const isActive = s === step;
            return (
              <div key={s} className="flex-1 flex flex-col items-center relative">
                {/* Connector Line */}
                {s < 5 && (
                  <div
                    className="absolute h-0.5"
                    style={{
                      left: "calc(50% + 12px)",
                      width: "calc(100% - 24px)",
                      top: "11px",
                      background: isCompleted ? "#6366f1" : "var(--border)",
                      zIndex: 0,
                    }}
                  />
                )}

                {/* Circle */}
                <div
                  className="flex items-center justify-center w-6 h-6 rounded-full relative z-10"
                  style={{
                    background: isCompleted || isActive ? "#6366f1" : "var(--muted)",
                    color: isCompleted || isActive ? "white" : "var(--muted-foreground)",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {isCompleted ? <CheckCircle2 size={13} /> : s}
                </div>

                {/* Label */}
                <span
                  className="mt-1.5 text-center px-1"
                  style={{
                    fontSize: 11,
                    fontWeight: isActive ? 500 : 400,
                    color: s <= step ? "var(--foreground)" : "var(--muted-foreground)",
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Step 1 — Select provider */}
        {step === 1 && (
          <div className="px-6 py-6">
            <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginBottom: 16 }}>
              Choose your source code provider. CAIP uses native app integrations — no personal access tokens required.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {([
                { id: "github", label: "GitHub", icon: <Github size={22} />, available: true },
                { id: "gitlab", label: "GitLab", icon: <GitlabIcon size={22} />, available: false },
                { id: "bitbucket", label: "Bitbucket", icon: <span style={{ fontSize: 20 }}>🪣</span>, available: false },
              ] as const).map((p) => (
                <button
                  key={p.id}
                  onClick={() => p.available && setProvider(p.id)}
                  disabled={!p.available}
                  className="flex flex-col items-center gap-2.5 px-4 py-5 rounded-xl border transition-all cursor-pointer relative"
                  style={{
                    borderColor: provider === p.id ? "#6366f1" : "var(--border)",
                    background: provider === p.id ? "rgba(99,102,241,0.05)" : "var(--card)",
                    opacity: p.available ? 1 : 0.5,
                    cursor: p.available ? "pointer" : "not-allowed",
                  }}
                >
                  {!p.available && (
                    <span
                      className="absolute top-2 right-2 px-1.5 py-0.5 rounded"
                      style={{ fontSize: 9, fontWeight: 600, background: "var(--muted)", color: "var(--muted-foreground)" }}
                    >
                      SOON
                    </span>
                  )}
                  <span style={{ color: provider === p.id ? "#6366f1" : "var(--foreground)" }}>{p.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{p.label}</span>
                  {provider === p.id && (
                    <CheckCircle2 size={13} style={{ color: "#6366f1" }} />
                  )}
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
                style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
              >
                Continue <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Install GitHub App */}
        {step === 2 && (
          <div className="px-6 py-6">
            {!installed ? (
              <>
                <div
                  className="flex items-center gap-3 p-4 rounded-xl border mb-5"
                  style={{ borderColor: "var(--border)", background: "var(--input-background)" }}
                >
                  <Github size={32} style={{ color: "var(--foreground)" }} />
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
                      CAIP GitHub App
                    </p>
                    <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>
                      Installs to your GitHub organisation or personal account.
                    </p>
                  </div>
                </div>

                <p style={{ fontSize: 13, color: "var(--foreground)", fontWeight: 500, marginBottom: 8 }}>
                  Permissions requested
                </p>
                <ul className="space-y-2 mb-6">
                  {[
                    { label: "Repository contents", desc: "Read-only access to source code" },
                    { label: "Metadata", desc: "Repository names, branches, languages" },
                  ].map((perm) => (
                    <li key={perm.label} className="flex items-start gap-2.5">
                      <Lock size={12} className="mt-0.5 shrink-0" style={{ color: "var(--muted-foreground)" }} />
                      <div>
                        <p style={{ fontSize: 13, color: "var(--foreground)" }}>{perm.label}</p>
                        <p style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{perm.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1 cursor-pointer"
                    style={{ fontSize: 13, color: "var(--muted-foreground)" }}
                  >
                    <ChevronLeft size={13} /> Back
                  </button>
                  <button
                    onClick={handleInstall}
                    disabled={installing}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg cursor-pointer"
                    style={{ fontSize: 13, fontWeight: 500, background: "#24292f", color: "white", opacity: installing ? 0.7 : 1 }}
                  >
                    {installing ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><Github size={14} /> Install GitHub App <ExternalLink size={12} /></>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <div
                  className="flex items-center justify-center w-14 h-14 rounded-full mb-4"
                  style={{ background: "rgba(34,197,94,0.1)" }}
                >
                  <CheckCircle2 size={28} style={{ color: "#22c55e" }} />
                </div>
                <p style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)" }}>GitHub App installed</p>
                <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 6, marginBottom: 24 }}>
                  CAIP now has read access to your GitHub repositories.
                </p>
                <button
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
                  style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white" }}
                >
                  Select repositories <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 3 — Repository picker */}
        {step === 3 && (
          <div>
            <div className="px-5 py-3 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border" style={{ borderColor: "var(--border)", background: "var(--input-background)" }}>
                <Search size={13} style={{ color: "var(--muted-foreground)" }} />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search repositories..."
                  className="flex-1 bg-transparent outline-none"
                  style={{ fontSize: 13, color: "var(--foreground)" }}
                />
              </div>
            </div>

            <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
              {loadingRepos ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <span className="w-6 h-6 border-2 border-[var(--muted)] border-t-[#6366f1] rounded-full animate-spin mb-3" />
                  <p style={{ fontSize: 13, color: "var(--muted-foreground)" }}>Loading your repositories...</p>
                </div>
              ) : errorRepos ? (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                  <p style={{ fontSize: 13, color: "var(--destructive)", fontWeight: 500 }}>{errorRepos}</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <p style={{ fontSize: 13, color: "var(--muted-foreground)" }}>No repositories found.</p>
                </div>
              ) : (
                filtered.map((repo) => (
                  <RepoRow
                    key={repo.id}
                    repo={repo}
                    selected={selected.has(repo.id)}
                    branch={selected.get(repo.id)}
                    onToggle={() => toggleRepo(repo)}
                    onBranchChange={(branch) => updateBranch(repo.id, branch)}
                  />
                ))
              )}
            </div>

            <div
              className="flex items-center justify-between px-5 py-4 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <p style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
                {selected.size} {selected.size === 1 ? "repository" : "repositories"} selected
              </p>
              <button
                onClick={() => setStep(4)}
                disabled={selected.size === 0}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  background: "#6366f1",
                  color: "white",
                  opacity: selected.size === 0 ? 0.5 : 1,
                }}
              >
                Next <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4 — Branch Selection */}
        {step === 4 && (
          <div>
            <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
               <p style={{fontSize: 13, color: "var(--muted-foreground)"}}>Select the branch to analyze for each repository.</p>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 280, padding: "16px 20px" }}>
               {loadingBranches ? (
                 <div className="flex flex-col items-center justify-center py-12">
                    <span className="w-6 h-6 border-2 border-[var(--muted)] border-t-[#6366f1] rounded-full animate-spin mb-3" />
                    <span style={{fontSize: 13, color: "var(--muted-foreground)"}}>Loading branches...</span>
                 </div>
               ) : (
                 <div className="flex flex-col gap-5">
                   {Array.from(selected.entries()).map(([repoId, currentBranch]) => {
                     const repo = repos.find(r => r.id === repoId);
                     const branches = repoBranches.get(repoId) || [repo?.defaultBranch || "main"];
                     return (
                       <div key={repoId} className="flex flex-col gap-2">
                         <label style={{fontSize: 13, fontWeight: 600, color: "var(--foreground)"}}>{repo?.fullName}</label>
                         <select
                           value={currentBranch}
                           onChange={(e) => updateBranch(repoId, e.target.value)}
                           className="border rounded-lg px-3 py-2 text-[13px] outline-none w-full"
                           style={{ background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                         >
                           {branches.map(b => (
                             <option key={b} value={b}>{b}</option>
                           ))}
                         </select>
                       </div>
                     );
                   })}
                 </div>
               )}
            </div>
            <div
              className="flex items-center justify-between px-5 py-4 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-1 cursor-pointer"
                style={{ fontSize: 13, color: "var(--muted-foreground)" }}
              >
                <ChevronLeft size={13} /> Back
              </button>
              <button
                onClick={() => setStep(5)}
                disabled={loadingBranches}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  background: "#6366f1",
                  color: "white",
                  opacity: loadingBranches ? 0.5 : 1,
                }}
              >
                Next <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Step 5 — Purpose */}
        {step === 5 && (
          <div>
            <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
               <p style={{fontSize: 13, color: "var(--muted-foreground)"}}>Briefly describe the purpose or intention of these repositories within the architecture.</p>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 280, padding: "16px 20px" }}>
               <div className="flex flex-col gap-5">
                 {Array.from(selected.entries()).map(([repoId, _]) => {
                   const repo = repos.find(r => r.id === repoId);
                   return (
                     <div key={repoId} className="flex flex-col gap-2">
                       <label style={{fontSize: 13, fontWeight: 600, color: "var(--foreground)"}}>{repo?.fullName}</label>
                       <textarea
                         value={purposes.get(repoId) || ""}
                         onChange={(e) => updatePurpose(repoId, e.target.value)}
                         placeholder="e.g. Core backend API, User authentication service, etc."
                         className="border rounded-lg px-3 py-2 text-[13px] outline-none w-full resize-none"
                         rows={2}
                         style={{ background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                       />
                     </div>
                   );
                 })}
               </div>
            </div>
            <div
              className="flex items-center justify-between px-5 py-4 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                onClick={() => setStep(4)}
                className="flex items-center gap-1 cursor-pointer"
                style={{ fontSize: 13, color: "var(--muted-foreground)" }}
              >
                <ChevronLeft size={13} /> Back
              </button>
              <button
                onClick={handleAdd}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer"
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  background: "#6366f1",
                  color: "white"
                }}
              >
                Add {selected.size} {selected.size === 1 ? "repository" : "repositories"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RepoRow({ repo, selected, onToggle, branch, onBranchChange }: { repo: GitHubRepo; selected: boolean; onToggle: () => void; branch?: string; onBranchChange?: (branch: string) => void; }) {
  const updatedAt = new Date(repo.updatedAt);
  const diff = Date.now() - updatedAt.getTime();
  const timeAgo = diff < 86400000 ? `${Math.floor(diff / 3600000)}h ago` : `${Math.floor(diff / 86400000)}d ago`;

  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-3 w-full px-5 py-3 hover:bg-[var(--accent)] transition-colors cursor-pointer border-b text-left"
      style={{ borderColor: "var(--border)" }}
    >
      {/* Checkbox */}
      <div
        className="flex items-center justify-center w-4 h-4 rounded border shrink-0"
        style={{
          borderColor: selected ? "#6366f1" : "var(--border)",
          background: selected ? "#6366f1" : "transparent",
        }}
      >
        {selected && <CheckCircle2 size={11} className="text-white" />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)", fontFamily: "var(--font-mono)" }}>
            {repo.name}
          </span>
          {repo.private && (
            <Lock size={10} style={{ color: "var(--muted-foreground)" }} />
          )}
        </div>
        <p style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 1 }}>
          {repo.fullName}
        </p>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3 shrink-0">
        {selected && repo.branches && repo.branches.length > 0 && onBranchChange ? (
          <div className="flex items-center gap-2 mr-2" onClick={(e) => e.stopPropagation()}>
            <select
              value={branch || repo.defaultBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="bg-[var(--input-background)] border border-[var(--border)] rounded px-2 py-1 text-[11px] text-[var(--foreground)] outline-none"
            >
              {repo.branches.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: LANG_DOT_COLOR[repo.language] ?? "#94a3b8" }}
          />
          <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{repo.language}</span>
        </div>
        <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{timeAgo}</span>
      </div>
    </button>
  );
}
