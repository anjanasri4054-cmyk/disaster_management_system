import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth";
import incidentsRouter from "./routes/incidents";
import resourcesRouter from "./routes/resources";
import predictionsRouter from "./routes/predictions";
import sheltersRouter from "./routes/shelters";
import hospitalsRouter from "./routes/hospitals";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Socket.IO Connection Handler
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  socket.on("join-room", (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room: ${room}`);
  });

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Attach Socket.IO to requests for use in routers
app.use((req: any, res, next) => {
  req.io = io;
  next();
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date() });
});

// Register routes
app.use("/api/auth", authRouter);
app.use("/api/incidents", incidentsRouter);
app.use("/api/resources", resourcesRouter);
app.use("/api/predictions", predictionsRouter);
app.use("/api/shelters", sheltersRouter);
app.use("/api/hospitals", hospitalsRouter);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

server.listen(PORT, () => {
  console.log(`DISASTER-X Express engine listening on port ${PORT}`);
});
