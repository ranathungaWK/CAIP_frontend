import { useState, useRef, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { Project } from "../../../data/mockData";
import { Save, FileUp, Shield, Server, FileText, Target, AlertTriangle, FileCheck, X, Loader2, Info } from "lucide-react";
import { fetchApi } from "../../../utils/api";
import { toast } from "sonner";
import { supabase } from "../../../../lib/supabase";

interface CategoryGuide {
  description: string;
  extract: string[];
  include: string[];
  avoid: string[];
  templatePreview: string;
}

const CATEGORY_GUIDES: Record<string, CategoryGuide> = {
  Business: {
    description: "Upload documents describing business objectives, operational priorities, business processes, growth strategy, and organizational goals.",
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
  Compliance: {
    description: "Upload documents describing compliance obligations, governance requirements, security policies, and risk management requirements.",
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
  Architecture: {
    description: "Upload documents describing important architectural decisions, technical constraints, business workflows, integration requirements, and non-functional requirements. (Not for system diagrams — CAIP auto-discovers actual topology.)",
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
  Infrastructure: {
    description: "Upload machine-readable infrastructure definitions for direct static code analysis.",
    extract: [
      "Cloud Resources",
      "Networking Configuration",
      "Databases & Storage Resources",
      "Compute Resources",
      "Deployment Topology",
      "Infrastructure Dependencies",
      "Kubernetes & Terraform Resources"
    ],
    include: [
      "Terraform configuration files (.tf)",
      "Kubernetes manifest files (.yaml, .json)",
      "Helm charts configurations (values.yaml)",
      "Docker Compose configuration files",
      "AWS CloudFormation or Azure Resource Manager templates"
    ],
    avoid: [
      "Infrastructure screenshots",
      "Manual cloud console setup descriptions",
      "PDF deployment or network diagrams"
    ],
    templatePreview: `# Infrastructure Configuration Guide

CAIP analyzes infrastructure-as-code files directly. No text template is required.

Please upload machine-readable configurations such as:
- docker-compose.yml
- main.tf / variables.tf
- deployment.yaml / service.yaml
- values.yaml (Helm)

CAIP will automatically parse networking, databases, compute nodes, and service links from these files.`
  }
};

const getTemplateUrl = (category: string) => {
  const fileMap: Record<string, string> = {
    Business: "business_context_template.pdf",
    Compliance: "compliance_security_template.pdf",
    Architecture: "architecture_decisions_constraints_template.pdf",
    Infrastructure: "infrastructure_template.pdf"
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
        
        {/* Artifact Upload Section */}
        <section className="bg-[var(--card)] border rounded-xl overflow-hidden" style={{ borderColor: "var(--border)" }}>
          <div className="px-6 py-4 border-b bg-[var(--accent)]" style={{ borderColor: "var(--border)" }}>
            <h3 className="flex items-center gap-2" style={{ fontSize: 14, fontWeight: 600, color: "var(--foreground)" }}>
              <FileUp size={16} className="text-[#6366f1]" /> Artifact Uploads
            </h3>
            <p style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>Upload documents straight to project storage.</p>
          </div>
          <div className="p-6 grid grid-cols-2 gap-4">
            <UploadCard projectId={project.id} existingArtifacts={artifacts.filter(a => a.artifact_type === 'Business')} onUpdate={fetchArtifacts} category="Business" title="Business Documents" icon={<FileText size={20} />} desc="BRDs, PRDs, Budgets" onOpenGuide={() => setActiveGuideCategory("Business")} />
            <UploadCard projectId={project.id} existingArtifacts={artifacts.filter(a => a.artifact_type === 'Compliance')} onUpdate={fetchArtifacts} category="Compliance" title="Compliance & Security" icon={<Shield size={20} />} desc="Audit Reports, SOC2, Risk Reports" onOpenGuide={() => setActiveGuideCategory("Compliance")} />
            <UploadCard projectId={project.id} existingArtifacts={artifacts.filter(a => a.artifact_type === 'Architecture')} onUpdate={fetchArtifacts} category="Architecture" title="Architecture Documents" icon={<Target size={20} />} desc="System Design, ADRs, Runbooks" onOpenGuide={() => setActiveGuideCategory("Architecture")} />
            <UploadCard projectId={project.id} existingArtifacts={artifacts.filter(a => a.artifact_type === 'Infrastructure')} maxDocs={3} onUpdate={fetchArtifacts} category="Infrastructure" title="Infrastructure" icon={<Server size={20} />} desc="Terraform, K8s YAML, Docker Compose" onOpenGuide={() => setActiveGuideCategory("Infrastructure")} />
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
                <InputField label="Expected Users" placeholder="e.g. 500,000" value={businessContext.expectedUsers || ""} onChange={(e) => handleJsonChange(setBusinessContext, "expectedUsers", e.target.value)} />
                <SelectField label="Growth Rate" value={businessContext.growthRate || ""} onChange={(e) => handleJsonChange(setBusinessContext, "growthRate", e.target.value)} options={[
                  { label: "0-10% YoY (Stable)", value: "stable" },
                  { label: "10-50% YoY (Growing)", value: "growing" },
                  { label: "50%+ YoY (Hypergrowth)", value: "hypergrowth" }
                ]} />
                <SelectField label="Regions" value={businessContext.regions || ""} onChange={(e) => handleJsonChange(setBusinessContext, "regions", e.target.value)} options={[
                  { label: "US-East", value: "us-east" },
                  { label: "US-West", value: "us-west" },
                  { label: "Europe (EU)", value: "eu" },
                  { label: "Asia Pacific (APAC)", value: "apac" },
                  { label: "Multi-Region / Global", value: "global" }
                ]} />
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
                <InputField label="Budget Limits" placeholder="e.g. $5k / month" value={constraints.budget || ""} onChange={(e) => handleJsonChange(setConstraints, "budget", e.target.value)} />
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
                <InputField label="SLA Targets" placeholder="e.g. 99.99%" value={availability.sla || ""} onChange={(e) => handleJsonChange(setAvailability, "sla", e.target.value)} />
                <InputField label="Recovery Time Objective (RTO)" placeholder="e.g. 4 hours" value={availability.rto || ""} onChange={(e) => handleJsonChange(setAvailability, "rto", e.target.value)} />
                <InputField label="Recovery Point Objective (RPO)" placeholder="e.g. 15 minutes" value={availability.rpo || ""} onChange={(e) => handleJsonChange(setAvailability, "rpo", e.target.value)} />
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
              {category === "Business" ? "Business Context Guidelines" :
               category === "Compliance" ? "Compliance & Security Guidelines" :
               category === "Architecture" ? "Architecture Decisions Guidelines" :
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
          {category !== "Infrastructure" ? (
            <a
              href={templateUrl}
              download={`${category.toLowerCase()}_template.pdf`}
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
      if (existingArtifacts.length >= maxDocs) {
        setError(`Max ${maxDocs} document${maxDocs > 1 ? 's' : ''} allowed.`);
        return;
      }

      const selectedFile = e.target.files[0];
      
      if (selectedFile.type !== "application/pdf") {
        setError("Only PDF files are allowed.");
        return;
      }

      try {
        setUploading(true);
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pageCount = pdfDoc.getPageCount();
        
        if (pageCount > 5) {
          setError(`Too many pages (${pageCount}). Max is 5 pages.`);
          return;
        }

        // Save metadata to django backend
        await fetchApi(`/api/artifacts/`, {
          method: "POST",
          body: JSON.stringify({
            project: projectId,
            name: selectedFile.name,
            artifact_type: category,
            bucket_name: "artifacts",
            storage_path: `mock/${selectedFile.name}`,
            mime_type: selectedFile.type,
            size: selectedFile.size,
            upload_status: 'completed'
          })
        });

        if (onUpdate) onUpdate();
        toast.success(`Uploaded ${selectedFile.name}`);
      } catch (err: any) {
        console.error("Upload error:", err);
        setError(`Error: ${err.message || "Could not parse or upload PDF file."}`);
        toast.error("Failed to upload artifact");
      } finally {
        setUploading(false);
      }
    }
  };

  const handleRemove = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await fetchApi(`/api/artifacts/${id}/`, { method: "DELETE" });
      if (onUpdate) onUpdate();
      toast.success("Artifact removed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove artifact");
    }
  };

  const isFull = existingArtifacts.length >= maxDocs;

  return (
    <div className="flex flex-col gap-2 relative">
      <div 
        onClick={() => { if (!isFull && !uploading) inputRef.current?.click(); }}
        className={`flex flex-col items-center justify-center p-6 border rounded-xl border-dashed transition-all relative group ${isFull || uploading ? '' : 'hover:bg-[var(--accent)] cursor-pointer'}`}
        style={{ 
          borderColor: error ? "var(--destructive)" : (isFull && (maxDocs === 1 || existingArtifacts.length === maxDocs)) ? "#22c55e" : "var(--border)",
          backgroundColor: (isFull && (maxDocs === 1 || existingArtifacts.length === maxDocs)) ? "rgba(34, 197, 94, 0.03)" : undefined
        }}
      >
        <input type="file" accept=".pdf" className="hidden" ref={inputRef} onChange={handleFileChange} />
        
        {/* Help Badge on Top Right */}
        <button
          onClick={(e) => { e.stopPropagation(); onOpenGuide(); }}
          className="absolute top-3 right-3 px-2 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-md border cursor-pointer hover:bg-[var(--accent)] hover:text-foreground text-[var(--muted-foreground)] transition-all bg-[var(--card)] z-20"
          style={{ borderColor: "var(--border)" }}
        >
          Need Help?
        </button>

        <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3 bg-[var(--background)] group-hover:bg-[var(--background)] border transition-colors" 
             style={{ 
               borderColor: error ? "var(--destructive)" : (isFull && (maxDocs === 1 || existingArtifacts.length === maxDocs)) ? "#22c55e" : "var(--border)", 
               color: error ? "var(--destructive)" : (isFull && (maxDocs === 1 || existingArtifacts.length === maxDocs)) ? "#22c55e" : "var(--muted-foreground)" 
             }}>
          {uploading ? <Loader2 size={18} className="animate-spin" /> : error ? <AlertTriangle size={18} /> : (isFull && (maxDocs === 1 || existingArtifacts.length === maxDocs)) ? <FileCheck size={18} /> : icon}
        </div>
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{title}</span>
        <span style={{ fontSize: 11, color: error ? "var(--destructive)" : "var(--muted-foreground)", marginTop: 4, textAlign: "center", lineHeight: 1.4 }}>
          {uploading ? "Uploading..." : error ? error : (
            <>{desc}<br/><span style={{opacity: 0.7}}>Max {maxDocs} Document{maxDocs > 1 ? 's' : ''} (Up to 5 Pages)</span></>
          )}
        </span>
      </div>
      
      {existingArtifacts.length > 0 && (
        <div className="flex flex-col gap-1.5 mt-1">
          {existingArtifacts.map(art => (
            <div key={art.id} className="flex items-center justify-between px-3 py-2 rounded-lg border bg-[var(--card)]" style={{borderColor: "var(--border)"}}>
              <div className="flex items-center gap-2 overflow-hidden">
                <FileCheck size={14} style={{ color: "#22c55e", flexShrink: 0 }} />
                <span className="truncate" style={{ fontSize: 12, color: "var(--foreground)" }}>{art.name}</span>
              </div>
              <button 
                onClick={(e) => handleRemove(e, art.id)}
                className="p-1 rounded hover:bg-[rgba(220,38,38,0.1)] text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors flex-shrink-0"
                title="Remove artifact"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InputField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (e: any) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label style={{ fontSize: 12, fontWeight: 500, color: "var(--muted-foreground)" }}>{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-3 py-2 rounded-md border outline-none transition-colors"
        style={{ fontSize: 13, background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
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
