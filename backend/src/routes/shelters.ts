import { Router } from "express";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();

// Seed initial shelters
const seedShelters = [
  {
    id: "she_1",
    name: "Kurla Municipal High School (Safe Zone A)",
    latitude: 19.0710,
    longitude: 72.8870,
    capacity: 500,
    occupied: 185,
    foodStock: "HIGH",
    waterStock: "HIGH",
    hasDoctors: true,
    hasBeds: true,
    isWomenFriendly: true,
    isChildrenFriendly: true,
    isPetFriendly: true,
    isAccessible: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "she_2",
    name: "Sion Relief Camp & Medical Refuge (Safe Zone B)",
    latitude: 19.0390,
    longitude: 72.8620,
    capacity: 350,
    occupied: 295,
    foodStock: "MEDIUM",
    waterStock: "LOW",
    hasDoctors: false,
    hasBeds: true,
    isWomenFriendly: true,
    isChildrenFriendly: true,
    isPetFriendly: false,
    isAccessible: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "she_3",
    name: "Wankhede Stadium Civil Refuge",
    latitude: 18.9389,
    longitude: 72.8258,
    capacity: 800,
    occupied: 42,
    foodStock: "HIGH",
    waterStock: "HIGH",
    hasDoctors: true,
    hasBeds: true,
    isWomenFriendly: true,
    isChildrenFriendly: true,
    isPetFriendly: true,
    isAccessible: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

if (mockDb.shelters.length === 0) {
  mockDb.shelters.push(...seedShelters);
}

// GET: /api/shelters
router.get("/", async (req, res) => {
  try {
    let shelters;
    if (isMockDb) {
      shelters = mockDb.shelters;
    } else {
      shelters = await prisma.shelter.findMany();
    }
    res.json(shelters);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/shelters/check-in
router.post("/check-in", async (req, res) => {
  const { shelterId, count } = req.body;
  if (!shelterId) {
    return res.status(400).json({ error: "Shelter ID is required" });
  }
  const incCount = count ? parseInt(count) : 1;

  try {
    let updatedShelter;
    if (isMockDb) {
      const idx = mockDb.shelters.findIndex(s => s.id === shelterId);
      if (idx === -1) {
        return res.status(404).json({ error: "Shelter not found" });
      }
      mockDb.shelters[idx].occupied = Math.min(mockDb.shelters[idx].capacity, mockDb.shelters[idx].occupied + incCount);
      mockDb.shelters[idx].updatedAt = new Date();
      updatedShelter = mockDb.shelters[idx];
    } else {
      updatedShelter = await prisma.shelter.update({
        where: { id: shelterId },
        data: { occupied: { increment: incCount } }
      });
    }
    res.json(updatedShelter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/shelters/check-out
router.post("/check-out", async (req, res) => {
  const { shelterId, count } = req.body;
  if (!shelterId) {
    return res.status(400).json({ error: "Shelter ID is required" });
  }
  const decCount = count ? parseInt(count) : 1;

  try {
    let updatedShelter;
    if (isMockDb) {
      const idx = mockDb.shelters.findIndex(s => s.id === shelterId);
      if (idx === -1) {
        return res.status(404).json({ error: "Shelter not found" });
      }
      mockDb.shelters[idx].occupied = Math.max(0, mockDb.shelters[idx].occupied - decCount);
      mockDb.shelters[idx].updatedAt = new Date();
      updatedShelter = mockDb.shelters[idx];
    } else {
      updatedShelter = await prisma.shelter.update({
        where: { id: shelterId },
        data: { occupied: { decrement: decCount } }
      });
    }
    res.json(updatedShelter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
