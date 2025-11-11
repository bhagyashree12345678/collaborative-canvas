const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the 'client' directory
const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

// Base route to serve the index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

// ... (imports and app setup) ...
const drawingState = require('./drawing-state.js');

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // 1. Send the *entire* current drawing history to the new user
  socket.emit('draw:history', drawingState.getFullHistory());

  // 2. Listen for a new "stroke" from a client
  socket.on('draw:stroke', (stroke) => {
    // Add the stroke to the server's history
    const op = drawingState.addOperation(stroke);
    
    // Broadcast this new stroke to *everyone else*
    // This is an optimization: others just add the new line.
    socket.broadcast.emit('draw:stroke', op);

    // ... (imports and setup) ...
const drawingState = require('./drawing-state.js');
const users = {}; // { socket.id: { color: '...', cursor: {x,y} } }
const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFA500', '#800080', '#FFC0CB'];

function getRandomColor() {
  return colors[Math.floor(Math.random() * colors.length)];
}

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // 1. Create user
  users[socket.id] = {
    color: getRandomColor(),
    cursor: { x: 0, y: 0 }
  };

  // 2. Send user their info and the *full* user list
  socket.emit('user:init', { id: socket.id, color: users[socket.id].color });
  io.emit('user:list', users); // Send to all (including new user)

  // ... (rest of connection logic: draw:history, etc.) ...
  
  // 5. Listen for cursor movement
  socket.on('cursor:move', (pos) => {
    if (users[socket.id]) {
      users[socket.id].cursor = pos;
      // Broadcast cursor move
      socket.broadcast.emit('cursor:move', { id: socket.id, ...pos });
    }
  });

  // 6. Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    delete users[socket.id];
    // Broadcast the new user list
    io.emit('user:list', users);
  });
});
  });

  // 3. Listen for an "undo" command
  socket.on('draw:undo', () => {
    const newHistory = drawingState.undoOperation();
    if (newHistory) {
      // Broadcast the *entire new state* to *all clients*
      // This forces everyone to be in sync.
      io.emit('draw:sync', newHistory);
    }
  });

  // 4. Listen for a "redo" command
  socket.on('draw:redo', () => {
    const newHistory = drawingState.redoOperation();
    if (newHistory) {
      // Broadcast the *entire new state* to *all clients*
      io.emit('draw:sync', newHistory);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// ... (server.listen) ...

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});