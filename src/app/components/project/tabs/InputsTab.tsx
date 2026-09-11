import { useState, useRef, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { Project } from "../../../data/mockData";
import { Save, FileUp, Shield, Server, FileText, Target, AlertTriangle, FileCheck, X, Loader2, Info, ChevronDown, Check } from "lucide-react";
import { fetchApi } from "../../../utils/api";
import { toast } from "sonner";
import { supabase } from "../../../../lib/supabase";

interface CategoryGuide {
  description: string;
  supportedFormats: string[];
  extract: string[];
  include: string[];
  avoid: string[];
  templatePreview: string;
  maxFiles?: number;
  maxSizeMb?: number;
  pageLimit?: number;
}

const CATEGORY_GUIDES: Record<string, CategoryGuide> = {
  business_document: {
    description: "Upload documents describing business objectives, operational priorities, business processes, growth strategy, and organizational goals.",
    supportedFormats: [".pdf"],
    maxFiles: 1,
    maxSizeMb: 10,
    pageLimit: 5,
    extract: [
      "Business Objectives",
      "Business Priorities",
      "Critical Business Processes",
      "Growth Strategy",
      "Expansion Plans",
      "Operational Workflows",
      "Business Risks",
      "Migration Drivers",
      "Organizational Constraints"
    ],
    include: [
      "Business goals & strategy",
      "Critical business processes",
      "Operational workflows",
      "Expansion/scaling plans",
      "Identified business risks",
      "Revenue-critical operations",
      "Strategic roadmap initiatives",
      "Migration motivations & drivers"
    ],
    avoid: [
      "Current user counts (collected via form)",
      "Budget values (collected via form)",
      "Compliance frameworks selections (collected via checklist)",
      "SLA/RTO/RPO targets (collected via availability form)"
    ],
    templatePreview: `# Business Context Template

## Project Name
[Insert Project Name]

## Business Objectives
- Objective 1: [Describe business goal]
- Objective 2: [Describe business goal]

## Critical Business Processes
- Process A: [Describe workflow]
- Process B: [Describe workflow]

## Operational Workflows
[Details about day-to-day operations and team roles]

## Growth Strategy & Expansion Plans
[Describe strategic expansion plans, target user growth, regional expansions]

## Business Risks & Mitigation Drivers
[Identify revenue risks, system modernization motivations, or key drivers]

## Organizational Constraints
[Specify any human resource, team capability, or timeline constraints]`
  },
  compliance_document: {
    description: "Upload documents describing compliance obligations, governance requirements, security policies, and risk management requirements.",
    supportedFormats: [".pdf"],
    maxFiles: 1,
    maxSizeMb: 10,
    pageLimit: 5,
    extract: [
      "Compliance Frameworks",
      "Data Residency Requirements",
      "Security Requirements",
      "Encryption Requirements",
      "Retention Requirements",
      "Governance Constraints",
      "Audit Requirements",
      "Risk Controls"
    ],
    include: [
      "GDPR and HIPAA obligations",
      "PCI-DSS audit requirements",
      "Data residency and sovereignty constraints",
      "Symmetric/Asymmetric encryption standards",
      "Data retention and purging policies",
      "Identity & Access Control (IAM) policies",
      "Security audit obligations",
      "System risk control policies"
    ],
    avoid: [
      "Specific server ports configurations",
      "IAM user credentials or secrets",
      "Third-party system security credentials",
      "Code-level vulnerability reports"
    ],
    templatePreview: `# Compliance & Security Template

## Compliance Requirements
- Applicable Frameworks: [GDPR / HIPAA / PCI-DSS / SOC2]
- Regulatory Constraints: [Details of compliance obligations]

## Security Requirements & IAM Policies
[Describe access control requirements, authentication standards, role separation]

## Data Residency Requirements
[Specify region restrictions, cross-border data transfer policies]

## Encryption Standards
- Data at Rest: [Encryption requirements, key rotation policies]
- Data in Transit: [TLS requirements, cipher restrictions]

## Data Retention & Deletion Policies
[Data retention periods, automated purging and backup rules]

## Audit & Risk Controls
[Describe logging details required for audits, disaster recovery, risk controls]`
  },
  architecture_document: {
    description: "Upload documents describing important architectural decisions, technical constraints, business workflows, integration requirements, and non-functional requirements. (Not for system diagrams — CAIP auto-discovers actual topology.)",
    supportedFormats: [".pdf"],
    maxFiles: 1,
    maxSizeMb: 10,
    pageLimit: 5,
    extract: [
      "Architectural Decisions",
      "Technical Constraints",
      "Technology Restrictions",
      "Integration Constraints",
      "Business Workflows",
      "Operational Requirements",
      "Non-Functional Requirements",
      "Migration Considerations"
    ],
    include: [
      "Technology decisions and tradeoffs (ADRs)",
      "Technical constraints (e.g. remain on AWS, avoid Kubernetes)",
      "Integration requirements (e.g. connect to SAP)",
      "Non-functional performance SLA / latency objectives",
      "Scalability, reliability, and failover design criteria",
      "Technology / vendor / licensing restrictions",
      "Modernization / migration architectural guidelines"
    ],
    avoid: [
      "AWS/GCP infrastructure architecture diagrams",
      "Kubernetes deployment/network topology diagrams",
      "Service dependency or data flow diagrams",
      "Database schema diagrams"
    ],
    templatePreview: `# Architecture Decisions & Constraints Template

## Architectural Decisions (ADRs)
- Decision: [e.g., Use PostgreSQL because strong consistency is required]
- Trade-offs: [Describe alternatives and reasoning]

## Technical Constraints & Technology Choices
- Constraints: [e.g., Must deploy on AWS, avoid Kubernetes due to team capability]
- Allowed/Restricted Tech: [Detail specific tools or vendor requirements]

## Integration & API Requirements
[Integration guidelines for third-party systems like SAP, internal service boundaries]

## Operational & Reliability Requirements
[Non-functional parameters: zero-downtime deployments, failover criteria, recovery, caching]

## Performance & Scalability Objectives
[Latency limits, concurrent request limits, vertical/horizontal scaling bounds]`
  },
  iac_artifact: {
    description: "Upload infrastructure provisioning definitions. CAIP will automatically discover cloud resources, databases, storage, load balancers, and security configuration.",
    supportedFormats: [".tf", ".tfvars", ".yaml", ".yml", ".json"],
    maxFiles: 20,
    maxSizeMb: 5,
    extract: [
      "Cloud Resources",
      "Databases",
      "Storage Resources",
      "Networking",
      "Load Balancers",
      "IAM Resources",
      "Security Groups",
      "Infrastructure Dependencies"
    ],
    include: [
      "Terraform configuration files (.tf, .tfvars)",
      "CloudFormation templates (.yaml, .yml, .json)",
      "Pulumi program definitions",
      "Bicep infrastructure definitions"
    ],
    avoid: [
      "Production passwords, SSH keys, or cloud platform access credentials",
      "Local developer configuration scripts"
    ],
    templatePreview: `# Infrastructure as Code (IaC) Guide

CAIP analyzes infrastructure definitions directly. No text document is needed.
Supported extensions: .tf, .tfvars, .yaml, .yml, .json

Example files to upload:
- main.tf
- variables.tf
- outputs.tf
- network.tf
- database.tf`
  },
  kubernetes_artifact: {
    description: "Upload Kubernetes deployment definitions. CAIP will discover cluster topology, service configurations, scaling policies, resource allocations, and network ingress rules.",
    supportedFormats: [".yaml", ".yml"],
    maxFiles: 50,
    maxSizeMb: 2,
    extract: [
      "Deployments",
      "Services",
      "Ingress Resources",
      "ConfigMaps",
      "Secrets (metadata only)",
      "Scaling Policies",
      "Resource Allocations",
      "Cluster Topology"
    ],
    include: [
      "Kubernetes manifest files",
      "Helm charts configurations",
      "Helm values files"
    ],
    avoid: [
      "Production API secrets, credential files, or active Kubeconfig access files"
    ],
    templatePreview: `# Kubernetes Configuration Guide

CAIP analyzes deployment structure and cluster routing configurations.
Supported extensions: .yaml, .yml

Example files to upload:
- frontend-deployment.yaml
- checkout-service.yaml
- ingress.yaml
- values.yaml`
  },
  container_artifact: {
    description: "Upload container build and runtime definitions. CAIP will discover container images, dependencies, environment variable structures, ports, and networking/links.",
    supportedFormats: ["Dockerfile", "docker-compose.yml", "docker-compose.yaml", "Dockerfile.*"],
    maxFiles: 20,
    maxSizeMb: 1,
    extract: [
      "Container Images",
      "Runtime Dependencies",
      "Ports",
      "Environment Variables",
      "Build Dependencies",
      "Service Relationships",
      "Container Networking"
    ],
    include: [
      "Dockerfile definitions",
      "Docker Compose configuration files"
    ],
    avoid: [
      "Production environment secrets (.env files)",
      "Container registry passwords"
    ],
    templatePreview: `# Containerization Configuration Guide

CAIP analyzes container and multi-service compose topologies.
Supported filenames: Dockerfile, docker-compose.yml, docker-compose.yaml, Dockerfile.*

Example files to upload:
- Dockerfile
- docker-compose.yml
- Dockerfile.api
- Dockerfile.frontend`
  }
};

const getTemplateUrl = (category: string) => {
  const fileMap: Record<string, string> = {
    business_document: "business_context_template.pdf",
    compliance_document: "compliance_security_template.pdf",
    architecture_document: "architecture_decisions_constraints_template.pdf"
  };
  const fileName = fileMap[category] || "business_context_template.pdf";
  const { data } = supabase.storage.from("templates").getPublicUrl(fileName);
  return data.publicUrl;
};

interface InputsTabProps {
  project: Project;
  onUpdateProject: (updated: Project) => void;
}

export function InputsTab({ project, onUpdateProject }: InputsTabProps) {
  const [saving, setSaving] = useState(false);
  const [activeGuideCategory, setActiveGuideCategory] = useState<string | null>(null);
  
  // Local state for forms
  const [businessContext, setBusinessContext] = useState<any>(project.businessContext || {});
  const [goals, setGoals] = useState<any>(project.goals || {});
  const [constraints, setConstraints] = useState<any>(project.constraints || {});
  const [compliance, setCompliance] = useState<any>(project.compliance || {});
  const [availability, setAvailability] = useState<any>(project.availability || {});
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const fetchArtifacts = async () => {
    try {
      const data = await fetchApi(`/api/artifacts/`);
      setArtifacts(data.filter((a: any) => a.project === project.id));
    } catch (err) {
      console.error("Failed to fetch artifacts", err);
    }
  };

  useEffect(() => {
    fetchArtifacts();
  }, [project.id]);

  const handleSave = async () => {
    // Sanitization & Validation logic
    const sanitizeString = (str: string): string => {
      if (!str) return "";
      return str.replace(/<[^>]*>?/gm, "").trim();
    };

    const validateExpectedUsers = (val: string): boolean => {
      if (!val) return true;
      const sanitized = sanitizeString(val);
      if (sanitized !== val) return false;
      const numberRegex = /^[0-9,]+(\s*[kKmMbB]?(users|people)?)?$/;
      return numberRegex.test(sanitized.replace(/\s+/g, ''));
    };

    const validateBudget = (val: string): boolean => {
      if (!val) return true;
      const sanitized = sanitizeString(val);
      if (sanitized !== val) return false;
      const budgetRegex = /^[0-9a-zA-Z\s$,./\-\+kKmM]+$/;
      return budgetRegex.test(sanitized);
    };

    const validateSla = (val: string): boolean => {
      if (!val) return true;
      const sanitized = sanitizeString(val);
      if (sanitized !== val) return false;
      const slaRegex = /^([0-9]+(?:\.[0-9]+)?)\s*%?$/;
      const match = sanitized.match(slaRegex);
      if (!match) return false;
      const pct = parseFloat(match[1]);
      return pct >= 0 && pct <= 100;
    };

    const validateDuration = (val: string): boolean => {
      if (!val) return true;
      const sanitized = sanitizeString(val);
      if (sanitized !== val) return false;
      const durationRegex = /^[0-9a-zA-Z\s\-\+]+$/;
      return durationRegex.test(sanitized);
    };

    const newErrors: Record<string, boolean> = {};
    if (!validateExpectedUsers(businessContext.expectedUsers)) {
      newErrors.expectedUsers = true;
    }
    if (!validateBudget(constraints.budget)) {
      newErrors.budget = true;
    }
    if (!validateSla(availability.sla)) {
      newErrors.sla = true;
    }
    if (!validateDuration(availability.rto)) {
      newErrors.rto = true;
    }
    if (!validateDuration(availability.rpo)) {
      newErrors.rpo = true;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Save failed: Please correct the fields marked in red.", {
        style: {
          background: "#fee2e2",
          color: "#b91c1c",
          borderColor: "#fca5a5"
        }
      });
      return;
    }

    setSaving(true);
    try {
      const updated = await fetchApi(`/api/projects/${project.id}/`, {
        method: "PUT",
        body: JSON.stringify({
          name: project.name,
          description: project.description,
          business_context: businessContext,
          goals,
          constraints,
          compliance,
          availability,
        }),
      });

      onUpdateProject({
        ...project,
        businessContext: updated.business_context,
        goals: updated.goals,
        constraints: updated.constraints,
        compliance: updated.compliance,
        availability: updated.availability,
      });
      toast.success("Configuration saved successfully");
    } catch (err) {
      console.error("Failed to save project inputs:", err);
      toast.error("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleJsonChange = (setter: any, key: string, value: any) => {
    setter((prev: any) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: false }));
  };

  return (
    <div className="flex flex-col h-full bg-[var(--background)]">
      <div className="p-8 pb-4 shrink-0 border-b flex justify-between items-center" style={{ borderColor: "var(--border)" }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: "var(--foreground)" }}>Inputs & Artifacts Configuration</h2>
          <p style={{ fontSize: 13, color: "var(--muted-foreground)", marginTop: 4 }}>
            Configure business context, goals, constraints, and upload structural artifacts.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg cursor-pointer transition-colors"
          style={{ fontSize: 13, fontWeight: 500, background: "#6366f1", color: "white", opacity: saving ? 0.7 : 1 }}
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        {/* Document Upload Section */}
        <section className="bg-[var(--card)] border rounded-xl overflow-hidden" style={{ borderColor: "var(--border)" }}>
          <div className="px-6 py-4 border-b bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
            <h3 className="flex items-center gap-2" style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
              <FileUp size={16} className="text-[#6366f1]" /> Project Documents
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>Upload organizational and business context documents straight to project storage.</p>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <UploadCard 
              projectId={project.id} 
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'business_document')} 
              onUpdate={fetchArtifacts} 
              category="business_document" 
              title="Business Documents" 
              icon={<FileText size={20} />} 
              desc="BRDs, PRDs, Budgets" 
              onOpenGuide={() => setActiveGuideCategory("business_document")} 
              maxDocs={1}
            />
            <UploadCard 
              projectId={project.id} 
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'compliance_document')} 
              onUpdate={fetchArtifacts} 
              category="compliance_document" 
              title="Compliance & Security" 
              icon={<Shield size={20} />} 
              desc="Audit Reports, SOC2, Risk Reports" 
              onOpenGuide={() => setActiveGuideCategory("compliance_document")} 
              maxDocs={1}
            />
            <UploadCard 
              projectId={project.id} 
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'architecture_document')} 
              onUpdate={fetchArtifacts} 
              category="architecture_document" 
              title="Architecture Documents" 
              icon={<Target size={20} />} 
              desc="System Design, ADRs, Runbooks" 
              onOpenGuide={() => setActiveGuideCategory("architecture_document")} 
              maxDocs={1}
            />
          </div>
        </section>
 
        {/* Infrastructure Artifacts Section */}
        <section className="bg-[var(--card)] border rounded-xl overflow-hidden shadow-sm" style={{ borderColor: "var(--border)" }}>
          <div className="px-6 py-5 border-b bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
            <h3 className="flex items-center gap-2" style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
              <Server size={16} className="text-[#10b981]" /> Infrastructure Artifacts
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 4, lineHeight: 1.5 }}>
              Upload machine-readable infrastructure definitions. CAIP will automatically analyze uploaded artifacts and discover infrastructure topology, deployment architecture, cloud resources, and runtime configurations.
            </p>
          </div>
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <InfrastructureUploadCard
              projectId={project.id}
              category="iac_artifact"
              title="Infrastructure as Code (IaC)"
              icon={<Server size={18} />}
              description="Upload infrastructure provisioning definitions."
              discoveries={[
                "Cloud Resources", "Databases", "Storage Resources", "Networking", 
                "Load Balancers", "IAM Resources", "Security Groups", "Dependencies"
              ]}
              supportedExtensions={[".tf", ".tfvars", ".yaml", ".yml", ".json"]}
              fileLimitText="Max 20 Files • Up to 5 MB per file"
              maxFiles={20}
              maxSizeMb={5}
              exampleFiles={["main.tf", "variables.tf", "outputs.tf", "network.tf", "database.tf"]}
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'iac_artifact')}
              onUpdate={fetchArtifacts}
              onOpenGuide={() => setActiveGuideCategory("iac_artifact")}
            />
            <InfrastructureUploadCard
              projectId={project.id}
              category="kubernetes_artifact"
              title="Kubernetes Configuration"
              icon={<Server size={18} />}
              description="Upload Kubernetes deployment definitions."
              discoveries={[
                "Deployments", "Services", "Ingress", "ConfigMaps", 
                "Secrets (metadata)", "Scaling Policies", "Allocations", "Topology"
              ]}
              supportedExtensions={[".yaml", ".yml"]}
              fileLimitText="Max 50 Files • Up to 2 MB per file"
              maxFiles={50}
              maxSizeMb={2}
              exampleFiles={["frontend-deployment.yaml", "checkout-service.yaml", "ingress.yaml", "values.yaml"]}
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'kubernetes_artifact')}
              onUpdate={fetchArtifacts}
              onOpenGuide={() => setActiveGuideCategory("kubernetes_artifact")}
            />
            <InfrastructureUploadCard
              projectId={project.id}
              category="container_artifact"
              title="Containerization Configuration"
              icon={<Server size={18} />}
              description="Upload container build and runtime definitions."
              discoveries={[
                "Container Images", "Runtime Deps", "Ports", "Environment Vars", 
                "Build Deps", "Service Links", "Container Networking"
              ]}
              supportedExtensions={["Dockerfile", "docker-compose.yml", "docker-compose.yaml"]}
              fileLimitText="Max 20 Files • Up to 1 MB per file"
              maxFiles={20}
              maxSizeMb={1}
              exampleFiles={["Dockerfile", "docker-compose.yml", "Dockerfile.api", "Dockerfile.frontend"]}
              existingArtifacts={artifacts.filter(a => a.artifact_type === 'container_artifact')}
              onUpdate={fetchArtifacts}
              onOpenGuide={() => setActiveGuideCategory("container_artifact")}
            />
          </div>
        </section>
        {/* Structured Inputs Section */}
        <section className="bg-[var(--card)] border rounded-xl overflow-hidden" style={{ borderColor: "var(--border)" }}>
          <div className="px-6 py-4 border-b bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
            <h3 className="flex items-center gap-2" style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
              <Target size={16} className="text-[#8b5cf6]" /> Structured Knowledge Inputs
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>Provide context that cannot be extracted from source code.</p>
          </div>
          <div className="p-6 space-y-6">
            
            {/* Business Context */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 12 }}>Business Context</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-5">
                <InputField label="Expected Users" placeholder="e.g. 500,000" value={businessContext.expectedUsers || ""} onChange={(e) => handleJsonChange(setBusinessContext, "expectedUsers", e.target.value)} hasError={errors.expectedUsers} />
                <SelectField label="Growth Rate" value={businessContext.growthRate || ""} onChange={(e) => handleJsonChange(setBusinessContext, "growthRate", e.target.value)} options={[
                  { label: "0-10% YoY (Stable)", value: "stable" },
                  { label: "10-50% YoY (Growing)", value: "growing" },
                  { label: "50%+ YoY (Hypergrowth)", value: "hypergrowth" }
                ]} />
                <MultiSelectField
                  label="Regions"
                  selectedValues={Array.isArray(businessContext.regions) ? businessContext.regions : businessContext.regions ? [businessContext.regions] : []}
                  onChange={(vals) => handleJsonChange(setBusinessContext, "regions", vals)}
                  options={[
                    { label: "US-East", value: "us-east" },
                    { label: "US-West", value: "us-west" },
                    { label: "Europe (EU)", value: "eu" },
                    { label: "Asia Pacific (APAC)", value: "apac" },
                    { label: "Multi-Region / Global", value: "global" }
                  ]}
                />
              </div>

              {/* Business Criticality Section */}
              <div className="mt-6">
                <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }} className="block mb-2.5">
                  Business Criticality
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {([
                    {
                      value: "tier1",
                      title: "Tier 1 - Mission Critical",
                      desc: "Customer-facing or revenue-generating systems"
                    },
                    {
                      value: "tier2",
                      title: "Tier 2 - Important",
                      desc: "Operationally important but not business-stopping"
                    },
                    {
                      value: "tier3",
                      title: "Tier 3 - Internal / Non-Critical",
                      desc: "Internal systems with low business impact"
                    }
                  ] as const).map((t) => {
                    const isSelected = businessContext.criticality === t.value;
                    return (
                      <div
                        key={t.value}
                        onClick={() => handleJsonChange(setBusinessContext, "criticality", t.value)}
                        className="flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer select-none group"
                        style={{
                          borderColor: isSelected ? "#6366f1" : "var(--border)",
                          background: isSelected ? "rgba(99,102,241,0.03)" : "var(--card)",
                        }}
                      >
                        {/* Custom Radio Button */}
                        <div
                          className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                          style={{
                            borderColor: isSelected ? "#6366f1" : "var(--border)",
                          }}
                        >
                          {isSelected && (
                            <div className="w-2 h-2 rounded-full" style={{ background: "#6366f1" }} />
                          )}
                        </div>

                        {/* Text */}
                        <div className="flex flex-col gap-1">
                          <span style={{ fontSize: 13, fontWeight: 600, color: isSelected ? "#6366f1" : "var(--foreground)" }} className="transition-colors">
                            {t.title}
                          </span>
                          <span style={{ fontSize: 11, color: "var(--muted-foreground)", lineHeight: 1.4 }}>
                            {t.desc}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* CAIP Explanatory Banner */}
                <div 
                  className="mt-3.5 flex items-start gap-2.5 p-3 rounded-lg border border-dashed"
                  style={{ borderColor: "var(--border)", background: "var(--accent)" }}
                >
                  <Info size={14} className="text-[#6366f1] shrink-0 mt-0.5" />
                  <p style={{ fontSize: 11, color: "var(--muted-foreground)", lineHeight: 1.4 }}>
                    This helps CAIP recommend appropriate availability, disaster recovery, and infrastructure strategies.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-dashed my-6" style={{ borderColor: "var(--border)" }} />

            {/* Goals */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 12 }}>Primary Goals</h4>
              <div className="grid grid-cols-2 gap-4">
                <CheckboxField label="Reduce Cost" checked={goals.reduceCost || false} onChange={(e) => handleJsonChange(setGoals, "reduceCost", e.target.checked)} />
                <CheckboxField label="Improve Scalability" checked={goals.improveScalability || false} onChange={(e) => handleJsonChange(setGoals, "improveScalability", e.target.checked)} />
                <CheckboxField label="Improve Reliability" checked={goals.improveReliability || false} onChange={(e) => handleJsonChange(setGoals, "improveReliability", e.target.checked)} />
                <CheckboxField label="Cloud Migration" checked={goals.cloudMigration || false} onChange={(e) => handleJsonChange(setGoals, "cloudMigration", e.target.checked)} />
              </div>
            </div>

            <div className="border-t border-dashed my-6" style={{ borderColor: "var(--border)" }} />

            {/* Constraints */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 12 }}>Constraints & Compliance</h4>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Budget Limits" placeholder="e.g. $5k / month" value={constraints.budget || ""} onChange={(e) => handleJsonChange(setConstraints, "budget", e.target.value)} hasError={errors.budget} />
                <SelectField label="Preferred Cloud" value={constraints.preferredCloud || ""} onChange={(e) => handleJsonChange(setConstraints, "preferredCloud", e.target.value)} options={[
                  { label: "AWS", value: "aws" },
                  { label: "Google Cloud (GCP)", value: "gcp" },
                  { label: "Microsoft Azure", value: "azure" },
                  { label: "On-Premises", value: "onprem" },
                  { label: "Cloud Agnostic", value: "agnostic" }
                ]} />
                <CheckboxField label="GDPR Required" checked={compliance.gdpr || false} onChange={(e) => handleJsonChange(setCompliance, "gdpr", e.target.checked)} />
                <CheckboxField label="HIPAA Required" checked={compliance.hipaa || false} onChange={(e) => handleJsonChange(setCompliance, "hipaa", e.target.checked)} />
                <CheckboxField label="SOC2 Required" checked={compliance.soc2 || false} onChange={(e) => handleJsonChange(setCompliance, "soc2", e.target.checked)} />
                <CheckboxField label="PCI-DSS Required" checked={compliance.pci || false} onChange={(e) => handleJsonChange(setCompliance, "pci", e.target.checked)} />
              </div>
            </div>

            <div className="border-t border-dashed my-6" style={{ borderColor: "var(--border)" }} />

            {/* Availability */}
            <div>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", marginBottom: 12 }}>Availability Requirements</h4>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="SLA Targets" placeholder="e.g. 99.99%" value={availability.sla || ""} onChange={(e) => handleJsonChange(setAvailability, "sla", e.target.value)} hasError={errors.sla} />
                <InputField label="Recovery Time Objective (RTO)" placeholder="e.g. 4 hours" value={availability.rto || ""} onChange={(e) => handleJsonChange(setAvailability, "rto", e.target.value)} hasError={errors.rto} />
                <InputField label="Recovery Point Objective (RPO)" placeholder="e.g. 15 minutes" value={availability.rpo || ""} onChange={(e) => handleJsonChange(setAvailability, "rpo", e.target.value)} hasError={errors.rpo} />
              </div>
            </div>

          </div>
        </section>

      </div>

      {activeGuideCategory && (
        <GuidelinesModal
          category={activeGuideCategory}
          onClose={() => setActiveGuideCategory(null)}
        />
      )}
    </div>
  );
}

