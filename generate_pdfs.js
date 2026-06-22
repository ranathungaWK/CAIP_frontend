import fs from 'fs';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const CATEGORIES = [
  {
    title: "Business Context Template",
    fileName: "business_context_template.pdf",
    fields: [
      "Project Name",
      "Business Objectives",
      "Critical Business Processes",
      "Operational Workflows",
      "Growth Strategy",
      "Expansion Plans",
      "Business Risks",
      "Migration Drivers",
      "Organizational Constraints"
    ]
  },
  {
    title: "Compliance & Security Template",
    fileName: "compliance_security_template.pdf",
    fields: [
      "Compliance Requirements",
      "Security Requirements",
      "Data Residency Requirements",
      "Encryption Requirements",
      "Retention Requirements",
      "Audit Requirements",
      "Access Control Requirements",
      "Governance Constraints",
      "Risk Controls"
    ]
  },
  {
    title: "Architecture Decisions & Constraints Template",
    fileName: "architecture_decisions_constraints_template.pdf",
    fields: [
      "Architectural Decisions",
      "Technology Choices",
      "Technical Constraints",
      "Integration Requirements",
      "Operational Requirements",
      "Performance Requirements",
      "Scalability Requirements",
      "Reliability Requirements",
      "Technology Restrictions",
      "Vendor Restrictions",
      "Migration Constraints",
      "Non-Functional Requirements"
    ]
  },
  {
    title: "Infrastructure Configuration Guide",
    fileName: "infrastructure_template.pdf",
    fields: [
      "Terraform Configurations",
      "Kubernetes Manifests",
      "Helm Charts Configurations",
      "Docker Compose Files",
      "CloudFormation Templates"
    ]
  }
];

async function generate() {
  // Ensure the templates directory exists in the parent root
  fs.mkdirSync('../templates', { recursive: true });

  for (const cat of CATEGORIES) {
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595.276, 841.890]); // A4 Size
    const { width, height } = page.getSize();
    
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    // Title
    page.drawText(cat.title, {
      x: 50,
      y: height - 60,
      size: 18,
      font: boldFont,
      color: rgb(0.09, 0.09, 0.11),
    });
    
    // Subtitle
    page.drawText("CAIP Organizational Knowledge Template", {
      x: 50,
      y: height - 80,
      size: 10,
      font: font,
      color: rgb(0.39, 0.39, 0.49),
    });
    
    page.drawText("Please fill out the sections below to provide architectural and business context.", {
      x: 50,
      y: height - 95,
      size: 9,
      font: font,
      color: rgb(0.39, 0.39, 0.49),
    });
    
    // Divider line
    page.drawLine({
      start: { x: 50, y: height - 110 },
      end: { x: width - 50, y: height - 110 },
      thickness: 1,
      color: rgb(0.85, 0.85, 0.88),
    });
    
    let currentY = height - 140;
    
    for (const field of cat.fields) {
      if (currentY < 120) {
        page = pdfDoc.addPage([595.276, 841.890]);
        currentY = height - 60;
      }
      
      // Draw Field Header
      page.drawText(field, {
        x: 50,
        y: currentY,
        size: 11,
        font: boldFont,
        color: rgb(0.18, 0.18, 0.22),
      });
      
      currentY -= 12;
      
      // Draw Box for user input
      page.drawRectangle({
        x: 50,
        y: currentY - 45,
        width: width - 100,
        height: 40,
        borderWidth: 1,
        borderColor: rgb(0.85, 0.85, 0.88),
        color: rgb(0.98, 0.98, 0.99),
      });
      
      currentY -= 70;
    }
    
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(`../templates/${cat.fileName}`, pdfBytes);
    console.log(`Generated templates/${cat.fileName}`);
  }
}

generate().catch(console.error);
