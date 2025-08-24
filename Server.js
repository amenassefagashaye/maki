const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from "public" folder
app.use(express.static("public"));

// Multiplayer logic
let rooms = {};

io.on("connection", (socket) => {
  console.log("New player connected:", socket.id);

  // Join a room
  socket.on("joinRoom", (room) => {
    if (!rooms[room]) rooms[room] = [];
    rooms[room].push(socket.id);
    socket.join(room);
    io.to(room).emit("updatePlayers", rooms[room]);
  });

  // Bingo call
  socket.on("bingoCall", (data) => {
    io.to(data.room).emit("bingoUpdate", data);
  });

  // Disconnect
  socket.on("disconnect", () => {
    for (const room in rooms) {
      rooms[room] = rooms[room].filter(id => id !== socket.id);
      io.to(room).emit("updatePlayers", rooms[room]);
    }
    console.log("Player disconnected:", socket.id);
  });
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
