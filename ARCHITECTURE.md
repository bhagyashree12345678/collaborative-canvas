# Application Architecture

## 1. Data Flow Diagram (Drawing)

This diagram shows the "happy path" for a single user drawing a line.

(Client A) -- 1. Mouse Drag --> [Client A: Local Draw & Buffer]
    |
    -- 2. Mouse Up --> [Client A: socket.emit('draw:stroke', strokeData)]
    |
    -----------------> (Node.js Server) -- 3. Receives 'draw:stroke' --> [server/drawing-state.js]
                                |
                                -- 4. addOperation(strokeData) --> (Server History Stack)
                                |
                                -- 5. socket.broadcast.emit('draw:stroke', op) --> (All Other Clients)
                                                                            |
                                                                            --> (Client B) -- 6. Receives 'draw:stroke' --> [Client B: Draws stroke]
                                                                            |
                                                                            --> (Client C) -- 6. Receives 'draw:stroke' --> [Client C: Draws stroke]

## 2. WebSocket Protocol

Defines the messages sent between client and server.

### Client-to-Server (`socket.emit`)

* `draw:stroke (stroke)`: Sent on `mouseup` after a user finishes drawing. Contains the full operation object (`{ color, width, segments: [...] }`).
* `draw:undo`: Sent when a user clicks "Undo".
* `draw:redo`: Sent when a user clicks "Redo".
* `cursor:move (pos)`: Sent on *every* `mousemove` event. Contains `{ x, y }` coordinates.

### Server-to-Client (`socket.on`)

* `user:init (data)`: Sent *only to the new user* on connect. Contains `{ id, color }`.
* `user:list (users)`: Sent to *all users* when anyone connects or disconnects. Contains the full `users` object.
* `draw:history (history)`: Sent *only to the new user* on connect. Contains the *entire* drawing history array.
* `draw:stroke (stroke)`: Sent to *all other users* when one user finishes a stroke.
* `draw:sync (history)`: Sent to *all users* after an "Undo" or "Redo". Contains the *new* complete history. This forces all clients to redraw and be consistent.
* `cursor:move (data)`: Sent to *all other users* when one user moves their mouse. Contains `{ id, x, y }`.

## 3. Undo/Redo Strategy

The core of this system is **server-authoritative state**.

1.  **State:** The server (`server/drawing-state.js`) maintains two arrays: `history` and `undoneHistory`.
2.  **Draw:** A new `draw:stroke` operation is pushed onto the `history` stack, and `undoneHistory` is cleared.
3.  **Undo:** The server pops the last operation from `history` and pushes it onto `undoneHistory`.
4.  **Redo:** The server pops the last operation from `undoneHistory` and pushes it onto `history`.
5.  **Synchronization:** After an Undo or Redo, the server **does not** just send an "undo" command. Instead, it **broadcasts the entire new `history` array** to all clients via the `draw:sync` event.
6.  **Client-Side:** When a client receives `draw:sync`, it *deletes its local canvas* and redraws it from scratch using the new `history` array.

This strategy is robust. It guarantees that all clients will *always* be consistent with the server's state, even if messages are dropped or delayed. It sacrifices some performance (a full redraw) for guaranteed consistency.

## 4. Conflict Resolution

* **Drawing:** Handled by server-side serialization. All "stroke" operations are added to the `history` array one by one. There are no "conflicts" in the traditional sense. If two users draw in the same spot, the operation that arrives at the server last will be drawn "on top."
* **Undo:** Handled by global state. If User A clicks "Undo" while User B is drawing, User A's "Undo" command will be processed. The server will `draw:sync` all clients to the previous state. User B's "stroke" (which they just completed) will be received by the server *after* the undo, and will be added to the *new* (post-undo) history. This is the desired, if "chaotic," behavior.

## 5. Performance Decisions

* **Local Draw First:** The client draws *immediately* on its own canvas during `mousemove` (in `main.js`). This provides 60 FPS responsiveness for the *local* user.
* **Batched Events:** Drawing data is *not* sent on every `mousemove`. This would flood the server. Instead, segments are batched into a `currentStroke` array and sent as a single `draw:stroke` event on `mouseup`.
* **Optimistic Broadcast:** When a new stroke is added, the server *only* broadcasts that new stroke (`draw:stroke`) rather than the full history. Clients optimistically add this to their local state. This is much faster than a full `draw:sync` on every stroke.
* **State Sync on Undo:** The *only* time a full `draw:sync` and client-side redraw is forced is after an Undo/Redo, where it is necessary to guarantee consistency.