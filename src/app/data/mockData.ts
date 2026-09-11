// ─── Types ────────────────────────────────────────────────────────────────────

export type RepoStatus = "idle" | "ready" | "analyzing" | "done" | "failed";
export type RepoProvider = "github" | "gitlab" | "bitbucket";
export type ProjectStatus = "not_started" | "analyzing" | "done" | "failed";

export interface FileTreeNode {
  name: string;
  type: "dir" | "file";
  children?: FileTreeNode[];
}

export interface RepoResult {
  language: string;
  framework: string;
  fileCount: number;
  dirCount: number;
  linesOfCode: number;
  technologies: string[];
  fileTree: FileTreeNode[];
  summary: string;
}

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  provider: RepoProvider;
  branch: string;
  status: RepoStatus;
  language: string;
  installationId?: string;
  lastAnalyzed?: string;
  result?: RepoResult;
  purpose?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  repositories: Repository[];
  createdAt: string;
  lastAnalyzed?: string;
  businessContext?: Record<string, any>;
  goals?: Record<string, any>;
  constraints?: Record<string, any>;
  compliance?: Record<string, any>;
  availability?: Record<string, any>;
}

// ─── GitHub mock repos for wizard ─────────────────────────────────────────────

export interface GitHubRepo {
  id: number;
  fullName: string;
  name: string;
  language: string;
  private: boolean;
  defaultBranch: string;
  branches: string[];
  updatedAt: string;
}

export const MOCK_GITHUB_REPOS: GitHubRepo[] = [
  { id: 1, fullName: "acme-corp/e-commerce-frontend", name: "e-commerce-frontend", language: "TypeScript", private: false, defaultBranch: "main", branches: ["main", "develop", "feature/auth", "bugfix/header"], updatedAt: "2026-06-12T14:23:00Z" },
  { id: 2, fullName: "acme-corp/e-commerce-backend", name: "e-commerce-backend", language: "Python", private: false, defaultBranch: "main", branches: ["main", "develop", "staging"], updatedAt: "2026-06-13T09:10:00Z" },
  { id: 3, fullName: "acme-corp/payment-service", name: "payment-service", language: "Go", private: true, defaultBranch: "main", branches: ["main", "v1.0.0", "v1.1.0"], updatedAt: "2026-06-11T16:45:00Z" },
  { id: 4, fullName: "acme-corp/notification-service", name: "notification-service", language: "Node.js", private: false, defaultBranch: "main", branches: ["main", "develop"], updatedAt: "2026-06-10T11:30:00Z" },
  { id: 5, fullName: "acme-corp/infra-terraform", name: "infra-terraform", language: "Terraform", private: true, defaultBranch: "main", branches: ["main", "staging", "prod"], updatedAt: "2026-06-09T08:00:00Z" },
  { id: 6, fullName: "acme-corp/analytics-dashboard", name: "analytics-dashboard", language: "TypeScript", private: false, defaultBranch: "develop", branches: ["main", "develop", "feature/charts"], updatedAt: "2026-06-08T20:15:00Z" },
  { id: 7, fullName: "acme-corp/auth-service", name: "auth-service", language: "Go", private: true, defaultBranch: "main", branches: ["main", "develop"], updatedAt: "2026-06-07T13:00:00Z" },
];

// ─── Repo results ─────────────────────────────────────────────────────────────

