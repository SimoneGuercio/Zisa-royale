const express = require("express");
const http = require("node:http");
const { randomBytes } = require("node:crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 200_000 });
const rooms = new Map();

app.get("/", (_request, response) =>
  response.sendFile("index.html", { root: __dirname }),
);
app.use("/public", express.static(__dirname + "/public"));
app.use("/backups", express.static(__dirname + "/backups"));
app.use("/vendor/fflate", express.static(__dirname + "/node_modules/fflate"));
app.use("/vendor/three", express.static(__dirname + "/node_modules/three"));

io.on("connection", (socket) => {
  function leave() {
    const room = rooms.get(socket.data.room);
    if (!room) return;
    socket.to(room.code).emit("peer-left");
    rooms.delete(room.code);
    for (const id of room.players) {
      const peer = io.sockets.sockets.get(id);
      if (!peer) continue;
      peer.leave(room.code);
      delete peer.data.room;
    }
  }

  socket.on("create", () => {
    leave();
    let code;
    do {
      code = randomBytes(3).toString("hex").toUpperCase();
    } while (rooms.has(code));
    rooms.set(code, { code, players: [socket.id], last: 0 });
    socket.data.room = code;
    socket.join(code);
    socket.emit("room", code);
  });

  socket.on("join", (value) => {
    if (typeof value !== "string") return;
    const code = value.trim().toUpperCase();
    const room = rooms.get(code);
    if (
      !room ||
      room.players.length !== 1 ||
      room.players.includes(socket.id)
    ) {
      socket.emit("notice", "Stanza non disponibile");
      return;
    }
    leave();
    room.players.push(socket.id);
    socket.data.room = code;
    socket.join(code);
    room.players.forEach((id, i) =>
      io.to(id).emit("start", { host: i === 0, code }),
    );
  });

  socket.on("state", (snapshot) => {
    const room = rooms.get(socket.data.room);
    if (
      !room ||
      room.players[0] !== socket.id ||
      room.players.length !== 2 ||
      Date.now() - room.last < 40 ||
      !Array.isArray(snapshot?.units) ||
      !Array.isArray(snapshot?.towers) ||
      !Array.isArray(snapshot?.hand) ||
      !Array.isArray(snapshot?.queue)
    )
      return;
    room.last = Date.now();
    socket.to(room.code).emit("state", snapshot);
  });

  socket.on("deploy", (command) => {
    const room = rooms.get(socket.data.room);
    if (
      !room ||
      room.players[1] !== socket.id ||
      !Number.isInteger(command?.card) ||
      !Number.isFinite(command.x) ||
      !Number.isFinite(command.y)
    )
      return;
    io.to(room.players[0]).emit("deploy", command);
  });

  socket.on("leave", leave);
  socket.on("disconnect", leave);
});
server.listen(process.env.PORT || 3000);
