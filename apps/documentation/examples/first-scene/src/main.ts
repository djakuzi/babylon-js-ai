import { Engine } from '@babylonjs/core';
import { createWorld } from './world';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#renderCanvas');
if (!canvas) throw new Error('Canvas not found');
if (!Engine.isSupported()) throw new Error('WebGL unavailable');

const engine = new Engine(canvas, true);
const { scene } = createWorld(engine, canvas);
const render = () => scene.render();
const resize = () => engine.resize();
engine.runRenderLoop(render);
window.addEventListener('resize', resize);

function dispose() {
  window.removeEventListener('resize', resize);
  engine.stopRenderLoop(render);
  try { scene.dispose(); } finally { engine.dispose(); }
}
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) dispose();
});
if (import.meta.hot) import.meta.hot.dispose(dispose);
