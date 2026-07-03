import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Prisma Database Seeding...");

  // Clear existing items
  await prisma.auditLog.deleteMany();
  await prisma.resourceRequest.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.incidentReport.deleteMany();
  await prisma.shelter.deleteMany();
  await prisma.hospital.deleteMany();
  await prisma.disasterPrediction.deleteMany();
  await prisma.deviceSession.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("disaster_x_pass", 10);

  // Seed Users
  const commander = await prisma.user.create({
    data: {
      email: "commander@disasterx.ai",
      password: hashedPassword,
      name: "Incident Commander",
      role: "GOVT_OFFICER",
      phone: "+1-555-900-1122"
    }
  });

  const volunteer = await prisma.user.create({
    data: {
      email: "volunteer@disasterx.ai",
      password: hashedPassword,
      name: "First Responder Bob",
      role: "VOLUNTEER",
      phone: "+1-555-900-4455"
    }
  });

  const citizen = await prisma.user.create({
    data: {
      email: "citizen@disasterx.ai",
      password: hashedPassword,
      name: "John Citizen",
      role: "CITIZEN",
      phone: "+1-555-900-8899"
    }
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@disasterx.ai",
      password: hashedPassword,
      name: "System Administrator",
      role: "ADMIN",
      phone: "+1-555-900-0000"
    }
  });

  console.log("Seeded default credentials (Password: 'disaster_x_pass'):");
  console.log(`- Govt Officer: ${commander.email}`);
  console.log(`- Volunteer: ${volunteer.email}`);
  console.log(`- Citizen: ${citizen.email}`);
  console.log(`- Admin: ${admin.email}`);

  // Seed Incidents
  await prisma.incidentReport.createMany({
    data: [
      {
        title: "Severe Monsoon Waterlogging",
        description: "Water levels have risen up to 4 feet in Kurla and Dharavi low-lying areas. Municipal water pumps active.",
        category: "FLOOD",
        severity: "HIGH",
        status: "VERIFIED",
        latitude: 19.0600,
        longitude: 72.8800,
        aiSeverity: "HIGH",
        aiClassification: "Submerged vehicles, rising water levels",
        isDuplicate: false,
        reporterId: citizen.id
      },
      {
        title: "MIDC Industrial Fire (Navi Mumbai)",
        description: "Chemical containment fire propagating due to dry winds. Thermal plumes detected.",
        category: "FIRE",
        severity: "CRITICAL",
        status: "DISPATCHED",
        latitude: 19.1000,
        longitude: 73.0100,
        aiSeverity: "CRITICAL",
        aiClassification: "Active chemical fire flames, high particulate smoke",
        isDuplicate: false
      },
      {
        title: "Landslide / Retaining Wall Collapse",
        description: "Debris blocking traffic on Ghatkopar hillside road. Responders on site.",
        category: "COLLAPSED_BUILDING",
        severity: "MEDIUM",
        status: "SUBMITTED",
        latitude: 19.0860,
        longitude: 72.9080,
        aiSeverity: "MEDIUM",
        aiClassification: "Structural fracture debris, blockaded road",
        isDuplicate: false
      }
    ]
  });

  // Seed Resources
  await prisma.resource.createMany({
    data: [
      {
        name: "Search & Rescue Helicopter (Coast Guard)",
        category: "LOGISTICS",
        quantity: 3,
        latitude: 19.0520,
        longitude: 72.8220,
        status: "AVAILABLE",
        supplier: "Indian Navy / Coast Guard"
      },
      {
        name: "Clean Drinking Water Tankers (10k Liters)",
        category: "WATER",
        quantity: 15,
        latitude: 19.0650,
        longitude: 72.8900,
        status: "AVAILABLE",
        supplier: "BMC Water Department"
      },
      {
        name: "MRE Ration Meal Packs (Box of 50)",
        category: "FOOD",
        quantity: 120,
        latitude: 19.0150,
        longitude: 72.8500,
        status: "AVAILABLE",
        supplier: "Red Cross India"
      },
      {
        name: "Emergency Trauma & Surgical Kits",
        category: "MEDICAL",
        quantity: 80,
        latitude: 19.0025,
        longitude: 72.8420,
        status: "AVAILABLE",
        supplier: "KEM Medical Depots"
      }
    ]
  });

  // Seed Shelters
  await prisma.shelter.createMany({
    data: [
      {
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
        isAccessible: true
      },
      {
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
        isAccessible: true
      }
    ]
  });

  // Seed Hospitals
  await prisma.hospital.createMany({
    data: [
      {
        name: "Sion Lokmanya Tilak Municipal General Hospital",
        latitude: 19.0370,
        longitude: 72.8600,
        totalBeds: 800,
        availableBeds: 110,
        icuBeds: 90,
        availableIcu: 15,
        ventilators: 60,
        hasAmbulance: true,
        phone: "+91-22-2407-6381"
      }
    ]
  });

  // Seed Predictions
  await prisma.disasterPrediction.create({
    data: {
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
      economicLoss: 12.5,
      expectedTimeline: "6 hours until landfall",
      evacuationSuggestion: "Evacuate low-lying coastal areas in Mumbai Colaba and Marine Drive",
      aiExplanation: "Warm sea surface temperatures coupled with low shear wind have created a persistent cyclonic vortex tracking northeast towards the Mumbai harbour area."
    }
  });

  console.log("Prisma Database Seed Complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
