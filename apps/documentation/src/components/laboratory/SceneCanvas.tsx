import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@babylonjs/core';
import type { LabScene, SceneLoader } from '../../runtime/sceneContract';
import { shouldRender } from '../../runtime/renderGate';

type Props<P> = {
  parameters: P;
  loadScene: SceneLoader<P>;
  resetVersion: number;
  label: string;
  continuous?: boolean;
  retainFrame?: boolean;
  stepRequest?: number;
  onFrame?: () => void;
};

export default function SceneCanvas<P>({ parameters, loadScene, resetVersion, label, continuous = true, retainFrame = false, stepRequest = 0, onFrame }: Props<P>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<LabScene<P> | null>(null);
  const latest = useRef(parameters);
  const mode = useRef({ continuous, stepRequest, onFrame });
  const control = useRef<((step: boolean) => void) | null>(null);
  const reportFailure = useRef<((error: unknown) => void) | null>(null);
  useEffect(() => {
    const requested = stepRequest !== mode.current.stepRequest;
    mode.current = { continuous, stepRequest, onFrame };
    control.current?.(requested && !continuous);
  }, [continuous, stepRequest, onFrame]);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    latest.current = parameters;
    try { sceneRef.current?.update(parameters); } catch(error) { reportFailure.current?.(error); }
  }, [parameters]);

  useEffect(() => {
    try { sceneRef.current?.resetView(); } catch(error) { reportFailure.current?.(error); }
  }, [resetVersion]);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;
    const canvas: HTMLCanvasElement = element;
    let cancelled = false;
    let failed = false;
    let engine: Engine | undefined;
    let lab: LabScene<P> | undefined;
    let observer: IntersectionObserver | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let intersecting = typeof IntersectionObserver === 'undefined';
    let running = false;
    let contextLost = false;
    let pendingStep = false;
    let rendered = false;
    canvas.removeAttribute('data-rendered');

    const stop = () => {
      if (running) engine?.stopRenderLoop(render);
      running = false;
    };
    const cleanup = () => {
      stop();
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      sceneRef.current = null;
      control.current = null;
      reportFailure.current = null;
      try { lab?.scene.dispose(); } finally { engine?.dispose(); }
      lab = undefined;
      engine = undefined;
    };
    function fail(error: unknown) {
      if (cancelled || failed) return;
      failed = true;
      setMessage(error instanceof Error ? error.message : 'Не удалось создать или отрисовать сцену.');
      setStatus('error');
      cleanup();
    }
    function render() {
      try {
        if (!lab) return;
        // A manual step must not be consumed while materials are still compiling.
        if (retainFrame && !rendered && !lab.scene.isReady()) return;
        lab.scene.render();
        if (!rendered) { rendered = true; canvas.dataset.rendered = 'true'; }
        mode.current.onFrame?.();
        if (!mode.current.continuous) {
          pendingStep = false;
          stop();
          setPaused(true);
        }
      } catch (error) { fail(error); }
    }
    function sync() {
      if (cancelled || failed || !engine || !lab) return;
      const active = shouldRender({
        active: !contextLost && (mode.current.continuous || pendingStep),
        intersecting,
        documentVisible: document.visibilityState === 'visible',
      });
      if (active && !running) {
        running = true;
        engine.resize();
        engine.runRenderLoop(render);
      } else if (!active) stop();
      setPaused(!active);
    }
    function resize() {
      if (!cancelled && !failed && engine && canvas.clientWidth && canvas.clientHeight) engine.resize();
    }
    function onLost(event: Event) {
      event.preventDefault();
      contextLost = true;
      rendered = false;
      canvas.removeAttribute('data-rendered');
      sync();
    }
    function onRestored() {
      contextLost = false;
      sync();
    }

    reportFailure.current = fail;
    control.current = (step) => {
      if (mode.current.continuous) pendingStep = false;
      else if (step) pendingStep = true;
      sync();
    };

    async function initialize() {
      try {
        const [{ Engine }, createScene] = await Promise.all([
          import('@babylonjs/core/Engines/engine'), loadScene(),
        ]);
        if (cancelled) return;
        if (!Engine.isSupported()) throw new Error('WebGL недоступен в этом браузере.');
        engine = new Engine(canvas, true, { preserveDrawingBuffer: retainFrame, stencil: true }, true);
        lab = createScene(engine, canvas);
        sceneRef.current = lab;
        lab.update(latest.current);
        if (typeof IntersectionObserver !== 'undefined') {
          observer = new IntersectionObserver(([entry]) => {
            intersecting = Boolean(entry?.isIntersecting);
            sync();
          }, { threshold: 0 });
          observer.observe(canvas);
        }
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(canvas);
        } else window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', sync);
        canvas.addEventListener('webglcontextlost', onLost);
        canvas.addEventListener('webglcontextrestored', onRestored);
        setStatus('ready');
        sync();
      } catch (error) { fail(error); }
    }
    setStatus('loading');
    void initialize();
    return () => { cancelled = true; cleanup(); };
  }, [loadScene, retainFrame]);

  return (
    <div className="lab-viewport">
      <canvas ref={canvasRef} tabIndex={0} aria-label={label} className="lab-canvas" />
      {status === 'loading' && <p className="lab-overlay" role="status">Инициализация WebGL…</p>}
      {status === 'error' && <div className="lab-overlay" role="alert"><strong>Не удалось запустить сцену</strong><p>{message}</p><p>Код, параметры и задания остаются доступными. Остановите лабораторию и запустите снова для повторной попытки.</p></div>}
      {status === 'ready' && paused && <span className="lab-paused" role="status">Рендеринг приостановлен</span>}
    </div>
  );
}
