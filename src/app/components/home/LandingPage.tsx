import { ArrowRight, Code2, GitBranch, Terminal, Cpu } from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-[var(--background)] text-[var(--foreground)]">
      {/* Header */}
      <header className="px-8 py-6 flex items-center justify-between border-b border-[var(--border)]">
        <a href="/" className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
          <div 
            className="flex items-center justify-center w-8 h-8 rounded-md shrink-0"
            style={{ background: "var(--sidebar-primary)" }}
          >
            <Cpu size={18} className="text-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight" style={{ color: "var(--sidebar-primary-foreground)" }}>CAIP</span>
        </a>
        <nav>
          <button 
            onClick={() => window.location.href = '/login'}
            className="text-sm font-medium transition-colors mr-6 hover:text-[var(--foreground)]" 
            style={{ color: "var(--muted-foreground)" }}
          >
            Sign In
          </button>
          <button 
            onClick={() => window.location.href = '/login'}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90 shadow-sm"
            style={{ background: "#6366f1" }}
          >
            Get Started
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-6">
        {/* Subtle background glow for minimal theme */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at top, rgba(99, 102, 241, 0.08), transparent 70%)" }} />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center mt-12 mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8" style={{ background: "rgba(99, 102, 241, 0.1)", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
            <span className="w-2 h-2 rounded-full bg-[#6366f1] animate-pulse" />
            <span className="text-xs font-medium" style={{ color: "#4f46e5" }}>v1.0 is now live</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-[var(--foreground)] mb-8">
            Code analysis, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-cyan-500">
              automated & intelligent.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed text-[var(--muted-foreground)]">
            Connect your repositories to automatically extract business logic, analyze architecture, and gain deep insights into your codebase without writing a single line of configuration.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => window.location.href = '/login'}
              className="group flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-white transition-all hover:-translate-y-0.5 shadow-md hover:shadow-indigo-500/20"
              style={{ background: "#6366f1" }}
            >
              Start analyzing
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button 
              className="flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold border transition-all hover:bg-[var(--accent)]"
              style={{ color: "var(--foreground)", borderColor: "var(--border)", background: "var(--card)" }}
            >
              <Terminal size={18} style={{ color: "var(--muted-foreground)" }} />
              View Documentation
            </button>
          </div>
        </div>

        {/* Floating elements to show features */}
        <div className="w-full max-w-5xl mx-auto mt-12 mb-24 grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
          {[
            { title: "Native Integrations", desc: "Connect GitHub, GitLab, or Bitbucket in seconds.", icon: <GitBranch className="text-blue-500" /> },
            { title: "Deep Analysis", desc: "Understand component graphs, dependencies, and data flows.", icon: <Code2 className="text-emerald-500" /> },
            { title: "Instant Reports", desc: "Generate architecture walkthroughs and compliance docs.", icon: <Terminal className="text-amber-500" /> }
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-2xl border transition-colors shadow-sm hover:shadow-md" style={{ background: "var(--card)", borderColor: "var(--border)" }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: "var(--accent)" }}>
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">{feature.title}</h3>
              <p className="text-[var(--muted-foreground)] leading-relaxed text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-[var(--muted-foreground)] text-sm border-t border-[var(--border)]">
        &copy; {new Date().getFullYear()} CAIP. All rights reserved.
      </footer>
    </div>
  );
}
