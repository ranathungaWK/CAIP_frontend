import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Cpu } from "lucide-react";
import { supabase } from "../../../lib/supabase";

export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;
      
      setSuccess("Password successfully updated! Redirecting to login...");
      
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      
    } catch (err: any) {
      setError(err.message || "An error occurred while updating your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: "var(--background)" }}
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 overflow-y-auto">
        <a href="/" className="flex items-center gap-2.5 mb-10 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: "#6366f1" }}>
            <Cpu size={13} className="text-white" />
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>CAIP</span>
        </a>

        <div className="w-full max-w-[360px]">
          <h2
            style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}
          >
            Reset your password
          </h2>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 6, marginBottom: 24 }}>
            Please enter your new password below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
                New Password
              </label>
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

            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 rounded-lg border outline-none transition-colors"
                  style={{
                    fontSize: 13,
                    background: "var(--input-background)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                  }}
                />
              </div>
            </div>

            {error && (
              <p style={{ fontSize: 12, color: "var(--destructive)" }}>{error}</p>
            )}
            
            {success && (
              <p style={{ fontSize: 12, color: "#10b981" }}>{success}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg transition-all cursor-pointer mt-4"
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
                  Update Password
                  <ArrowRight size={13} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
