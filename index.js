import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Routes
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";
import kbRoutes from "./routes/kb.js";
import agentRoutes from "./routes/agent.js";
import auditRoutes from "./routes/audit.js";
import configRoutes from "./routes/config.js";

// Services
import makeAgent from "./services/agent.js";

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/kb", kbRoutes);
app.use("/api/agent", agentRoutes);
app.use("/api", auditRoutes); // e.g., GET /api/tickets/:id/audit
app.use("/api/config", configRoutes);

// Health check endpoint
app.get("/healthz", (req, res) => {
  res.json({ status: "ok" });
});

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    // Create agent service and attach to app
    const agent = makeAgent();
    app.set("agent", agent);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1); // exit process if DB connection fails
  });
