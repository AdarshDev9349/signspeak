declare module '@mediapipe/drawing_utils' {
  export function drawConnectors(
    ctx: CanvasRenderingContext2D,
    landmarks: Array<{ x: number; y: number; z?: number }>,
    connections: Array<[number, number]>,
    options?: { color?: string; lineWidth?: number }
  ): void;

  export function drawLandmarks(
    ctx: CanvasRenderingContext2D,
    landmarks: Array<{ x: number; y: number; z?: number }>,
    options?: { color?: string; lineWidth?: number; radius?: number }
  ): void;
}
