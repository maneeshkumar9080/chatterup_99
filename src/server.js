import "dotenv/config";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { connectToDatabase } from "./config/db.js";
import { registerChatSocket } from "./sockets/chatSocket.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "..", "public");

app.use(express.json());
app.use(express.static(publicDir));

app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true, service: "chatterup" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

registerChatSocket(io);

const PORT = Number(process.env.PORT || 3000);

async function bootstrap() {
  try {
    await connectToDatabase(process.env.MONGODB_URI);
    server.listen(PORT, () => {
      console.log(`ChatterUp server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

bootstrap();
