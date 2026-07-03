import { Router } from "express";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();

// Seed initial predictions
const seedPredictions = [
  {
    id: "pred_cyclone_1",
    type: "CYCLONE",
    latitude: 18.9000,
    longitude: 72.7000,
    boundaryJson: JSON.stringify([
      [72.6500, 18.8200],
      [72.7200, 18.9500],
      [72.8000, 19.0800],
      [72.8800, 19.2200]
    ]),
    confidenceScore: 0.92,
    affectedPopulation: 250000,
    economicLoss: 12.5, // $12.5M
    expectedTimeline: "6 hours until landfall",
    evacuationSuggestion: "Evacuate low-lying coastal areas in Mumbai Colaba and Marine Drive",
    aiExplanation: "Warm sea surface temperatures coupled with low shear wind have created a persistent cyclonic vortex tracking northeast towards the Mumbai harbour.",
    createdAt: new Date()
  },
  {
    id: "pred_flood_1",
    type: "FLOOD",
    latitude: 19.0600,
    longitude: 72.8800,
    boundaryJson: JSON.stringify([
      [72.8600, 19.0400],
      [72.9000, 19.0400],
      [72.9000, 19.0800],
      [72.8600, 19.0800]
    ]),
    confidenceScore: 0.85,
    affectedPopulation: 45000,
    economicLoss: 4.2,
    expectedTimeline: "12-18 hours",
    evacuationSuggestion: "Move emergency response units out of Mithi river flood plains; activate BMC drainage pump arrays.",
    aiExplanation: "Topographical basin analysis indicates high accumulation of upstream rainfall. Mithi River level is at critical mark.",
    createdAt: new Date()
  }
];

if (mockDb.predictions.length === 0) {
  mockDb.predictions.push(...seedPredictions);
}

// GET: /api/predictions
router.get("/", async (req, res) => {
  try {
    let predictions;
    if (isMockDb) {
      predictions = mockDb.predictions;
    } else {
      predictions = await prisma.disasterPrediction.findMany({
        orderBy: { createdAt: "desc" }
      });
    }
    res.json(predictions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/predictions/simulate/fire
router.post("/simulate/fire", async (req, res) => {
  const { latitude, longitude, windSpeed, windDirection, humidity, temperature } = req.body;
  
  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: "Center latitude and longitude required" });
  }

  // Attempt to contact FastAPI AI microservice
  try {
    const response = await fetch("http://localhost:8000/predict/fire-spread", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        center: { latitude, longitude },
        wind_speed_kph: windSpeed || 15,
        wind_direction_deg: windDirection || 90,
        humidity_pct: humidity || 35,
        temperature_c: temperature || 32,
        fuel_load: "HIGH",
        steps: 6
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      return res.json(data);
    }
  } catch (err) {
    console.warn("AI Microservice offline. Running local TypeScript cellular propagation fallback.");
  }

  // Local fallback prediction generator
  const baseLat = parseFloat(latitude);
  const baseLng = parseFloat(longitude);
  const steps = [];
  
  for (let step = 1; step <= 5; step++) {
    const radius = step * 0.003;
    const boundary = [];
    const numPoints = 8;
    for (let i = 0; i < numPoints; i++) {
      const angle = (Math.PI * 2 / numPoints) * i;
      boundary.push([
        baseLng + Math.sin(angle) * radius * 1.2 + (step * 0.0005), // wind drag offset
        baseLat + Math.cos(angle) * radius
      ]);
    }
    boundary.push(boundary[0]); // Close polygon
    steps.push({
      step,
      boundary,
      area_sq_km: roundNumber(Math.pow(radius * 111, 2) * Math.PI, 2)
    });
  }

  res.json({
    prediction_type: "WILD_FIRE_SPREAD",
    affected_polygons: steps,
    confidence_score: 0.88,
    evacuation_zone: steps[steps.length - 1].boundary,
    recommended_action: "Radial evacuation along northeast coordinates (Local Sim Fallback)"
  });
});

// POST: /api/predictions/simulate/cyclone
router.post("/simulate/cyclone", async (req, res) => {
  const { startLat, startLng, heading, pressure, oceanTemp } = req.body;
  if (startLat === undefined || startLng === undefined) {
    return res.status(400).json({ error: "Start lat and lng required" });
  }

  try {
    const response = await fetch("http://localhost:8000/predict/cyclone-path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        start_lat: parseFloat(startLat),
        start_lng: parseFloat(startLng),
        heading_deg: parseFloat(heading || "45"),
        pressure_hpa: parseFloat(pressure || "960"),
        ocean_temp_c: parseFloat(oceanTemp || "29"),
        steps: 8
      })
    });
    if (response.ok) {
      const data = await response.json();
      return res.json(data);
    }
  } catch (err) {
    console.warn("AI Microservice offline. Running local TypeScript cyclonic track fallback.");
  }

  // Local fallback path generator
  let curLat = parseFloat(startLat);
  let curLng = parseFloat(startLng);
  const path = [];
  
  for (let step = 0; step < 8; step++) {
    path.push({
      step,
      latitude: roundNumber(curLat, 4),
      longitude: roundNumber(curLng, 4),
      wind_speed_knots: roundNumber(95 - (step * 4), 1),
      central_pressure_hpa: roundNumber(960 + (step * 3), 1)
    });
    curLat += 0.05 + (step * 0.01);
    curLng += 0.07;
  }

  res.json({
    prediction_type: "CYCLONE_TRACKING",
    forecast_path: path,
    category: 3,
    landfall_alert: true,
    confidence_score: 0.90
  });
});

function roundNumber(num: number, decs: number) {
  return Math.round(num * Math.pow(10, decs)) / Math.pow(10, decs);
}

export default router;