const BACKEND_RESULT: RepoResult = {
  language: "Python",
  framework: "Django",
  fileCount: 247,
  dirCount: 32,
  linesOfCode: 18340,
  technologies: ["Django", "PostgreSQL", "Redis", "Celery", "Docker", "Nginx", "pytest"],
  fileTree: [
    {
      name: "e-commerce-backend", type: "dir", children: [
        { name: "apps", type: "dir", children: [
          { name: "users", type: "dir", children: [{ name: "models.py", type: "file" }, { name: "views.py", type: "file" }, { name: "serializers.py", type: "file" }] },
          { name: "orders", type: "dir", children: [{ name: "models.py", type: "file" }, { name: "views.py", type: "file" }] },
          { name: "products", type: "dir", children: [{ name: "models.py", type: "file" }, { name: "views.py", type: "file" }] },
        ]},
        { name: "services", type: "dir", children: [
          { name: "payment.py", type: "file" }, { name: "email.py", type: "file" }, { name: "inventory.py", type: "file" },
        ]},
        { name: "api", type: "dir", children: [
          { name: "v1", type: "dir", children: [{ name: "urls.py", type: "file" }, { name: "router.py", type: "file" }] },
          { name: "v2", type: "dir", children: [{ name: "urls.py", type: "file" }] },
        ]},
        { name: "settings", type: "dir", children: [
          { name: "base.py", type: "file" }, { name: "development.py", type: "file" }, { name: "production.py", type: "file" },
        ]},
        { name: "tests", type: "dir", children: [
          { name: "test_orders.py", type: "file" }, { name: "test_users.py", type: "file" }, { name: "test_payments.py", type: "file" },
        ]},
        { name: "manage.py", type: "file" },
        { name: "requirements.txt", type: "file" },
        { name: "Dockerfile", type: "file" },
        { name: "docker-compose.yml", type: "file" },
      ]
    }
  ],
  summary: "A Django-based e-commerce backend responsible for order management, product catalog, and payment processing. Exposes a versioned REST API (v1 & v2) consumed by the frontend. Uses Celery for async task processing (email, inventory sync) and Redis as a message broker and cache layer. PostgreSQL is the primary data store. Services are containerised via Docker and deployed behind Nginx.",
};

const FRONTEND_RESULT: RepoResult = {
  language: "TypeScript",
  framework: "Next.js",
  fileCount: 183,
  dirCount: 24,
  linesOfCode: 12750,
  technologies: ["Next.js", "React", "Tailwind CSS", "TanStack Query", "Zod", "Storybook"],
  fileTree: [
    {
      name: "e-commerce-frontend", type: "dir", children: [
        { name: "app", type: "dir", children: [
          { name: "(auth)", type: "dir", children: [{ name: "login", type: "dir" }, { name: "register", type: "dir" }] },
          { name: "(shop)", type: "dir", children: [{ name: "products", type: "dir" }, { name: "cart", type: "dir" }, { name: "checkout", type: "dir" }] },
          { name: "layout.tsx", type: "file" },
        ]},
        { name: "components", type: "dir", children: [
          { name: "ui", type: "dir", children: [{ name: "Button.tsx", type: "file" }, { name: "Input.tsx", type: "file" }, { name: "Card.tsx", type: "file" }] },
          { name: "shop", type: "dir", children: [{ name: "ProductCard.tsx", type: "file" }, { name: "CartDrawer.tsx", type: "file" }] },
        ]},
        { name: "lib", type: "dir", children: [{ name: "api.ts", type: "file" }, { name: "auth.ts", type: "file" }, { name: "utils.ts", type: "file" }] },
        { name: "public", type: "dir" },
        { name: "tailwind.config.ts", type: "file" },
        { name: "next.config.ts", type: "file" },
        { name: "package.json", type: "file" },
      ]
    }
  ],
  summary: "A Next.js 15 storefront using the App Router. Handles product browsing, cart management, and multi-step checkout. Data fetching is managed with TanStack Query against the backend REST API. Form validation uses Zod + React Hook Form. Tailwind CSS drives styling with a custom design system documented in Storybook.",
};

const PAYMENT_RESULT: RepoResult = {
  language: "Go",
  framework: "gRPC",
  fileCount: 94,
  dirCount: 14,
  linesOfCode: 7820,
  technologies: ["Go", "gRPC", "PostgreSQL", "Stripe", "Docker", "Prometheus"],
  fileTree: [
    {
      name: "payment-service", type: "dir", children: [
        { name: "cmd", type: "dir", children: [{ name: "server", type: "dir", children: [{ name: "main.go", type: "file" }] }] },
        { name: "internal", type: "dir", children: [
          { name: "handler", type: "dir", children: [{ name: "payment.go", type: "file" }, { name: "refund.go", type: "file" }] },
          { name: "service", type: "dir", children: [{ name: "stripe.go", type: "file" }, { name: "processor.go", type: "file" }] },
          { name: "repository", type: "dir", children: [{ name: "postgres.go", type: "file" }] },
        ]},
        { name: "proto", type: "dir", children: [{ name: "payment.proto", type: "file" }] },
        { name: "go.mod", type: "file" },
        { name: "Dockerfile", type: "file" },
      ]
    }
  ],
  summary: "A Go microservice exposing a gRPC interface for payment processing and refunds. Integrates directly with the Stripe API for charge execution and webhook handling. Uses PostgreSQL to persist transaction records. Exposes Prometheus metrics for observability. Designed as an internal service consumed by the Django backend over mTLS.",
};

