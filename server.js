const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = 8000;

// =============================
// Serve static files
// =============================
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/mobile", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "mobile.html"));
});

// 💳 Payment route
app.get("/pay", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "pay.html"));
});

// =============================
// Socket.IO logic
// =============================
let pcSocket = null;
let mobileSocket = null;

io.on("connection", (socket) => {
  console.log("🟢 New connection:", socket.id);

  // 💻 PC connects
  socket.on("registerPC", () => {
    pcSocket = socket;
    console.log("💻 PC connected:", socket.id);
  });

  // 📱 Mobile connects
  socket.on("registerMobile", () => {
    mobileSocket = socket;
    console.log("📱 Mobile connected:", socket.id);
    if (pcSocket) {
      pcSocket.emit("status", "✅ Mobile connected!");
    }
  });

  // 📦 File received from mobile → send to PC
  socket.on("fileData", (data) => {
    console.log(`📦 File received from mobile: ${data.fileName}`);
    if (pcSocket) {
      pcSocket.emit("fileReceived", data);
    }
  });

  // 💳 When mobile (pay.html) confirms payment
  socket.on("paymentDone", () => {
    console.log("💸 Payment confirmed!");
    if (pcSocket) {
      pcSocket.emit("paymentSuccess");
    }
  });

  // 🔴 Handle disconnects
  socket.on("disconnect", () => {
    console.log("🔴 Disconnected:", socket.id);
    if (socket.id === pcSocket?.id) pcSocket = null;
    if (socket.id === mobileSocket?.id) mobileSocket = null;
  });
});

// =============================
// Start Server
// =============================
server.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running at http://192.0.0.2:${PORT}`);
});