import { drawLine, redrawCanvas } from './canvas.js';
import { initSocket } from './websocket.js'; // We'll create this next

// --- Get DOM Elements ---
const canvas = document.getElementById('drawing-canvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('color-picker');
const strokeWidth = document.getElementById('stroke-width');
const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
// ... (canvas, ctx, etc.) ...
const userListEl = document.getElementById('user-list');
const cursorOverlay = document.getElementById('cursor-overlay');
// --- Canvas Setup ---
canvas.width = 800;
canvas.height = 600;

// --- State Variables ---
let isDrawing = false;
let lastX, lastY;
let currentStroke = []; // Holds segments {x0,y0,x1,y1} for the *current* drag
let localHistory = []; // This client's copy of the "true" history
// ... (isDrawing, lastX, etc.) ...
let localUser = {}; // { id: '...', color: '...' }
const cursors = {}; // { id: '...' } -> DOM element

// --- Initialize WebSocket Connection ---
// We pass our event handlers to the socket module
const socket = initSocket({
  onHistory: (history) => {
    localHistory = history;
    redrawCanvas(ctx, canvas, localHistory);
  },
  onDraw: (stroke) => {
    localHistory.push(stroke);
    // Optimization: Just draw the new stroke, don't redraw everything
    stroke.segments.forEach(seg => {
      drawLine(ctx, seg.x0, seg.y0, seg.x1, seg.y1, stroke.color, stroke.width);
    });
  },
  onSync: (history) => {
    localHistory = history;
    redrawCanvas(ctx, canvas, localHistory);
  },
  
  // --- ADD THESE NEW HANDLERS ---
  onUserInit: (user) => {
    localUser = user;
    colorPicker.value = user.color; // Set our color
  },
  onUserList: (users) => {
    updateUserList(users);
    updateCursorList(users);
  },
  onCursorMove: (data) => {
    updateCursor(data.id, data.x, data.y);
  }
});

// ... (code from inside initSocket) ...
// This is the closing parenthesis of initSocket

// --- ADD NEW HANDLER FUNCTIONS HERE ---
function updateUserList(users) {
  userListEl.innerHTML = ''; // Clear list
  for (const id in users) {
    const user = users[id];
    const userEl = document.createElement('div');
    userEl.className = 'user-item';
    userEl.style.color = user.color;
    userEl.textContent = `User ${id.substring(0, 4)} ${id === localUser.id ? '(You)' : ''}`;
    userListEl.appendChild(userEl);
  }
}

function updateCursorList(users) {
  // ... (code for updateCursorList) ...
}

function createCursor(id, color) {
  // ... (code for createCursor) ...
}

function updateCursor(id, x, y) {
  // ... (code for updateCursor) ...
}




// --- Event Handlers ---
function startDrawing(e) {
  isDrawing = true;
  lastX = e.offsetX;
  lastY = e.offsetY;
  currentStroke = []; // Start a new stroke buffer
}

function draw(e) {
  if (!isDrawing) return;
  const newX = e.offsetX;
  const newY = e.offsetY;
  const color = colorPicker.value;
  const width = strokeWidth.value;

  // Draw locally *immediately* for responsiveness
  drawLine(ctx, lastX, lastY, newX, newY, color, width);

  // Add this segment to our "stroke" buffer
  currentStroke.push({ x0: lastX, y0: lastY, x1: newX, y1: newY });
  
  lastX = newX;
  lastY = newY;
}

function stopDrawing() {
  if (!isDrawing) return;
  isDrawing = false;

  // If we drew anything, send the complete stroke to the server
  if (currentStroke.length > 0) {
    const stroke = {
      color: colorPicker.value,
      width: strokeWidth.value,
      segments: currentStroke
    };
    // Send the "stroke" event
    socket.emit('draw:stroke', stroke);
    
    // Add to our *local* history immediately
    // This handles the case of drawing on top of an "undone" state
    localHistory.push(stroke);
  }
  currentStroke = []; // Clear the buffer
}

// --- Attach Listeners ---
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', (e) => {
  // ADD THIS LINE:
  socket.emit('cursor:move', { x: e.offsetX, y: e.offsetY });
  
  // The rest of the function stays the same:
  if (isDrawing) {
    draw(e); // Note: In Phase 3, we inlined the 'draw' function here.
  }
});
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

undoBtn.addEventListener('click', () => {
  socket.emit('draw:undo');
});

redoBtn.addEventListener('click', () => {
  socket.emit('draw:redo');
});