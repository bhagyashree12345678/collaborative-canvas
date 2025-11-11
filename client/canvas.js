/**
 * A utility function to draw a single line segment on the canvas.
 */
export function drawLine(ctx, x0, y0, x1, y1, color, width) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round'; // Makes lines smoother
  ctx.stroke();
  ctx.closePath();
}

/**
 * A function to redraw the entire canvas from a history of strokes.
 * A "stroke" is an object with { color, width, segments: [...] }
 * A "segment" is { x0, y0, x1, y1 }
 */
export function redrawCanvas(ctx, canvas, history) {
  // Clear the canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Redraw each stroke
  history.forEach(stroke => {
    stroke.segments.forEach(seg => {
      drawLine(ctx, seg.x0, seg.y0, seg.x1, seg.y1, stroke.color, stroke.width);
    });
  });
}