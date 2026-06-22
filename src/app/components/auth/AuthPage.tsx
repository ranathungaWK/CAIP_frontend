import { useState } from "react";
import { Eye, EyeOff, Github, ArrowRight, Cpu } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { syncUserToBackend } from "../../utils/authSync";

interface AuthPageProps {
  onLogin: (email: string, name: string) => void;
}

type Mode = "login" | "register" | "forgot-password";

export function AuthPage({ onLogin }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleOAuthLogin = async (provider: "google" | "github") => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || `An error occurred during ${provider} login.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    if (!email) { setError("Email is required."); return; }
    if (mode !== "forgot-password" && !password) { setError("Password is required."); return; }
    if (mode === "register" && !name) { setError("Name is required."); return; }
    setLoading(true);

    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
            }
          }
        });
        if (error) throw error;
        if (data?.user?.identities?.length === 0) {
           setError("Email already in use.");
        } else if (data.session === null) {
           setSuccessMessage("Registration successful! Please check your email to verify your account.");
        } else if (data.user) {
           await syncUserToBackend(data.user.id, email, name);
           onLogin(email, name);
        }
      } else if (mode === "forgot-password") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`
        });
        if (error) throw error;
        setSuccessMessage("Password reset link sent! Please check your email.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.user) {
          const userFullName = data.user.user_metadata?.name || email.split("@")[0];
          await syncUserToBackend(data.user.id, email, userFullName);
          onLogin(email, userFullName);
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: "var(--background)" }}
    >
      {/* ── Left panel (dark) ─────────────────────────────────────────── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 p-10 relative overflow-hidden"
        style={{ background: "#0c0c0e" }}
      >
        {/* Subtle grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Glow orb */}
        <div
          className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)",
          }}
        />

        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 relative cursor-pointer hover:opacity-80 transition-opacity">
          <div
            className="flex items-center justify-center w-7 h-7 rounded-lg"
            style={{ background: "#6366f1" }}
          >
            <Cpu size={14} className="text-white" />
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: "#fafafa", letterSpacing: "-0.01em" }}>
            CAIP
          </span>
        </a>

        {/* Main copy */}
        <div className="relative space-y-8">
          <div>
            <h1
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: "#fafafa",
                letterSpacing: "-0.03em",
                lineHeight: 1.2,
              }}
            >
              Understand your cloud architecture in minutes.
            </h1>
            <p
              style={{ fontSize: 15, color: "#71717a", marginTop: 16, lineHeight: 1.65 }}
            >
              Connect your repositories. Run an analysis. Get a clear picture of how your services talk to each other.
            </p>
          </div>

          {/* Feature list */}
          <ul className="space-y-3">
            {[
              "GitHub App integration — no tokens needed",
              "AI-generated architecture summaries",
              "Interactive service dependency graphs",
              "Technology stack detection across all repos",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3">
                <span
                  className="mt-0.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(99,102,241,0.2)" }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#6366f1" }} />
                </span>
                <span style={{ fontSize: 13, color: "#a1a1aa", lineHeight: 1.5 }}>{f}</span>
              </li>
            ))}
          </ul>

          {/* Quote */}
          <div
            className="border-l-2 pl-4"
            style={{ borderColor: "rgba(99,102,241,0.4)" }}
          >
            <p style={{ fontSize: 13, color: "#71717a", lineHeight: 1.6, fontStyle: "italic" }}>
              "We went from zero documentation to a full service map in 20 minutes."
            </p>
            <p style={{ fontSize: 11, color: "#52525b", marginTop: 6 }}>
              — Platform Engineering Lead, Acme Corp
            </p>
          </div>
        </div>

        <p style={{ fontSize: 11, color: "#3f3f46", position: "relative" }}>
          © 2026 CAIP · Cloud Architecture Intelligence Platform
        </p>
      </div>

      {/* ── Right panel (form) ────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 overflow-y-auto">
        {/* Mobile logo */}
        <a href="/" className="flex lg:hidden items-center gap-2 mb-10 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: "#6366f1" }}>
            <Cpu size={13} className="text-white" />
          </div>
          <span style={{ fontSize: 15, fontWeight: 600 }}>CAIP</span>
        </a>

        <div className="w-full max-w-[360px]">
          {/* Heading */}
          <h2
            style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}
          >
            {mode === "login" ? "Sign in to CAIP" : mode === "register" ? "Create your account" : "Reset your password"}
          </h2>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 6 }}>
            {mode === "login"
              ? "Welcome back. Enter your credentials to continue."
              : mode === "register"
              ? "Set up your workspace in seconds."
              : "Enter your email and we'll send you a reset link."}
          </p>

          {/* OAuth Buttons */}
          {mode !== "forgot-password" && (
            <>
              <div className="flex flex-col gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => handleOAuthLogin("google")}
                  className="flex items-center justify-center gap-2.5 w-full py-2.5 rounded-lg border cursor-pointer hover:bg-[var(--accent)] transition-colors"
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--foreground)",
                    borderColor: "var(--border)",
                    background: "var(--card)",
                  }}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuthLogin("github")}
                  className="flex items-center justify-center gap-2.5 w-full py-2.5 rounded-lg border cursor-pointer hover:bg-[var(--accent)] transition-colors"
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--foreground)",
                    borderColor: "var(--border)",
                    background: "var(--card)",
                  }}
                >
                  <Github size={15} />
                  Continue with GitHub
                </button>
              </div>

              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>or</span>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" && (
              <div>
                <label
                  style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}
                  className="block mb-1.5"
                >
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  className="w-full px-3 py-2.5 rounded-lg border outline-none transition-colors"
                  style={{
                    fontSize: 13,
                    background: "var(--input-background)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                  }}
                />
              </div>
            )}

            <div>
              <label
                style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}
                className="block mb-1.5"
              >
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3 py-2.5 rounded-lg border outline-none transition-colors"
                style={{
                  fontSize: 13,
                  background: "var(--input-background)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              />
            </div>

            {mode !== "forgot-password" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}>
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => { setMode("forgot-password"); setError(""); setSuccessMessage(""); }}
                      style={{ fontSize: 11, color: "#6366f1" }}
                      className="cursor-pointer hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2.5 pr-10 rounded-lg border outline-none transition-colors"
                    style={{
                      fontSize: 13,
                      background: "var(--input-background)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p style={{ fontSize: 12, color: "var(--destructive)" }}>{error}</p>
            )}
            
            {successMessage && (
              <p style={{ fontSize: 12, color: "#10b981" }}>{successMessage}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg transition-all cursor-pointer mt-1"
              style={{
                fontSize: 13,
                fontWeight: 500,
                background: "#6366f1",
                color: "white",
                opacity: loading ? 0.75 : 1,
              }}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send Reset Link"}
                  <ArrowRight size={13} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center" style={{ fontSize: 12, color: "var(--muted-foreground)" }}>
            {mode === "forgot-password" ? (
              <>
                Remember your password?{" "}
                <button
                  type="button"
                  onClick={() => { setMode("login"); setError(""); setSuccessMessage(""); }}
                  style={{ color: "#6366f1", fontWeight: 500 }}
                  className="cursor-pointer hover:underline"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setSuccessMessage(""); }}
                  style={{ color: "#6366f1", fontWeight: 500 }}
                  className="cursor-pointer hover:underline"
                >
                  {mode === "login" ? "Sign up" : "Sign in"}
                </button>
              </>
            )}
          </p>

          <p className="mt-6 text-center" style={{ fontSize: 11, color: "var(--muted-foreground)" }}>
            By continuing, you agree to our{" "}
            <span style={{ color: "var(--foreground)" }} className="cursor-pointer hover:underline">Terms</span>
            {" "}and{" "}
            <span style={{ color: "var(--foreground)" }} className="cursor-pointer hover:underline">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
