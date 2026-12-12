import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@babylonjs/core';
import type { LabScene, SceneLoader } from './sceneContract';
import { latestIntersection, shouldRender } from '../../../packages/laboratory-core/renderGate';
import { createCleanupScope } from '../../../packages/laboratory-core/cleanupScope';

// Opt-in audit IDs are per document; normal sessions never publish telemetry.
let nextAuditId = 0;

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
  const applyParameters = useRef<(() => void) | null>(null);
  const resetScene = useRef<(() => void) | null>(null);
  const latest = useRef(parameters);
  const mode = useRef({ continuous, stepRequest, onFrame });
  const control = useRef<((step: boolean) => void) | null>(null);
  useEffect(() => {
    const requested = stepRequest !== mode.current.stepRequest;
    mode.current = { continuous, stepRequest, onFrame };
    control.current?.(requested && !continuous);
  }, [continuous, stepRequest, onFrame]);

  const [status, setStatus] = useState<'loading' | 'ready' | 'lost' | 'error'>('loading');
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    latest.current = parameters;
    applyParameters.current?.();
  }, [parameters]);

  useEffect(() => {
    resetScene.current?.();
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
    let contextEpoch = 0;
    let pendingReset = false;
    let detachContext: (() => void) | undefined;
    const ownership = createCleanupScope();
    let pendingStep = false;
    let rendered = false;
    canvas.removeAttribute('data-rendered');

    // Read-only observation of the owned runtime. The test receives numbers
    // and labels, never an Engine, Scene, Mesh or a command interface.
    const auditing = document.documentElement.dataset.labAudit === 'true';
    const auditId = auditing ? ++nextAuditId : 0;
    let auditFrames = 0;
    let sceneDisposals = 0;
    let engineDisposals = 0;
    let releaseReported = false;
    const disposalOrder: string[] = [];
    function audit(phase: string, extra: Record<string, unknown> = {}, owned = engine) {
      if (!auditing) return;
      window.dispatchEvent(new CustomEvent('academy:lab-audit', {detail:{
        id:auditId, label, phase, frames:auditFrames, sceneDisposals, engineDisposals,
        disposalOrder:[...disposalOrder], loops:owned?.activeRenderLoops.length ?? 0,
        scenes:owned?.scenes.length ?? 0, buffer:[canvas.width,canvas.height],
        css:[canvas.clientWidth,canvas.clientHeight], connected:canvas.isConnected,
        ...extra,
      }}));
    }

    function auditParameters(phase: string) {
      if (auditing && lab?.auditSnapshot) audit(phase, {snapshot:lab.auditSnapshot()});
    }

    const stop = () => {
      if (!running) return;
      running = false;
      engine?.stopRenderLoop(render);
      audit('loop-stopped');
    };
    const cleanup = () => {
      const ownedEngine=engine;
      const errors=ownership.close([
      () => {applyParameters.current = null; resetScene.current = null; control.current = null; canvas.removeAttribute('data-rendered');},
      stop,
      () => observer?.disconnect(),
      () => resizeObserver?.disconnect(),
      () => window.removeEventListener('resize', resize),
      () => document.removeEventListener('visibilitychange', sync),
      () => detachContext?.(),
      () => lab?.scene.dispose(),
      () => engine?.dispose(),
      () => {lab = undefined; engine = undefined;},
      ]);
      if(auditing&&!releaseReported){
        releaseReported=true;
        audit('released',{errors:errors.map(error=>String(error))},ownedEngine);
      }
      return errors;
    };
    function fail(error: unknown) {
      if (cancelled || failed) return;
      failed = true;
      const errors = cleanup();
      const reason = error instanceof Error ? error.message : 'Не удалось создать или отрисовать сцену.';
      setMessage(reason + (errors.length ? ' При освобождении ресурсов также возникла ошибка.' : ''));
      if (errors.length) console.error('Laboratory cleanup failed', errors);
      setStatus('error');
    }
    function render() {
      try {
        if (cancelled || failed || contextLost || !lab) return;
        // A manual step must not be consumed while materials are still compiling.
        if (retainFrame && !rendered && !lab.scene.isReady()) return;
        lab.scene.render();
        if(auditing)auditFrames++;
        const firstFrame=!rendered;
        if (!rendered) { rendered = true; canvas.dataset.rendered = 'true'; }
        mode.current.onFrame?.();
        if (!mode.current.continuous) {
          pendingStep = false;
          stop();
          setPaused(true);
        }
        if(firstFrame||!mode.current.continuous)audit('frame',{manual:!mode.current.continuous});
        if(auditing&&lab.auditLive&&(firstFrame||auditFrames%8===0))auditParameters('frame-sampled');
      } catch (error) { fail(error); }
    }
    function sync() {
      if (cancelled || failed || !engine || !lab) return;
      try {
        const active = shouldRender({
          active: !contextLost && (mode.current.continuous || pendingStep),
          intersecting,
          documentVisible: document.visibilityState === 'visible',
        });
        if (active && !running) {
          resize();
          if (failed) return;
          running = true;
          engine.runRenderLoop(render);
          audit('loop-started');
        } else if (!active) stop();
        setPaused(!active);
      } catch(error) { fail(error); }
    }
    function resize() {
      if (cancelled || failed || contextLost || !engine || !canvas.clientWidth || !canvas.clientHeight) return;
      try {
        const width=canvas.width,height=canvas.height;
        engine.resize();
        if (canvas.width!==width || canvas.height!==height) {
          rendered=false;
          canvas.removeAttribute('data-rendered');
          audit('resized',{before:[width,height]});
        }
      } catch(error) { fail(error); }
    }
    function onLost() {
      if (cancelled || failed) return;
      contextLost = true;
      contextEpoch++;
      rendered = false;
      canvas.removeAttribute('data-rendered');
      setStatus('lost');
      sync();
      audit('context-lost');
    }
    function onRestored() {
      const epoch=contextEpoch;
      // The engine observable follows resource restoration; leave its callback stack
      // before applying parameters or scheduling a render.
      queueMicrotask(() => {
        if (cancelled || failed || !contextLost || epoch!==contextEpoch) return;
        try {
          contextLost=false;
          lab?.update(latest.current);
          if(pendingReset)lab?.resetView();
          pendingReset=false;
          resize();
          if(failed)return;
          setStatus('ready');
          audit('context-restored');
          sync();
        } catch(error){fail(error);}
      });
    }

    applyParameters.current = () => {
      if(cancelled || failed || contextLost) return;
      try {lab?.update(latest.current);auditParameters('parameters-applied');} catch(error){fail(error);}
    };
    resetScene.current = () => {
      if(cancelled || failed) return;
      if(contextLost||!lab){pendingReset=true;return;}
      try {lab.resetView();} catch(error){fail(error);}
    };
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
        const ownedEngine=engine;
        if(auditing)ownedEngine.onDisposeObservable.add(()=>{engineDisposals++;disposalOrder.push('engine');});
        const lostObserver=ownedEngine.onContextLostObservable.add(onLost);
        const restoredObserver=ownedEngine.onContextRestoredObservable.add(onRestored);
        detachContext=()=>{
          ownedEngine.onContextLostObservable.remove(lostObserver);
          ownedEngine.onContextRestoredObservable.remove(restoredObserver);
        };
        lab = createScene(engine, canvas);
        if(auditing)lab.scene.onDisposeObservable.add(()=>{sceneDisposals++;disposalOrder.push('scene');});
        if(!contextLost){
          lab.update(latest.current);
          if(pendingReset)lab.resetView();
          pendingReset=false;
        }
        if (typeof IntersectionObserver !== 'undefined') {
          observer = new IntersectionObserver(entries => {
            intersecting = latestIntersection(entries,intersecting);
            sync();
          }, { threshold: 0 });
          observer.observe(canvas);
        }
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(canvas);
        } else window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', sync);
        setStatus(contextLost?'lost':'ready');
        audit('ready');
        auditParameters('parameters-applied');
        sync();
      } catch (error) { fail(error); }
    }
    setStatus('loading');
    setMessage('');
    setPaused(false);
    void initialize();
    return () => {
      cancelled = true;
      const errors=cleanup();
      if(errors.length)console.error('Laboratory cleanup failed',errors);
    };
  }, [loadScene, retainFrame]);

  return (
    <div className="lab-viewport" data-viewport-state={status} data-render-paused={status === 'ready' && paused}>
      <canvas ref={canvasRef} tabIndex={status==='ready'?0:-1} aria-label={label} className="lab-canvas" />
      {status === 'loading' && <p className="lab-overlay" role="status">Инициализация WebGL…</p>}
      {status === 'lost' && <div className="lab-overlay" role="status" data-testid="webgl-context-lost"><strong>WebGL-контекст потерян</strong><p>Ожидаем восстановления ресурсов движка. Изменения параметров сохраняются; можно остановить сцену и запустить её снова.</p></div>}
      {status === 'error' && <div className="lab-overlay" role="alert"><strong>Не удалось запустить сцену</strong><p>{message}</p><p>Код, параметры и задания остаются доступными. Остановите лабораторию и запустите снова для повторной попытки.</p></div>}
      {status === 'ready' && paused && <span className="lab-paused" role="status">Рендеринг приостановлен</span>}
    </div>
  );
}
