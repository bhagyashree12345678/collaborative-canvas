# Real-Time Collaborative Canvas

A multi-user drawing application built with Vanilla JS, HTML5 Canvas, Node.js, and WebSockets.

## 🚀 Setup & Running

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Start the server:**
    ```bash
    npm start
    ```

3.  Open `http://localhost:3000` in your browser.

## 🧪 How to Test Multi-User Features

1.  Open `http://localhost:3000` in two or more different browser windows (or tabs).
2.  Draw in one window. The drawing will appear in all other windows in real-time.
3.  Move your mouse. Your cursor (a colored dot) will appear for other users.
4.  Click "Undo" or "Redo". The canvas state will sync for all users.
5.  The user list at the top will show all connected clients.

## ⏰ Time Spent
*(Fill this in based on your time)*
Example: 8 hours

## ⚠️ Known Limitations
* The application is not "room-based." All connected users share the same single canvas.
* The "Undo" and "Redo" actions are global and can be triggered by any user, which can be chaotic but follows the assignment requirements.
* Drawing history is not persisted and will be lost on server restart.