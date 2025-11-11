// This module is the "single source of truth" for the canvas state.

// history holds all committed "stroke" operations
let history = []; 
// undoneHistory holds operations that have been undone, for "redo"
let undoneHistory = [];

/**
 * A "stroke" operation
 * { type: 'stroke', color: '...', width: 5, segments: [{x0,y0,x1,y1}, ...] }
 */

function addOperation(op) {
  history.push(op);
  undoneHistory = []; // A new operation clears the "redo" stack
  console.log('History length:', history.length);
  return op;
}

function undoOperation() {
  if (history.length === 0) return null;
  
  const opToUndo = history.pop();
  undoneHistory.push(opToUndo);
  console.log('Undo. History length:', history.length);
  // We don't return the undone op. We return the *new state*.
  return history; 
}

function redoOperation() {
  if (undoneHistory.length === 0) return null;
  
  const opToRedo = undoneHistory.pop();
  history.push(opToRedo);
  console.log('Redo. History length:', history.length);
  return history;
}

function getFullHistory() {
  return history;
}

module.exports = {
  addOperation,
  undoOperation,
  redoOperation,
  getFullHistory
};