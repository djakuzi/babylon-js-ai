import { useRef, useState } from 'react';
import SceneCanvas from '../../components/laboratory/SceneCanvas';
import { bounds, changeAxis, codeFor, defaults, type VectorField } from '../../generated/labs/transform/parameters';

const loadScene = () => import('./scene').then((module) => module.createTransformScene);
const fields: { id: VectorField; label: string; unit: string }[] = [
  { id: 'position', label: 'Position', unit: ' ед.' },
  { id: 'rotation', label: 'Rotation', unit: '°' },
  { id: 'scale', label: 'Scaling', unit: '×' },
];
const axes = ['X', 'Y', 'Z'] as const;
const indices = [0, 1, 2] as const;

export default function TransformLab() {
  const [parameters, setParameters] = useState(defaults);
  const [active, setActive] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const [field, setField] = useState<VectorField>('position');
  const [feedback, setFeedback] = useState('');
  const root = useRef<HTMLElement>(null);
  const code = codeFor(parameters);
  const challengeSolved = parameters.position[0] === 2 && parameters.position[1] === 1 &&
    parameters.position[2] === -1 && parameters.rotation[0] === 0 && parameters.rotation[1] === 90 &&
    parameters.rotation[2] === 0 && parameters.scale[0] === 1 && parameters.scale[1] === 1 && parameters.scale[2] === 1;

  async function copy() {
    try { await navigator.clipboard.writeText(code); setFeedback('Код скопирован.'); }
    catch { setFeedback('Копирование недоступно. Выделите текст кода вручную.'); }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setFeedback('Полноэкранный режим недоступен.');
    } catch { setFeedback('Не удалось изменить полноэкранный режим.'); }
  }

  return (
    <section ref={root} className="academy-lab" aria-label="Transform Studio">
      <div className="lab-heading">
        <div><p className="academy-kicker">LAB 01 / TRANSFORM STUDIO</p><h2>Управление объектом</h2></div>
        <div className="lab-actions">
          <button type="button" className="button button--secondary" onClick={() => { setParameters(defaults()); setResetVersion((n) => n + 1); setFeedback(''); }}>Сброс</button>
          <button type="button" className="button button--secondary" onClick={() => { void fullscreen(); }}>Полный экран</button>
          <button type="button" className="button button--primary" onClick={() => setActive((value) => !value)}>{active ? 'Остановить 3D' : 'Запустить 3D'}</button>
        </div>
      </div>
      <p>Поворачивайте камеру мышью или касанием. Колесо меняет расстояние. Оранжевый маркер помогает видеть ориентацию объекта; сетка лежит в плоскости XZ, а золотая точка обозначает начало координат.</p>
      <div className="lab-layout">
        <div>
          {active ? <SceneCanvas parameters={parameters} loadScene={loadScene} resetVersion={resetVersion} label="Трёхмерная сцена с управляемым объектом" /> :
            <div className="lab-viewport lab-preview"><div><strong>3D-лаборатория</strong><p>Запустите сцену для визуального эксперимента. До запуска GPU не используется.</p></div></div>}
          <div className="lab-axis-legend" aria-label="Мировые оси"><span>X — красная</span><span>Y — зелёная</span><span>Z — синяя</span></div>
        </div>
        <div className="lab-controls">
          <div className="lab-tabs" role="group" aria-label="Тип трансформации">
            {fields.map((item) => <button key={item.id} type="button" aria-pressed={field === item.id} onClick={() => setField(item.id)}>{item.label}</button>)}
          </div>
          {indices.map((axis) => <label key={axis} className="lab-slider">
            <span>{axes[axis]} <output>{parameters[field][axis]}{fields.find((item) => item.id === field)?.unit}</output></span>
            <input type="range" aria-label={field + ' ' + axes[axis]} {...bounds[field]} value={parameters[field][axis]} onChange={(event) => setParameters((previous) => changeAxis(previous, field, axis, event.target.valueAsNumber))} />
          </label>)}
          <label><input type="checkbox" checked={parameters.axes} onChange={(event) => setParameters((p) => ({ ...p, axes: event.target.checked }))} /> Мировые оси</label>
          <label><input type="checkbox" checked={parameters.wireframe} onChange={(event) => setParameters((p) => ({ ...p, wireframe: event.target.checked }))} /> Wireframe объекта</label>
          <p className="academy-note">Rotation задаётся в градусах в интерфейсе, но в радианах в Babylon.js. Масштаб 1 сохраняет исходные размеры.</p>
        </div>
      </div>
      <div className="lab-code">
        <div className="lab-heading"><strong>TypeScript · изменения параметров</strong><button type="button" className="button button--secondary" onClick={() => { void copy(); }}>Копировать</button></div>
        <pre><code>{code}</code></pre>
        <p>Фрагмент использует уже созданные mesh, material и axes; это не полный файл приложения.</p>
      </div>
      <div className="lab-challenge">
        <p className="academy-kicker">CHALLENGE / PREDICT &amp; APPLY</p>
        <h3>Переместите объект к контрольной точке</h3>
        <p>Сначала предскажите результат. Установите Position (2, 1, −1), Rotation (0°, 90°, 0°) и Scaling (1, 1, 1). Проверьте положение относительно сетки и направление оранжевого маркера. Поворот должен изменить ориентацию, а не положение центра.</p>
        <p role="status">{challengeSolved ? 'Параметры совпали. Объясните, почему положение центра осталось прежним после вращения.' : 'Ожидается совпадение всех девяти компонентов.'}</p>
      </div>
      <p role="status" className="lab-feedback">{feedback}</p>
    </section>
  );
}
