import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma, isMockDb, mockDb } from "../db";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "disaster_x_secret_key_123_abc";

// Helper to find a user
async function findUserByEmail(email: string) {
  if (isMockDb) {
    return mockDb.users.find(u => u.email === email);
  }
  return await prisma.user.findUnique({ where: { email } });
}

// Helper to create a user
async function createUser(userData: any) {
  if (isMockDb) {
    const newUser = {
      id: `usr_${Date.now()}`,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDb.users.push(newUser);
    return newUser;
  }
  return await prisma.user.create({ data: userData });
}

// POST: /api/auth/register
router.post("/register", async (req: any, res) => {
  try {
    const { email, password, name, phone, role } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser({
      email,
      password: hashedPassword,
      name,
      phone,
      role: role || "CITIZEN"
    });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
    
    // Log audit action
    const auditMsg = `User registered as ${user.role}`;
    if (isMockDb) {
      mockDb.auditLogs.push({ id: `log_${Date.now()}`, action: "REGISTER", details: auditMsg, createdAt: new Date() });
    } else {
      await prisma.auditLog.create({ data: { userId: user.id, action: "REGISTER", details: auditMsg } });
    }

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/auth/login
router.post("/login", async (req: any, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });

    // Log audit action
    const auditMsg = `User logged in`;
    if (isMockDb) {
      mockDb.auditLogs.push({ id: `log_${Date.now()}`, action: "LOGIN", details: auditMsg, createdAt: new Date() });
    } else {
      await prisma.auditLog.create({ data: { userId: user.id, action: "LOGIN", details: auditMsg } });
    }

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/auth/biometric
router.post("/biometric", async (req, res) => {
  try {
    const { email, type } = req.body; // type = 'face' | 'fingerprint'
    if (!email || !type) {
      return res.status(400).json({ error: "Email and biometric type are required" });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "User not registered for biometrics on this device" });
    }

    // Mock successful biometric matching
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });

    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST: /api/auth/otp-send
router.post("/otp-send", (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "Phone number is required" });
  }
  // Mock sending OTP SMS
  res.json({ success: true, message: "MFA OTP code sent successfully to " + phone });
});

// POST: /api/auth/otp-verify
router.post("/otp-verify", async (req, res) => {
  const { phone, code, email } = req.body;
  if (!phone || !code) {
    return res.status(400).json({ error: "Phone and code are required" });
  }

  // Mock code matching 
  if (code === "123456" || code === "654321") {
    const user = await findUserByEmail(email || "");
    if (user) {
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
      return res.json({
        success: true,
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
      });
    }
    return res.json({ success: true, message: "OTP matched successfully" });
  }
  
  res.status(400).json({ error: "Invalid OTP code" });
});

export default router;