function GuidelinesModal({ category, onClose }: { category: string; onClose: () => void }) {
  const guide = CATEGORY_GUIDES[category];
  if (!guide) return null;

  const templateUrl = getTemplateUrl(category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
      style={{ background: "rgba(9, 9, 11, 0.6)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] rounded-2xl border shadow-2xl overflow-hidden flex flex-col animate-scale-in"
        style={{ background: "var(--card)", borderColor: "var(--border)", maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>
              {category === "business_document" ? "Business Context Guidelines" :
               category === "compliance_document" ? "Compliance & Security Guidelines" :
               category === "architecture_document" ? "Architecture Decisions Guidelines" :
               category === "iac_artifact" ? "Infrastructure as Code Guidelines" :
               category === "kubernetes_artifact" ? "Kubernetes Configuration Guidelines" :
               category === "container_artifact" ? "Containerization Configuration Guidelines" :
               "Infrastructure Artifacts Guidelines"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>
              Optimize CAIP's knowledge extraction by providing the right context.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--accent)] cursor-pointer transition-colors">
            <X size={16} className="text-[var(--muted-foreground)]" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-1.5">Description</h4>
            <p style={{ fontSize: 13, color: "var(--foreground)", lineHeight: 1.5 }}>{guide.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-1.5">Supported File Formats</h4>
              <div className="flex flex-wrap gap-1.5">
                {guide.supportedFormats.map((format, idx) => (
                  <code key={idx} style={{ fontSize: 11, background: "var(--accent)", color: "var(--foreground)", borderColor: "var(--border)" }} className="px-2 py-0.5 rounded border font-mono">
                    {format}
                  </code>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {guide.maxFiles && (
                <div>
                  <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-0.5">Max File Count</h4>
                  <p style={{ fontSize: 12, color: "var(--foreground)" }}>{guide.maxFiles} file{guide.maxFiles > 1 ? 's' : ''}</p>
                </div>
              )}
              {guide.maxSizeMb && (
                <div>
                  <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-0.5">Max File Size</h4>
                  <p style={{ fontSize: 12, color: "var(--foreground)" }}>{guide.maxSizeMb} MB per file</p>
                </div>
              )}
              {guide.pageLimit && (
                <div>
                  <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-0.5">Page Limit</h4>
                  <p style={{ fontSize: 12, color: "var(--foreground)" }}>Max {guide.pageLimit} pages per PDF</p>
                </div>
              )}
            </div>
          </div>

          {guide.templatePreview && (
            <div>
              <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-2">
                {['iac_artifact', 'kubernetes_artifact', 'container_artifact'].includes(category) ? "Example File Structure" : "Template Structure"}
              </h4>
              <pre style={{ fontSize: 11, background: "var(--background)", borderColor: "var(--border)", color: "var(--foreground)" }} className="p-3 rounded-lg border font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[160px]">
                {guide.templatePreview}
              </pre>
            </div>
          )}

          <div>
            <h4 style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.05em" }} className="mb-2">What CAIP Will Extract</h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {guide.extract.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[12px]" style={{ color: "var(--foreground)" }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#6366f1" }} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-1">
            <div className="p-4 rounded-xl border border-green-500/20" style={{ background: "rgba(34,197,94,0.03)" }}>
              <h5 className="flex items-center gap-1.5 text-green-500 font-semibold mb-2" style={{ fontSize: 12 }}>
                <FileCheck size={14} /> What Should This Document Contain
              </h5>
              <ul className="space-y-1.5">
                {guide.include.map((item) => (
                  <li key={item} className="text-[12px] flex items-start gap-1.5" style={{ color: "var(--foreground)", lineHeight: 1.4 }}>
                    <span className="text-green-500 mt-0.5 font-semibold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {guide.avoid.length > 0 && (
              <div className="p-4 rounded-xl border border-red-500/20" style={{ background: "rgba(239,68,68,0.03)" }}>
                <h5 className="flex items-center gap-1.5 text-red-500 font-semibold mb-2" style={{ fontSize: 12 }}>
                  <AlertTriangle size={14} /> Avoid Including
                </h5>
                <ul className="space-y-1.5">
                  {guide.avoid.map((item) => (
                     <li key={item} className="text-[12px] flex items-start gap-1.5" style={{ color: "var(--foreground)", lineHeight: 1.4 }}>
                      <span className="text-red-500 mt-0.5 font-semibold">✗</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-end gap-2.5 bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border cursor-pointer hover:bg-[var(--card)] transition-colors text-[13px] font-medium"
            style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
          >
            Close
          </button>
          {['business_document', 'compliance_document', 'architecture_document'].includes(category) ? (
            <a
              href={templateUrl}
              download={`${category.replace('_document', '')}_template.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-white transition-all cursor-pointer shadow-sm hover:shadow-md hover:bg-[#5053e3] text-[13px] font-medium"
              style={{ background: "#6366f1" }}
            >
              <FileUp size={14} className="rotate-180" /> Download PDF Template
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function UploadCard({ 
  projectId, 
  title, 
  icon, 
  desc, 
  category, 
  existingArtifacts = [], 
  maxDocs = 1, 
  onUpdate,
  onOpenGuide
}: { 
  projectId: string; 
  title: string; 
  icon: React.ReactNode; 
  desc: string; 
  category: string; 
  existingArtifacts?: any[]; 
  maxDocs?: number; 
  onUpdate?: () => void;
  onOpenGuide: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      const filesToUpload = Array.from(e.target.files);

      if (existingArtifacts.length + filesToUpload.length > maxDocs) {
        setError(`Cannot upload ${filesToUpload.length} documents. Max ${maxDocs} documents allowed, and ${existingArtifacts.length} already uploaded.`);
        return;
      }

      setUploading(true);
      let successCount = 0;
      let lastError: string | null = null;

      for (const selectedFile of filesToUpload) {
        if (selectedFile.type !== "application/pdf") {
          lastError = `Only PDF files are allowed. Skipped ${selectedFile.name}.`;
          continue;
        }

        // Duplicate check
        const isDuplicate = existingArtifacts.some(art => art.file_name.toLowerCase() === selectedFile.name.toLowerCase());
        if (isDuplicate) {
          lastError = `${selectedFile.name} has already been uploaded.`;
          continue;
        }

        try {
          const arrayBuffer = await selectedFile.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          const pageCount = pdfDoc.getPageCount();
          
          if (pageCount > 5) {
            lastError = `Too many pages in ${selectedFile.name} (${pageCount}). Max is 5 pages.`;
            continue;
          }

          const bucketName = "project-artifacts";
          let categoryPath = "";
          if (category === "business_document") categoryPath = "business-documents";
          else if (category === "compliance_document") categoryPath = "compliance-security";
          else if (category === "architecture_document") categoryPath = "architecture-decisions";
          else categoryPath = "documents";

          const storagePath = `${categoryPath}/${selectedFile.name}`;

          // Upload to Supabase Storage
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(storagePath, selectedFile, { upsert: true });

          if (uploadError) {
            throw new Error(`Supabase storage error: ${uploadError.message}`);
          }

          // Save metadata to django backend
          await fetchApi(`/api/artifacts/`, {
            method: "POST",
            body: JSON.stringify({
              project: projectId,
              file_name: selectedFile.name,
              artifact_type: category,
              bucket_name: bucketName,
              storage_path: storagePath,
              mime_type: selectedFile.type,
              file_size: selectedFile.size,
              upload_status: 'completed'
            })
          });

          successCount++;
        } catch (err: any) {
          console.error("Upload error for file:", selectedFile.name, err);
          lastError = `Failed to upload ${selectedFile.name}: ${err.message || "Unknown error"}`;
        }
      }

      if (successCount > 0) {
        if (onUpdate) onUpdate();
        toast.success(`Successfully uploaded ${successCount} document${successCount > 1 ? 's' : ''}`);
      }
      if (lastError) {
        setError(lastError);
        toast.error(lastError);
      }
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async (e: React.MouseEvent, id: string, storagePath: string, bucketName: string) => {
    e.stopPropagation();
    try {
      await fetchApi(`/api/artifacts/${id}/`, { method: "DELETE" });
      try {
        await supabase.storage.from(bucketName).remove([storagePath]);
      } catch (storageErr) {
        console.error("Failed to delete file from Supabase storage:", storageErr);
      }
      if (onUpdate) onUpdate();
      toast.success("Artifact removed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove artifact");
    }
  };

  const isFull = existingArtifacts.length >= maxDocs;

  return (
    <div className="flex flex-col border rounded-xl overflow-hidden bg-[var(--card)] hover:shadow-md transition-all group flex-1 h-auto" style={{ borderColor: "var(--border)" }}>
      {/* Header Area */}
      <div className="p-5 border-b flex items-start justify-between bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--background)] border text-[#6366f1]" style={{ borderColor: "var(--border)" }}>
            {icon}
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{title}</h4>
            <p style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 2 }}>
              {existingArtifacts.length} of {maxDocs} document{maxDocs > 1 ? 's' : ''} uploaded
            </p>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onOpenGuide(); }}
          className="px-2 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-md border cursor-pointer hover:bg-[var(--card)] hover:text-foreground text-[var(--muted-foreground)] transition-all bg-[var(--background)] z-20"
          style={{ borderColor: "var(--border)" }}
        >
          Need Help?
        </button>
      </div>

      {/* Body Area */}
      <div className="p-5 flex-1 flex flex-col justify-start space-y-4">
        {/* Dropzone */}
        <div
          onClick={() => { if (!isFull && !uploading) inputRef.current?.click(); }}
          className={`flex flex-col items-center justify-center p-6 border rounded-lg border-dashed transition-all relative ${isFull || uploading ? '' : 'hover:bg-[var(--accent)] cursor-pointer'}`}
          style={{ 
            borderColor: error ? "var(--destructive)" : isFull ? "#22c55e" : "var(--border)",
            backgroundColor: isFull ? "rgba(34, 197, 94, 0.02)" : undefined
          }}
        >
          <input type="file" accept=".pdf" className="hidden" ref={inputRef} onChange={handleFileChange} multiple />
          
          
          <div className="w-8 h-8 rounded-full flex items-center justify-center mb-2 bg-[var(--background)] border transition-colors" 
               style={{ 
                 borderColor: error ? "var(--destructive)" : isFull ? "#22c55e" : "var(--border)", 
                 color: error ? "var(--destructive)" : isFull ? "#22c55e" : "var(--muted-foreground)" 
               }}>
            {uploading ? <Loader2 size={14} className="animate-spin" /> : error ? <AlertTriangle size={14} /> : isFull ? <FileCheck size={14} /> : icon}
          </div>
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--foreground)" }}>
            {uploading ? "Uploading..." : error ? "Upload Failed" : isFull ? "Limit Reached" : "Upload PDF"}
          </span>
          <span style={{ fontSize: 10, color: error ? "var(--destructive)" : "var(--muted-foreground)", marginTop: 2, textAlign: "center", lineHeight: 1.4 }}>
            {error ? error : <>{desc}<br/><span style={{opacity: 0.7}}>Max 5 Pages per file</span></>}
          </span>
        </div>

        {/* List of uploaded files */}
        {existingArtifacts.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {existingArtifacts.map(art => (
              <div key={art.id} className="flex items-center justify-between px-3 py-1.5 rounded-lg border bg-[var(--card)]" style={{borderColor: "var(--border)"}}>
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                  <FileCheck size={12} style={{ color: "#22c55e", flexShrink: 0 }} />
                  <span className="truncate" style={{ fontSize: 11, color: "var(--foreground)" }}>{art.file_name}</span>
                  <span style={{ fontSize: 9, color: "var(--muted-foreground)" }} className="flex-shrink-0">
                    ({(art.file_size / 1024).toFixed(1)} KB)
                  </span>
                </div>
                <button 
                  onClick={(e) => handleRemove(e, art.id, art.storage_path, art.bucket_name)}
                  className="p-1 rounded hover:bg-[rgba(220,38,38,0.1)] text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors flex-shrink-0"
                  title="Remove artifact"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfrastructureUploadCard({
  projectId,
  category,
  title,
  icon,
  description,
  discoveries,
  supportedExtensions,
  fileLimitText,
  maxFiles,
  maxSizeMb,
  exampleFiles,
  existingArtifacts = [],
  onUpdate,
  onOpenGuide
}: {
  projectId: string;
  category: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  discoveries: string[];
  supportedExtensions: string[];
  fileLimitText: string;
  maxFiles: number;
  maxSizeMb: number;
  exampleFiles: string[];
  existingArtifacts?: any[];
  onUpdate?: () => void;
  onOpenGuide: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      const filesToUpload = Array.from(e.target.files);
      
      // Total count check: existing + selected files
      if (existingArtifacts.length + filesToUpload.length > maxFiles) {
        setError(`Cannot upload ${filesToUpload.length} files. Max ${maxFiles} files allowed, and ${existingArtifacts.length} already uploaded.`);
        return;
      }
      
      setUploading(true);
      let successCount = 0;
      let lastError: string | null = null;
      
      for (const selectedFile of filesToUpload) {
        const nameLower = selectedFile.name.toLowerCase();
        const fileSize = selectedFile.size;

        // 1. Extension/filename validation
        let isValidFile = false;
        if (category === "iac_artifact") {
          const allowed = ['.tf', '.tfvars', '.yaml', '.yml', '.json'];
          isValidFile = allowed.some(ext => nameLower.endsWith(ext));
        } else if (category === "kubernetes_artifact") {
          const allowed = ['.yaml', '.yml'];
          isValidFile = allowed.some(ext => nameLower.endsWith(ext));
        } else if (category === "container_artifact") {
          isValidFile = (
            nameLower === 'dockerfile' || 
            nameLower === 'docker-compose.yml' || 
            nameLower === 'docker-compose.yaml' || 
            nameLower.startsWith('dockerfile.')
          );
        }

        if (!isValidFile) {
          lastError = `Invalid file type for ${selectedFile.name}. Supported: ${supportedExtensions.join(', ')}`;
          continue;
        }

        // 2. Size validation
        if (fileSize > maxSizeMb * 1024 * 1024) {
          lastError = `${selectedFile.name} size exceeds maximum limit of ${maxSizeMb} MB.`;
          continue;
        }

        // 3. Duplicate detection
        const isDuplicate = existingArtifacts.some(art => art.file_name.toLowerCase() === nameLower);
        if (isDuplicate) {
          lastError = `${selectedFile.name} has already been uploaded.`;
          continue;
        }

        try {
          const bucketName = "project-artifacts";
          let categoryPath = "";
          if (category === "iac_artifact") categoryPath = "infrastructure/iac";
          else if (category === "kubernetes_artifact") categoryPath = "infrastructure/kubernetes";
          else if (category === "container_artifact") categoryPath = "infrastructure/containers";

          const storagePath = `${categoryPath}/${selectedFile.name}`;

          // Upload to Supabase Storage
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(storagePath, selectedFile, { upsert: true });

          if (uploadError) {
            throw new Error(`Supabase storage error: ${uploadError.message}`);
          }

          // Save metadata to django backend
          await fetchApi(`/api/artifacts/`, {
            method: "POST",
            body: JSON.stringify({
              project: projectId,
              file_name: selectedFile.name,
              artifact_type: category,
              bucket_name: bucketName,
              storage_path: storagePath,
              mime_type: selectedFile.type || "application/octet-stream",
              file_size: fileSize,
              upload_status: 'completed'
            })
          });

          successCount++;
        } catch (err: any) {
          console.error("Upload error for file:", selectedFile.name, err);
          lastError = `Failed to upload ${selectedFile.name}: ${err.message || "Unknown error"}`;
        }
      }

      if (successCount > 0) {
        if (onUpdate) onUpdate();
        toast.success(`Successfully uploaded ${successCount} file${successCount > 1 ? 's' : ''}`);
      }
      if (lastError) {
        setError(lastError);
        toast.error(lastError);
      }
      setUploading(false);
      e.target.value = '';
    }
  };
  const handleRemove = async (e: React.MouseEvent, id: string, storagePath: string, bucketName: string) => {
    e.stopPropagation();
    try {
      await fetchApi(`/api/artifacts/${id}/`, { method: "DELETE" });
      try {
        await supabase.storage.from(bucketName).remove([storagePath]);
      } catch (storageErr) {
        console.error("Failed to delete file from Supabase storage:", storageErr);
      }
      if (onUpdate) onUpdate();
      toast.success("Artifact removed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove artifact");
    }
  };

  const handleRemoveAll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to remove all uploaded files in this category?")) {
      return;
    }

    try {
      setUploading(true);
      await Promise.all(
        existingArtifacts.map(async (art) => {
          await fetchApi(`/api/artifacts/${art.id}/`, { method: "DELETE" });
          try {
            await supabase.storage.from(art.bucket_name).remove([art.storage_path]);
          } catch (storageErr) {
            console.error("Failed to delete file from Supabase storage:", storageErr);
          }
        })
      );
      if (onUpdate) onUpdate();
      toast.success("All artifacts removed successfully");
    } catch (err) {
      console.error("Failed to remove all artifacts:", err);
      toast.error("Failed to remove some artifacts");
    } finally {
      setUploading(false);
    }
  };

  const isFull = existingArtifacts.length >= maxFiles;

  return (
    <div className="flex flex-col border rounded-xl overflow-hidden bg-[var(--card)] hover:shadow-md transition-all group flex-1 h-auto" style={{ borderColor: "var(--border)" }}>
      {/* Header Area */}
      <div className="p-5 border-b flex items-start justify-between bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--background)] border text-[#10b981]" style={{ borderColor: "var(--border)" }}>
            {icon}
          </div>
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{title}</h4>
            <p style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 2 }}>
              {existingArtifacts.length} of {maxFiles} files uploaded (Max {maxSizeMb} MB/file)
            </p>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onOpenGuide(); }}
          className="px-2 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-md border cursor-pointer hover:bg-[var(--card)] hover:text-foreground text-[var(--muted-foreground)] transition-all bg-[var(--background)] z-20"
          style={{ borderColor: "var(--border)" }}
        >
          Need Help?
        </button>
      </div>

      {/* Details Area */}
      <div className="p-5 flex-1 flex flex-col justify-start space-y-4">
        <div className="space-y-3.5">
          {/* Description */}
          <div>
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)", letterSpacing: "0.05em" }} className="block uppercase mb-1">Description</span>
            <p style={{ fontSize: 12, color: "var(--foreground)", lineHeight: 1.4 }}>{description}</p>
          </div>
        </div>

        {/* Dropzone/Upload Button */}
        <div className="pt-2">
          <div
            onClick={() => { if (!isFull && !uploading) inputRef.current?.click(); }}
            className={`flex flex-col items-center justify-center p-4 border rounded-lg border-dashed transition-all relative ${isFull || uploading ? '' : 'hover:bg-[var(--accent)] cursor-pointer'}`}
            style={{
              borderColor: error ? "var(--destructive)" : isFull ? "#22c55e" : "var(--border)",
              backgroundColor: isFull ? "rgba(34, 197, 94, 0.02)" : undefined
            }}
          >
            <input
              type="file"
              accept={category === "iac_artifact" ? ".tf,.tfvars,.yaml,.yml,.json" : category === "kubernetes_artifact" ? ".yaml,.yml" : "*"}
              className="hidden"
              ref={inputRef}
              onChange={handleFileChange}
              multiple
            />

            <div className="flex items-center gap-2 mb-1">
              {uploading ? (
                <Loader2 size={14} className="animate-spin text-[#10b981]" />
              ) : error ? (
                <AlertTriangle size={14} className="text-[var(--destructive)]" />
              ) : isFull ? (
                <FileCheck size={14} className="text-[#22c55e]" />
              ) : (
                <FileUp size={14} className="text-[var(--muted-foreground)] group-hover:text-foreground transition-colors" />
              )}
              <span style={{ fontSize: 12, fontWeight: 500, color: error ? "var(--destructive)" : "var(--foreground)" }}>
                {uploading ? "Uploading..." : error ? "Upload Failed" : isFull ? "Limit Reached" : "Upload File"}
              </span>
            </div>

            <p style={{ fontSize: 10, color: error ? "var(--destructive)" : "var(--muted-foreground)" }} className="text-center">
              {error ? error : isFull ? `${maxFiles} of ${maxFiles} files uploaded` : `Drag & drop or click (Max ${maxSizeMb} MB)`}
            </p>
          </div>

          {/* List of uploaded files */}
          {existingArtifacts.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-3">
              <div className="flex justify-between items-center px-1 mb-0.5">
                <span style={{ fontSize: 10, fontWeight: 600, color: "var(--muted-foreground)" }} className="uppercase tracking-wider">Uploaded Files</span>
                <button
                  onClick={handleRemoveAll}
                  className="text-[10px] font-semibold text-red-500 hover:text-red-600 transition-colors cursor-pointer select-none"
                >
                  Remove All
                </button>
              </div>
              {existingArtifacts.map(art => (
                <div key={art.id} className="flex items-center justify-between px-3 py-1.5 rounded-lg border bg-[var(--card)]" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <FileCheck size={12} style={{ color: "#22c55e", flexShrink: 0 }} />
                    <span className="truncate" style={{ fontSize: 11, color: "var(--foreground)" }}>{art.file_name}</span>
                    <span style={{ fontSize: 9, color: "var(--muted-foreground)" }} className="flex-shrink-0">
                      ({(art.file_size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleRemove(e, art.id, art.storage_path, art.bucket_name)}
                    className="p-1 rounded hover:bg-[rgba(220,38,38,0.1)] text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors flex-shrink-0"
                    title="Remove artifact"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


function InputField({ label, placeholder, value, onChange, hasError }: { label: string; placeholder: string; value: string; onChange: (e: any) => void; hasError?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 rounded-md border outline-none transition-colors"
        style={{ 
          fontSize: 13, 
          background: "var(--input-background)", 
          borderColor: hasError ? "var(--destructive)" : "var(--border)", 
          color: "var(--foreground)" 
        }}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (e: any) => void; options: {label: string, value: string}[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 rounded-md border outline-none transition-colors"
        style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
      >
        <option value="" disabled>Select...</option>
        {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

interface MultiSelectFieldProps {
  label: string;
  selectedValues: string[];
  onChange: (values: string[]) => void;
  options: { label: string; value: string }[];
}

function MultiSelectField({ label, selectedValues, onChange, options }: MultiSelectFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleOption = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter(v => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const selectedOptions = options.filter(opt => selectedValues.includes(opt.value));

  return (
    <div className="flex flex-col gap-1.5 relative" ref={containerRef}>
      <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>{label}</label>
      
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-2.5 py-1.5 rounded-md border outline-none transition-colors cursor-pointer flex items-center justify-between select-none min-h-[38px]"
        style={{ 
          fontSize: 13, 
          background: "var(--input-background)", 
          borderColor: "var(--border)", 
          color: "var(--foreground)" 
        }}
      >
        <div className="flex flex-wrap gap-1 items-center max-w-[90%]">
          {selectedOptions.length > 0 ? (
            selectedOptions.map(opt => (
              <span 
                key={opt.value} 
                className="inline-flex items-center gap-1 bg-[var(--accent)] px-2 py-0.5 rounded text-[11px] font-medium border text-[var(--foreground)]"
                style={{ borderColor: "var(--border)" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleOption(opt.value);
                }}
              >
                {opt.label}
                <X size={10} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors shrink-0" />
              </span>
            ))
          ) : (
            <span className="text-[var(--muted-foreground)] pl-1">Select...</span>
          )}
        </div>
        <ChevronDown size={14} className={`text-[var(--muted-foreground)] transition-transform duration-200 shrink-0 ml-1.5 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div
          className="absolute z-50 w-full rounded-md border shadow-lg mt-1 overflow-hidden"
          style={{ 
            top: "100%", 
            background: "var(--card)", 
            borderColor: "var(--border)" 
          }}
        >
          <div className="p-1 max-h-[200px] overflow-y-auto space-y-0.5">
            {options.map(opt => {
              const isChecked = selectedValues.includes(opt.value);
              return (
                <div
                  key={opt.value}
                  onClick={() => handleToggleOption(opt.value)}
                  className="flex items-center justify-between px-2.5 py-2 rounded cursor-pointer hover:bg-[var(--accent)] transition-colors text-[13px]"
                  style={{ color: "var(--foreground)" }}
                >
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors"
                      style={{ 
                        borderColor: isChecked ? "#6366f1" : "var(--border)",
                        background: isChecked ? "#6366f1" : "transparent"
                      }}
                    >
                      {isChecked && <Check size={10} className="text-white" />}
                    </div>
                    <span>{opt.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}


function CheckboxField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (e: any) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-md hover:bg-[var(--accent)] transition-colors border border-transparent hover:border-[var(--border)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded border outline-none cursor-pointer"
        style={{ accentColor: "#6366f1" }}
      />
      <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{label}</span>
    </label>
  );
}
