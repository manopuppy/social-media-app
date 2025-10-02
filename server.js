const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const { Server } = require("socket.io");
dotenv.config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const chatRoutes = require("./routes/chatRoutes");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/chats", chatRoutes);

// HTTP + Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// simple in-memory mapping userId -> socketId (for demo; production should be persistent)
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("user:online", (userId) => {
    onlineUsers.set(userId, socket.id);
    io.emit("online:update", Array.from(onlineUsers.keys()));
  });

  socket.on("chat:send", async ({ from, to, text }) => {
    try {
      // save message
      const msg = await Message.create({ from, to, text });
      const toSocket = onlineUsers.get(to);
      if(toSocket){
        io.to(toSocket).emit("chat:receive", msg);
      }
      // echo back to sender
      socket.emit("chat:sent", msg);
    } catch(err){
      console.error("chat send error", err);
    }
  });

  socket.on("disconnect", () => {
    // remove user mapping if exists
    for(const [userId, sockId] of onlineUsers.entries()){
      if(sockId === socket.id) onlineUsers.delete(userId);
    }
    io.emit("online:update", Array.from(onlineUsers.keys()));
    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/socialapp")
  .then(()=> {
    server.listen(PORT, ()=> console.log("Server+Socket running on port", PORT));
  })
  .catch(err => console.error(err));
