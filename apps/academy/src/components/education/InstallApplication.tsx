import {useAcademyPwa} from '../../theme/Root';

export default function InstallApplication(){
  const pwa=useAcademyPwa();
  return <section className="academy-pwa-panel" aria-labelledby="academy-pwa-heading">
    <div><p className="academy-kicker">ПРИЛОЖЕНИЕ / OFFLINE</p><h2 id="academy-pwa-heading">Учитесь в приложении</h2>
      <p>Установите Академию на компьютер или смартфон. Открывайте её в отдельном окне и сохраняйте уроки для обучения без сети.</p>
      {pwa?.installed?<p role="status">Приложение установлено.</p>:pwa?.canInstall?<button className="button button--primary" type="button" onClick={()=>void pwa.install()}>Установить приложение</button>:<details><summary>Как установить приложение</summary><p>Chrome / Edge: меню браузера → установить приложение. Safari на Mac: Файл → Добавить в Dock. iPhone / iPad: Поделиться → На экран «Домой».</p></details>}
    </div>
    <div className="academy-pwa-download">
      <h3>Курс без интернета</h3>
      <p>Загрузите текущую версию уроков, ресурсов и встроенных лабораторий. Внешние ссылки требуют сети. Прогресс хранится на этом устройстве.</p>
      {pwa?.status?<><p role="status">{pwa.status.ready?'Офлайн-курс сохранён.':'Размер загрузки: '+(pwa.status.bytes/1024/1024).toFixed(1)+' МБ (без сетевого сжатия).'}</p>
      <button type="button" className="button button--outline button--secondary" disabled={pwa.busy||(!pwa.online&&!pwa.status.ready)} onClick={pwa.status.ready?pwa.remove:pwa.download}>{pwa.status.ready?'Удалить офлайн-копию':'Скачать курс для офлайн-работы'}</button></>:<p>{pwa?.supported?'Подготовка офлайн-режима…':'Офлайн-загрузка доступна в поддерживаемом браузере на опубликованной версии.'}</p>}
      {pwa?.downloaded&&<progress value={pwa.downloaded.done} max={Math.max(1,pwa.downloaded.total)} aria-label="Загрузка офлайн-курса"/>}
      {pwa?.progress&&<p role="status">{pwa.progress}</p>}
      {pwa?.error&&<p role="alert">{pwa.error}</p>}
    </div>
  </section>;
}
