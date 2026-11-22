export const HORIZONTAL_PADDING = 20;
export const MAX_WIDTH = 480;

export function contentWidth(width: number): number {
  return Math.min(width, MAX_WIDTH);
}