// ─── Mock projects ─────────────────────────────────────────────────────────────

export const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-1",
    name: "E-Commerce Migration",
    description: "Migration of monolithic e-commerce platform to cloud-native microservices architecture.",
    status: "done",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastAnalyzed: new Date(Date.now() - 3600000 * 2).toISOString(),
    repositories: [
      {
        id: "r1",
        name: "e-commerce-frontend",
        fullName: "acme-corp/e-commerce-frontend",
        provider: "github",
        branch: "main",
        status: "done",
        language: "TypeScript",
        installationId: "inst_abc123",
        lastAnalyzed: new Date(Date.now() - 3600000 * 2).toISOString(),
        result: FRONTEND_RESULT,
      },
      {
        id: "r2",
        name: "e-commerce-backend",
        fullName: "acme-corp/e-commerce-backend",
        provider: "github",
        branch: "main",
        status: "done",
        language: "Python",
        installationId: "inst_abc123",
        lastAnalyzed: new Date(Date.now() - 3600000 * 2).toISOString(),
        result: BACKEND_RESULT,
      },
      {
        id: "r3",
        name: "payment-service",
        fullName: "acme-corp/payment-service",
        provider: "github",
        branch: "main",
        status: "done",
        language: "Go",
        installationId: "inst_abc123",
        lastAnalyzed: new Date(Date.now() - 3600000 * 2).toISOString(),
        result: PAYMENT_RESULT,
      },
    ],
  },
  {
    id: "proj-2",
    name: "Healthcare Platform",
    description: "HIPAA-compliant patient management and telemedicine services.",
    status: "not_started",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    repositories: [
      {
        id: "r4",
        name: "patient-api",
        fullName: "health-org/patient-api",
        provider: "github",
        branch: "main",
        status: "ready",
        language: "Java",
        installationId: "inst_def456",
      },
      {
        id: "r5",
        name: "telehealth-ui",
        fullName: "health-org/telehealth-ui",
        provider: "github",
        branch: "develop",
        status: "ready",
        language: "TypeScript",
        installationId: "inst_def456",
      },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export const LANG_DOT_COLOR: Record<string, string> = {
  TypeScript: "#3178C6",
  typescript: "#3178C6",
  JavaScript: "#F7DF1E",
  javascript: "#F7DF1E",
  Python: "#3776AB",
  python: "#3776AB",
  Go: "#00ADD8",
  go: "#00ADD8",
  Java: "#B07219",
  java: "#B07219",
  Kotlin: "#A97BFF",
  kotlin: "#A97BFF",
  "C#": "#178600",
  csharp: "#178600",
  Rust: "#DEA584",
  rust: "#DEA584",
  PHP: "#4F5D95",
  php: "#4F5D95",
  "C++": "#F34B7D",
  cpp: "#F34B7D",
  C: "#555555",
  c: "#555555",
  
  Scala: "#C22D40",
  scala: "#C22D40",
  Ruby: "#701516",
  ruby: "#701516",
  Elixir: "#6E4A7E",
  elixir: "#6E4A7E",
  Dart: "#00B4AB",
  dart: "#00B4AB",
  "Objective-C": "#438EFF",
  objective_c: "#438EFF",
  "Objective-C++": "#438EFF",
  objective_cpp: "#438EFF",
  Swift: "#F05138",
  swift: "#F05138",
  Zig: "#EC915C",
  zig: "#EC915C",
  Haskell: "#5E5086",
  haskell: "#5E5086",
  OCaml: "#EF7A08",
  ocaml: "#EF7A08",
  "F#": "#B845FC",
  fsharp: "#B845FC",
  
  Bash: "#89E051",
  bash: "#89E051",
  PowerShell: "#012456",
  powershell: "#012456",
  Lua: "#000080",
  lua: "#000080",

  Vue: "#41B883",
  vue: "#41B883",
  Svelte: "#FF3E00",
  svelte: "#FF3E00",

  Terraform: "#7B42BC",
  terraform: "#7B42BC",
  Dockerfile: "#389DCD",
  dockerfile: "#389DCD",
  YAML: "#CB171E",
  yaml: "#CB171E",
  JSON: "#002B36",
  json: "#002B36",
  SQL: "#E38C00",
  sql: "#E38C00",
  Nginx: "#009639",
  nginx: "#009639",
  Helm: "#0F1626",
  helm: "#0F1626",
  "Node.js": "#339933",
  "node.js": "#339933",
};
