export const minimumSize = { width: 420, height: 320 };
export type WindowBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export function windowGeometry(viewportWidth: number, viewportHeight: number) {
  const width = Math.min(880, Math.max(0, viewportWidth - 32));
  const height = Math.min(640, Math.max(0, viewportHeight - 152));
  return {
    width,
    height,
    minX: 8,
    maxX: Math.max(8, viewportWidth - width - 8),
    minY: 44,
    maxY: Math.max(44, viewportHeight - height - 100),
  };
}
export function fitBounds(
  bounds: WindowBounds,
  viewportWidth: number,
  viewportHeight: number,
): WindowBounds {
  const width = Math.min(bounds.width, Math.max(0, viewportWidth - 16));
  const height = Math.min(bounds.height, Math.max(0, viewportHeight - 144));
  return {
    width,
    height,
    x: Math.max(8, Math.min(bounds.x, viewportWidth - width - 8)),
    y: Math.max(44, Math.min(bounds.y, viewportHeight - height - 100)),
  };
}
export function clampPosition(
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number,
) {
  const size = windowGeometry(viewportWidth, viewportHeight);
  const fitted = fitBounds({ x, y, ...size }, viewportWidth, viewportHeight);
  return { x: fitted.x, y: fitted.y };
}
export function resizeBounds(
  origin: WindowBounds,
  edge: string,
  dx: number,
  dy: number,
  vw: number,
  vh: number,
): WindowBounds {
  let { x, y, width, height } = origin;
  const minWidth = Math.min(minimumSize.width, vw - 16);
  const minHeight = Math.min(minimumSize.height, vh - 144);
  if (edge.includes("e"))
    width = Math.max(minWidth, Math.min(origin.width + dx, vw - x - 8));
  if (edge.includes("s"))
    height = Math.max(minHeight, Math.min(origin.height + dy, vh - y - 100));
  if (edge.includes("w")) {
    x = Math.max(
      8,
      Math.min(origin.x + dx, origin.x + origin.width - minWidth),
    );
    width = origin.x + origin.width - x;
  }
  if (edge.includes("n")) {
    y = Math.max(
      44,
      Math.min(origin.y + dy, origin.y + origin.height - minHeight),
    );
    height = origin.y + origin.height - y;
  }
  return { x, y, width, height };
}
