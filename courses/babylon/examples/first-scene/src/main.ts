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
const render = () => { if (!disposed) scene.render(); };
const resize = () => { if (!disposed) engine.resize(); };

function dispose() {
  if (disposed) return;
  disposed = true;
  window.removeEventListener('pagehide', onPageHide);
  window.removeEventListener('resize', resize);
  try {
    engine.stopRenderLoop(render);
  } finally {
    try { scene.dispose(); } finally { engine.dispose(); }
  }
}
function onPageHide(event: PageTransitionEvent) {
  if (!event.persisted) dispose();
}
try {
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', onPageHide);
  engine.runRenderLoop(render);
  if (import.meta.hot) import.meta.hot.dispose(dispose);
} catch (error) {
  // The scene already exists: release the whole application on startup failure.
  try { dispose(); }
  catch (cleanupError) { throw new AggregateError([error, cleanupError], 'Startup and cleanup failed'); }
  throw error;
}
