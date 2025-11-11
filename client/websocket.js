/**
 * Initializes the WebSocket connection and sets up listeners.
 * @param {object} handlers - Callbacks for socket events.
 * @param {function} handlers.onHistory - (history) => {}
 * @param {function} handlers.onDraw - (stroke) => {}
 * @param {function} handlers.onSync - (history) => {}
 */
export function initSocket(handlers) {
  const socket = io(); // Connects to the server

  socket.on('connect', () => {
    console.log('Connected to server:', socket.id);
  });

  // --- Listen for Server Events ---
  socket.on('user:init', handlers.onUserInit);
  socket.on('user:list', handlers.onUserList);
  socket.on('cursor:move', handlers.onCursorMove);

  // Receives the full history on first connect
  socket.on('draw:history', (history) => {
    console.log('Received full history');
    handlers.onHistory(history);
  });

  // Receives a new stroke from another user
  socket.on('draw:stroke', (stroke) => {
    console.log('Received new stroke');
    handlers.onDraw(stroke);
  });

  // Receives a full history sync (after an undo/redo)
  socket.on('draw:sync', (history) => {
    console.log('Received full sync');
    handlers.onSync(history);
  });

  return socket; // Return the socket object so main.js can emit
}