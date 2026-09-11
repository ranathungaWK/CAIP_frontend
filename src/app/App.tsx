// MARKER-MAKE-KIT-DISCOVERY-READ
// No @make-kits package present — built with Radix UI primitives, Tailwind v4, lucide-react, @xyflow/react

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { AppShell, AppPage } from "./components/layout/AppShell";
import { AuthPage } from "./components/auth/AuthPage";
import { ResetPasswordPage } from "./components/auth/ResetPasswordPage";
import { AuthCallbackPage } from "./components/auth/AuthCallbackPage";
import { Toaster, toast } from "sonner";
import { Dashboard } from "./components/dashboard/Dashboard";
import { ProjectDashboard, ProjectTab } from "./components/project/ProjectDashboard";
import { SettingsPage } from "./components/settings/SettingsPage";
import { LandingPage } from "./components/home/LandingPage";
import { Project, ProjectStatus } from "./data/mockData";
import { fetchApi } from "./utils/api";

interface AuthUser {
  name: string;
  email: string;
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPage] = useState<AppPage>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          name: session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User",
          email: session.user.email || ""
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          name: session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User",
          email: session.user.email || ""
        });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      setProjectsLoading(true);
      fetchApi("/api/projects/")
        .then(data => {
          if (Array.isArray(data)) {
            // Map backend snake_case to frontend camelCase if needed,
            // assuming DRF returns created_at etc, map to frontend Project shape
            const fetchedProjects = data.map((p: any) => {
              const repos = p.repository_data || [];
              let status: ProjectStatus = "not_started";
              
              if (repos.length > 0) {
                const statuses = repos.map((r: any) => r.status);
                if (statuses.some((s: string) => s === "analyzing")) {
                  status = "analyzing";
                } else if (statuses.some((s: string) => s === "done")) {
                  status = "done";
                } else if (statuses.some((s: string) => s === "failed")) {
                  status = "failed";
                }
              }

              return {
                ...p,
                createdAt: p.created_at,
                status,
                repositories: repos,
                businessContext: p.business_context,
                goals: p.goals,
                constraints: p.constraints,
                compliance: p.compliance,
                availability: p.availability
              };
            });
            setProjects(fetchedProjects);

            const params = new URLSearchParams(window.location.search);
            if (params.get("github_installed") === "true") {
              const savedProjectId = localStorage.getItem("caip_installing_project");
              if (savedProjectId) {
                const project = fetchedProjects.find((p: Project) => p.id === savedProjectId);
                if (project) {
                  setActiveProject(project);
                  setPage("project-repositories");
                }
                localStorage.removeItem("caip_installing_project");
              }
            }
          }
        })
        .catch(err => console.error("Error fetching projects:", err))
        .finally(() => setProjectsLoading(false));
    } else if (user === null && !authLoading) {
      setProjectsLoading(false);
    }
  }, [user, authLoading]);

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (window.location.pathname === "/auth/callback") {
    return <AuthCallbackPage />;
  }

  if (window.location.pathname === "/reset-password") {
    return <ResetPasswordPage />;
  }

  if (authLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: "#0c0c0e" }}>
        <span className="w-8 h-8 border-4 border-[#6366f1]/30 border-t-[#6366f1] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    if (window.location.pathname === "/") {
      return <LandingPage />;
    }
    return (
      <AuthPage onLogin={(email, name) => setUser({ email, name })} />
    );
  }

  // ── Derived state ─────────────────────────────────────────────────────────
  const activeTab: ProjectTab = 
    page === "project-inputs" ? "inputs" :
    page === "project-repositories" ? "repositories" :
    page === "project-analysis" ? "analysis" :
    page === "project-knowledge" ? "knowledge" :
    "results";

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleNavigate = (targetPage: AppPage) => {
    if (targetPage.startsWith("project-") && !activeProject) {
      setPage("dashboard");
      return;
    }
    setPage(targetPage);
  };

  const openProject = (project: Project, tab: "project-inputs" | "project-repositories" | "project-analysis" | "project-knowledge" | "project-results") => {
    // Sync active project with current projects list
    const latest = projects.find((p) => p.id === project.id) ?? project;
    setActiveProject(latest);
    setPage(tab);
  };

  const handleCreateProject = async (name: string, description: string) => {
    try {
      const data = await fetchApi("/api/projects/", {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      const newProject: Project = {
        ...data,
        createdAt: data.created_at,
        status: "not_started",
        repositories: data.repository_data || [],
        businessContext: data.business_context,
        goals: data.goals,
        constraints: data.constraints,
        compliance: data.compliance,
        availability: data.availability
      };
      setProjects((prev) => [newProject, ...prev]);
      setActiveProject(newProject);
      setPage("project-inputs");
      toast.success("Project created successfully");
    } catch (err) {
      console.error("Error creating project:", err);
      toast.error("Failed to create project");
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await fetchApi(`/api/projects/${id}/`, { method: "DELETE" });
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProject?.id === id) {
        setActiveProject(null);
        setPage("dashboard");
      }
      toast.success("Project deleted");
    } catch (err) {
      console.error("Error deleting project:", err);
      toast.error("Failed to delete project");
    }
  };

  const handleUpdateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setActiveProject(updated);
  };

  const handleTabChange = (tab: ProjectTab) => {
    setPage(
      tab === "inputs" ? "project-inputs" :
      tab === "repositories" ? "project-repositories" :
      tab === "analysis" ? "project-analysis" :
      tab === "knowledge" ? "project-knowledge" :
      "project-results"
    );
  };

  // ── Layout ────────────────────────────────────────────────────────────────
  return (
    <>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--card)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
            fontSize: '13px',
          },
          className: 'shadow-xl'
        }}
      />
      <AppShell
      page={page}
      onNavigate={handleNavigate}
      activeProject={activeProject}
      onLogout={async () => {
        await supabase.auth.signOut();
        // State updates will be handled by onAuthStateChange, but we can proactively clear the local state
        setActiveProject(null);
        setPage("dashboard");
      }}
      userName={user.name}
      userEmail={user.email}
    >
      {/* Dashboard */}
      {page === "dashboard" && (
        <Dashboard
          projects={projects}
          isLoading={projectsLoading}
          onOpenProject={openProject}
          onCreateProject={handleCreateProject}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {/* Project workspace */}
      {page.startsWith("project-") && activeProject && (
        <ProjectDashboard
          key={activeProject.id}
          project={activeProject}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onUpdateProject={handleUpdateProject}
        />
      )}

      {/* Settings */}
      {page === "settings" && (
        <SettingsPage userName={user.name} userEmail={user.email} />
      )}
    </AppShell>
    </>
  );
}
