import { Router } from "express";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();

// Seed initial high-fidelity reports for immediate display on map
const seedReports = [
  {
    id: "rep_flood_1",
    title: "Severe Monsoon Waterlogging",
    description: "Water levels have risen up to 4 feet in Kurla and Dharavi low-lying areas. Municipal water pumps active.",
    category: "FLOOD",
    severity: "HIGH",
    status: "VERIFIED",
    latitude: 19.0600,
    longitude: 72.8800,
    mediaUrl: "",
    aiSeverity: "HIGH",
    aiClassification: "Submerged vehicles, rising water levels",
    isDuplicate: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "rep_fire_1",
    title: "MIDC Industrial Fire (Navi Mumbai)",
    description: "Chemical containment fire propagating due to dry winds. Thermal plumes detected.",
    category: "FIRE",
    severity: "CRITICAL",
    status: "DISPATCHED",
    latitude: 19.1000,
    longitude: 73.0100,
    mediaUrl: "",
    aiSeverity: "CRITICAL",
    aiClassification: "Active chemical fire flames, high particulate smoke",
    isDuplicate: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "rep_accident_1",
    title: "Landslide / Retaining Wall Collapse",
    description: "Debris blocking traffic on Ghatkopar hillside road. Responders on site.",
    category: "COLLAPSED_BUILDING",
    severity: "MEDIUM",
    status: "SUBMITTED",
    latitude: 19.0860,
    longitude: 72.9080,
    mediaUrl: "",
    aiSeverity: "MEDIUM",
    aiClassification: "Structural fracture debris, blockaded road",
    isDuplicate: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

if (mockDb.reports.length === 0) {
  mockDb.reports.push(...seedReports);
}

// GET: /api/incidents
router.get("/", async (req, res) => {
  try {
    let reports;
    if (isMockDb) {
      reports = mockDb.reports;
    } else {
      reports = await prisma.incidentReport.findMany({
        orderBy: { createdAt: "desc" }
      });
    }
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/incidents
router.post("/", async (req: any, res) => {
  try {
    const { title, description, category, severity, latitude, longitude, mediaUrl } = req.body;
    
    if (!title || !category || !severity || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "Missing required details" });
    }

    // AI Classification mock rules based on category/severity
    let aiSeverity = severity;
    let aiClassification = `Automatically identified ${category.toLowerCase()} hazard with high confidence.`;
    
    const newReportData = {
      title,
      description: description || "",
      category,
      severity,
      status: "SUBMITTED",
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      mediaUrl: mediaUrl || "",
      aiSeverity,
      aiClassification,
      isDuplicate: false,
    };

    let report;
    if (isMockDb) {
      report = {
        id: `rep_${Date.now()}`,
        ...newReportData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockDb.reports.push(report);
    } else {
      report = await prisma.incidentReport.create({ data: newReportData });
    }

    // Broadcast live event update to all sockets
    if (req.io) {
      req.io.emit("new-incident", report);
      console.log("Broadcasted new incident report via WebSockets.");
    }

    res.status(201).json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PUT: /api/incidents/:id/status
router.put("/:id/status", async (req: any, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // VERIFIED, DISPATCHED, RESOLVED, DUPLICATE

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    let updatedReport;
    if (isMockDb) {
      const reportIndex = mockDb.reports.findIndex(r => r.id === id);
      if (reportIndex === -1) {
        return res.status(404).json({ error: "Report not found" });
      }
      mockDb.reports[reportIndex].status = status;
      mockDb.reports[reportIndex].updatedAt = new Date();
      updatedReport = mockDb.reports[reportIndex];
    } else {
      updatedReport = await prisma.incidentReport.update({
        where: { id },
        data: { status }
      });
    }

    if (req.io) {
      req.io.emit("incident-status-change", updatedReport);
    }

    res.json(updatedReport);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
