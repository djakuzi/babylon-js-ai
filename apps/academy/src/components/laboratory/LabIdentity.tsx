import versions from '../../../release/learning-versions.json';

type LabKind = 'webgl' | 'model' | 'assessment';

// Static identity, not a claim that the GPU has started or that a task passed.
export default function LabIdentity({ kind }: { kind: LabKind }) {
  return <div className="lab-identity" data-kind={kind}>
    <span className="lab-identity-type">{kind === 'webgl' ? '3D / WebGL' : kind === 'model' ? 'Учебная модель' : 'Самостоятельная оценка'}</span>
    <span>{kind === 'webgl' ? 'Babylon.js ' + versions.babylon : 'Без WebGL'}</span>
  </div>;
}
