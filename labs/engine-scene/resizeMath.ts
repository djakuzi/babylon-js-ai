export function idealBuffer(cssWidth: number, cssHeight: number, dpr: number, scale: number) {
  const width = Math.max(1, Math.round(cssWidth * dpr * scale));
  const height = Math.max(1, Math.round(cssHeight * dpr * scale));
  return { width, height, pixels: width * height, rgbaBytes: width * height * 4 };
}
