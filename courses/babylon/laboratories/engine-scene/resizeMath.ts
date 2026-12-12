export function idealBuffer(cssWidth: number, cssHeight: number, dpr: number, scale: number) {
  const width = Math.max(1, Math.round(cssWidth * dpr * scale));
  const height = Math.max(1, Math.round(cssHeight * dpr * scale));
  return { width, height, pixels: width * height, rgbaBytes: width * height * 4 };
}

// Visual grid is intentionally sampled: one square cell represents a group of pixels.
// Equal spacing on both axes preserves the CSS aspect ratio even when the last cell is partial.
export function resolutionDiagram(cssWidth:number,cssHeight:number,dpr:number,scale:number){
  const ratio=Math.min(280/cssWidth,160/cssHeight);
  const width=cssWidth*ratio,height=cssHeight*ratio;
  const step=height/Math.max(2,Math.round(8*dpr*scale));
  const vertical=Array.from({length:Math.ceil(width/step)-1},(_,i)=>(i+1)*step).filter(x=>x<width-1e-8);
  const horizontal=Array.from({length:Math.ceil(height/step)-1},(_,i)=>(i+1)*step).filter(y=>y<height-1e-8);
  return {width,height,step,vertical,horizontal};
}
