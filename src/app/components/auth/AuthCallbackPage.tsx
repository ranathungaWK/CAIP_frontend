import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { syncUserToBackend } from "../../utils/authSync";

export function AuthCallbackPage() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) throw sessionError;
        
        if (session?.user) {
          const userFullName = session.user.user_metadata?.name || session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "User";
          
          await syncUserToBackend(
            session.user.id,
            session.user.email || "",
            userFullName
          );
          
          // Redirect to dashboard
          window.location.href = "/";
        } else {
          // If there's no session, they might have hit this URL manually
          window.location.href = "/";
        }
      } catch (err: any) {
        console.error("Auth callback error:", err);
        setError(err.message || "An error occurred during authentication.");
      }
    };

    handleAuthCallback();
  }, []);

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center gap-4" style={{ background: "#0c0c0e" }}>
        <div style={{ color: "var(--destructive)" }}>Authentication Error: {error}</div>
        <button 
          onClick={() => window.location.href = "/"}
          className="px-4 py-2 rounded-lg bg-[#6366f1] text-white"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center gap-4" style={{ background: "#0c0c0e" }}>
      <span className="w-8 h-8 border-4 border-[#6366f1]/30 border-t-[#6366f1] rounded-full animate-spin" />
      <p style={{ color: "var(--muted-foreground)", fontSize: 14 }}>Authenticating...</p>
    </div>
  );
}
