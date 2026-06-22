import { useState } from "react";
import { CheckCircle2, Key, Bell, User, Save } from "lucide-react";

interface SettingsPageProps {
  userName: string;
  userEmail: string;
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5">
        <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--foreground)" }}>{title}</h3>
        {description && <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 3 }}>{description}</p>}
      </div>
      <div className="rounded-xl border" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
        {children}
      </div>
    </div>
  );
}

function SettingRow({ label, description, children, last }: { label: string; description?: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div
      className="flex items-center justify-between px-6 py-4"
      style={{ borderBottom: last ? "none" : "1px solid var(--border)" }}
    >
      <div>
        <p style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{label}</p>
        {description && <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>{description}</p>}
      </div>
      <div className="ml-8 shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="relative w-9 h-5 rounded-full cursor-pointer transition-colors"
      style={{ background: on ? "#6366f1" : "var(--muted)" }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform"
        style={{ transform: on ? "translateX(16px)" : "translateX(0)" }}
      />
    </button>
  );
}

export function SettingsPage({ userName, userEmail }: SettingsPageProps) {
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [apiUrl, setApiUrl] = useState("https://api.caip.example.com");
  const [supabaseUrl, setSupabaseUrl] = useState("https://xxxxx.supabase.co");
  const [notifications, setNotifications] = useState({
    analysisComplete: true,
    analysisFailure: true,
    weeklyDigest: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-8 py-10">
      <div className="mb-8">
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", letterSpacing: "-0.02em" }}>Settings</h1>
        <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 3 }}>Manage your account and platform preferences.</p>
      </div>

      <div className="space-y-10">
        {/* Profile */}
        <Section title="Profile" description="Your account information.">
          <div className="px-6 py-5 space-y-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border outline-none"
                  style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border outline-none"
                  style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
              </div>
            </div>
          </div>
          <div className="px-6 py-3 flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg cursor-pointer transition-colors"
              style={{ fontSize: 13, fontWeight: 500, background: saved ? "#22c55e" : "#6366f1", color: "white" }}
            >
              {saved ? <><CheckCircle2 size={13} /> Saved</> : <><Save size={13} /> Save changes</>}
            </button>
          </div>
        </Section>

        {/* Integration */}
        <Section title="Integrations" description="Backend and Supabase configuration.">
          <div className="px-6 py-5 space-y-4">
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
                CAIP Backend URL
              </label>
              <input
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border outline-none"
                style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)", fontFamily: "var(--font-mono)" }}
              />
              <p style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 4 }}>
                Base URL for <code style={{ fontFamily: "var(--font-mono)" }}>POST /projects/&#123;id&#125;/analyze</code>
              </p>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }} className="block mb-1.5">
                Supabase Project URL
              </label>
              <input
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border outline-none"
                style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)", fontFamily: "var(--font-mono)" }}
              />
            </div>
          </div>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" description="Control when CAIP notifies you.">
          <SettingRow label="Analysis complete" description="Notify when all repositories in a project finish analysis.">
            <Toggle on={notifications.analysisComplete} onChange={() => setNotifications((p) => ({ ...p, analysisComplete: !p.analysisComplete }))} />
          </SettingRow>
          <SettingRow label="Analysis failure" description="Notify when a repository fails during analysis.">
            <Toggle on={notifications.analysisFailure} onChange={() => setNotifications((p) => ({ ...p, analysisFailure: !p.analysisFailure }))} />
          </SettingRow>
          <SettingRow label="Weekly digest" description="A weekly summary of architecture changes across projects." last>
            <Toggle on={notifications.weeklyDigest} onChange={() => setNotifications((p) => ({ ...p, weeklyDigest: !p.weeklyDigest }))} />
          </SettingRow>
        </Section>
      </div>
    </div>
  );
}
