import express from "express";
import { createServer } from "http";
import { setupVite, log } from "./vite";
import router from "./routes";

const PORT = process.env.PORT || 5000;

const app = express();
const server = createServer(app);

// Add middleware for parsing JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add API routes BEFORE Vite middleware
app.use(router);

// Serve static files from public directory
app.use(express.static("public"));

if (process.env.NODE_ENV === "development") {
  await setupVite(app, server);
}

server.listen(PORT, "0.0.0.0", () => {
  log(`serving on port ${PORT}`);
});