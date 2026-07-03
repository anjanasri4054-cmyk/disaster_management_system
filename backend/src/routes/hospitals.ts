import { Router } from "express";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();

// Seed initial hospitals
const seedHospitals = [
  {
    id: "hos_1",
    name: "Sion Lokmanya Tilak Municipal General Hospital",
    latitude: 19.0370,
    longitude: 72.8600,
    totalBeds: 800,
    availableBeds: 110,
    icuBeds: 90,
    availableIcu: 15,
    ventilators: 60,
    hasAmbulance: true,
    phone: "+91-22-2407-6381",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "hos_2",
    name: "KEM General Hospital (Parel)",
    latitude: 19.0025,
    longitude: 72.8420,
    totalBeds: 1200,
    availableBeds: 242,
    icuBeds: 110,
    availableIcu: 24,
    ventilators: 85,
    hasAmbulance: true,
    phone: "+91-22-2410-7000",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "hos_3",
    name: "Lilavati Trauma Center (Bandra)",
    latitude: 19.0515,
    longitude: 72.8285,
    totalBeds: 320,
    availableBeds: 12,
    icuBeds: 40,
    availableIcu: 2,
    ventilators: 30,
    hasAmbulance: true,
    phone: "+91-22-2675-1000",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

if (mockDb.hospitals.length === 0) {
  mockDb.hospitals.push(...seedHospitals);
}

// GET: /api/hospitals
router.get("/", async (req, res) => {
  try {
    let hospitals;
    if (isMockDb) {
      hospitals = mockDb.hospitals;
    } else {
      hospitals = await prisma.hospital.findMany();
    }
    res.json(hospitals);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
