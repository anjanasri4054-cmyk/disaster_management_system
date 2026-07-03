import { PrismaClient } from "@prisma/client";

let prisma: any;
let isMockDb = false;

// Mock database storage for local testing fallback
export const mockDb: {
  users: any[];
  reports: any[];
  resources: any[];
  requests: any[];
  shelters: any[];
  hospitals: any[];
  predictions: any[];
  auditLogs: any[];
} = {
  users: [],
  reports: [],
  resources: [],
  requests: [],
  shelters: [],
  hospitals: [],
  predictions: [],
  auditLogs: [],
};

try {
  prisma = new PrismaClient();
  // Simple check connection on load
  prisma.$connect()
    .then(() => console.log("Prisma PostgreSQL connected successfully."))
    .catch((err: any) => {
      console.warn("Prisma failed to connect. Falling back to High-Fidelity Mock Memory Database.");
      isMockDb = true;
    });
} catch (e) {
  console.warn("Prisma client instantiation error. Falling back to High-Fidelity Mock Memory Database.");
  isMockDb = true;
}

export { prisma, isMockDb };
