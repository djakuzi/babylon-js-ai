import { Engine } from '@babylonjs/core';
import { createWorld } from './world';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#renderCanvas');
if (!canvas) throw new Error('Canvas not found');
if (!Engine.isSupported()) throw new Error('WebGL unavailable');

const engine = new Engine(canvas, true);
const world = (() => {
  try { return createWorld(engine, canvas); }
  catch (error) { engine.dispose(); throw error; }
})();
const { scene } = world;
let disposed = false;
const render = () => scene.render();
const resize = () => engine.resize();
engine.runRenderLoop(render);
window.addEventListener('resize', resize);

function dispose() {
  if (disposed) return;
  disposed = true;
  window.removeEventListener('pagehide', onPageHide);
  window.removeEventListener('resize', resize);
  engine.stopRenderLoop(render);
  try { scene.dispose(); } finally { engine.dispose(); }
}
function onPageHide(event: PageTransitionEvent) {
  if (!event.persisted) dispose();
}
window.addEventListener('pagehide', onPageHide);
if (import.meta.hot) import.meta.hot.dispose(dispose);
