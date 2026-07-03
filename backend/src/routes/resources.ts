import { Router } from "express";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();

// Seed initial resources
const seedResources = [
  {
    id: "res_heli_1",
    name: "Search & Rescue Helicopter (Coast Guard)",
    category: "LOGISTICS",
    quantity: 3,
    latitude: 19.0520,
    longitude: 72.8220,
    status: "AVAILABLE",
    supplier: "Indian Navy / Coast Guard",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "res_water_1",
    name: "Clean Drinking Water Tankers (10k Liters)",
    category: "WATER",
    quantity: 15,
    latitude: 19.0650,
    longitude: 72.8900,
    status: "AVAILABLE",
    supplier: "BMC Water Department",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "res_food_1",
    name: "MRE Ration Meal Packs (Box of 50)",
    category: "FOOD",
    quantity: 120,
    latitude: 19.0150,
    longitude: 72.8500,
    status: "AVAILABLE",
    supplier: "Red Cross India",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "res_med_1",
    name: "Emergency Trauma & Surgical Kits",
    category: "MEDICAL",
    quantity: 80,
    latitude: 19.0025,
    longitude: 72.8420,
    status: "AVAILABLE",
    supplier: "KEM Medical Depots",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

if (mockDb.resources.length === 0) {
  mockDb.resources.push(...seedResources);
}

// GET: /api/resources
router.get("/", async (req, res) => {
  try {
    let resources;
    if (isMockDb) {
      resources = mockDb.resources;
    } else {
      resources = await prisma.resource.findMany();
    }
    res.json(resources);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET: /api/resources/requests
router.get("/requests", async (req, res) => {
  try {
    let requests;
    if (isMockDb) {
      requests = mockDb.requests;
    } else {
      requests = await prisma.resourceRequest.findMany({
        include: { resource: true }
      });
    }
    res.json(requests);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/resources/requests
router.post("/requests", async (req: any, res) => {
  try {
    const { resourceId, quantity, requestedById, targetLatitude, targetLongitude, notes } = req.body;

    if (!resourceId || !quantity || !requestedById || targetLatitude === undefined || targetLongitude === undefined) {
      return res.status(400).json({ error: "Missing dispatch parameters" });
    }

    const requestData = {
      resourceId,
      quantity: parseInt(quantity),
      requestedById,
      targetLatitude: parseFloat(targetLatitude),
      targetLongitude: parseFloat(targetLongitude),
      status: "PENDING",
      notes: notes || ""
    };

    let newRequest;
    if (isMockDb) {
      const resource = mockDb.resources.find(r => r.id === resourceId);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      newRequest = {
        id: `req_${Date.now()}`,
        ...requestData,
        resource,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockDb.requests.push(newRequest);
    } else {
      newRequest = await prisma.resourceRequest.create({
        data: requestData,
        include: { resource: true }
      });
    }

    if (req.io) {
      req.io.emit("resource-request-created", newRequest);
    }

    res.status(201).json(newRequest);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PUT: /api/resources/requests/:id
router.put("/requests/:id", async (req: any, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // APPROVED, DISPATCHED, DELIVERED, REJECTED

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    let updatedReq;
    if (isMockDb) {
      const reqIdx = mockDb.requests.findIndex(r => r.id === id);
      if (reqIdx === -1) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      mockDb.requests[reqIdx].status = status;
      mockDb.requests[reqIdx].updatedAt = new Date();
      updatedReq = mockDb.requests[reqIdx];

      // Update resource inventory if approved/consumed
      if (status === "APPROVED" || status === "DISPATCHED") {
        const resId = mockDb.requests[reqIdx].resourceId;
        const resIdx = mockDb.resources.findIndex(r => r.id === resId);
        if (resIdx !== -1) {
          mockDb.resources[resIdx].quantity = Math.max(0, mockDb.resources[resIdx].quantity - mockDb.requests[reqIdx].quantity);
        }
      }
    } else {
      updatedReq = await prisma.resourceRequest.update({
        where: { id },
        data: { status },
        include: { resource: true }
      });

      if (status === "APPROVED" || status === "DISPATCHED") {
        await prisma.resource.update({
          where: { id: updatedReq.resourceId },
          data: { quantity: { decrement: updatedReq.quantity } }
        });
      }
    }

    if (req.io) {
      req.io.emit("resource-request-updated", updatedReq);
    }

    res.json(updatedReq);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
