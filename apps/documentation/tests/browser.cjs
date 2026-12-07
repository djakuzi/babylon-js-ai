const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const root = path.resolve(process.env.PREVIEW_DIR || path.join(__dirname, '../build'));
const base = '/babylon-js-ai/';
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!pathname.startsWith(base)) { res.writeHead(404).end(); return; }
    let file = path.resolve(root, pathname.slice(base.length));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const data = await fs.readFile(file);
    res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});

async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = 'http://127.0.0.1:' + server.address().port + base;
  let browser;
  try {
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(address + 'beginner/');
    await page.getByRole('heading', { name: 'Beginner', exact: true }).waitFor();
    await page.getByRole('searchbox').fill('Vector3');
    assert.ok(await page.getByRole('heading', { name: /Математика 3D/ }).isVisible());
    assert.equal(await page.getByRole('heading', { name: /Освещение/ }).count(), 0);
    await page.getByRole('searchbox').fill('');
    await page.getByText('Только доступные уроки').click();

    await page.goto(address + 'learn/beginner/beginner-introduction-graphics/');
    await page.getByRole('heading', { name: 'Одна форма, разные пиксели' }).waitFor();
    await page.getByRole('slider', { name: 'Разрешение сетки' }).press('End');
    await page.getByText(/из 1296 ячеек/).waitFor();
    await page.getByRole('radio', { name: 'Количество образцов изображения' }).check();
    await page.getByRole('radio', { name: 'Описания трёх точек' }).check();
    await page.getByRole('button', { name: 'Проверить ответы' }).click();
    await page.getByText(/Результат: 2 из 2/).waitFor();
    await page.goto(address + 'learn/beginner/beginner-getting-started-first-scene/');
    await page.getByRole('heading', { name: 'Разберите сцену на компоненты' }).waitFor();
    await page.getByRole('button', { name: 'Запустить 3D' }).click();
    await page.locator('.lab-canvas').waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.locator('.lab-overlay[role=alert]').count(), 0);
    await page.getByRole('checkbox', { name: 'Mesh включён' }).uncheck();
    await page.getByText('mesh.setEnabled(false);', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'Остановить 3D' }).click();
    await page.goto(address + 'learn/beginner/beginner-engine-scene-render-loop/');
    await page.getByRole('button', { name: 'Создать сцену' }).click();
    await page.locator('.lab-canvas').waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.locator('.lab-overlay[role=alert]').count(), 0);
    await page.locator('.lab-canvas').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Следующий кадр' }).click();
    await page.getByText('Выполнено вызовов scene.render(): 1', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Освободить сцену' }).click();
    await page.goto(address + 'learn/beginner/beginner-engine-scene-resize/');
    await page.getByRole('slider', { name: 'DPR', exact: true }).press('End');
    await page.getByText('1920 × 1080', { exact: true }).waitFor();
    await page.goto(address + 'learn/beginner/beginner-engine-scene-lifecycle/');
    for (const name of ['Создать Engine','Создать Scene и подписку','Запустить цикл','Остановить цикл','Удалить подписку и Scene','Освободить Engine']) await page.getByRole('button',{name,exact:true}).click();
    await page.getByText(/Полный цикл завершён/).waitFor();
    await page.goto(address + 'learn/beginner/beginner-mathematics-vector-add/');
    await page.getByRole('button', { name: 'Запустить 3D' }).click();
    await page.locator('.lab-canvas').waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.locator('.lab-overlay[role=alert]').count(), 0);
    await page.getByRole('slider', { name: 'A X', exact: true }).press('End');
    await page.getByText('(5, 2, 0)', { exact: true }).waitFor();
    assert.ok((await page.locator('.lab-code pre').innerText()).includes('const end = a.add(b);'));
    await page.getByRole('button', { name: 'Остановить 3D' }).click();
    await page.goto(address + 'learn/beginner/beginner-mathematics-angles/');
    await page.getByRole('button', { name: '180°', exact: true }).click();
    await page.getByText(/180° = 3.14159 рад/).waitFor();
    await page.goto(address + 'learn/beginner/beginner-mathematics-handedness/');
    await page.getByRole('button', { name: 'Right-handed', exact: true }).click();
    await page.getByText(/P = \(1, 1, -2\)/).waitFor();
    await page.goto(address + 'learn/beginner/beginner-geometry-meshbuilder/');
    await page.getByRole('button', { name: 'Запустить 3D' }).click();
    await page.locator('.lab-canvas').waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.locator('.lab-overlay[role=alert]').count(), 0);
    await page.getByRole('button', { name: 'Box', exact: true }).click();
    const counts = page.locator('.academy-lab .academy-stat-grid strong');
    await counts.nth(0).filter({hasText:/^24$/}).waitFor();
    assert.equal(await counts.nth(1).innerText(), '36');
    assert.equal(await counts.nth(2).innerText(), '12');
    await page.getByRole('checkbox', { name: 'Wireframe' }).check();
    assert.equal(await counts.nth(2).innerText(), '12');
    await page.getByRole('button', { name: 'Sphere', exact: true }).click();
    await page.getByRole('slider', { name: 'Детализация' }).press('End');
    await page.waitForFunction(()=>Number(document.querySelector('.academy-lab .academy-stat-grid strong')?.textContent)>24);
    await page.getByRole('button', { name: 'Остановить 3D' }).click();
    await page.goto(address + 'learn/beginner/beginner-geometry-triangles/');
    await page.getByRole('checkbox', { name: 'Добавить второй треугольник' }).uncheck();
    await page.getByText(/4 позиции · 3 индексов · 1 треугольника/).waitFor();
    await page.goto(address + 'labs/transform/');
    const canvas = page.locator('.lab-canvas');
    assert.equal(await canvas.count(), 0, 'WebGL must be lazy');
    await page.getByRole('button', { name: 'Запустить 3D' }).click();
    await canvas.waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.getByRole('alert').count(), 0, 'WebGL startup failed');
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const canvas = document.querySelector('.lab-canvas');
      return canvas && canvas.width > 0 && canvas.height > 0;
    });
    const before = await canvas.screenshot();
    await page.getByRole('slider', { name: 'position X' }).press('End');
    for (let i=0;i<10;i++) await page.getByRole('slider', { name: 'position Y' }).press('ArrowRight');
    for (let i=0;i<10;i++) await page.getByRole('slider', { name: 'position Z' }).press('ArrowLeft');
    await page.getByRole('button', { name: 'Rotation', exact: true }).click();
    for (let i=0;i<18;i++) await page.getByRole('slider', { name: 'rotation Y' }).press('ArrowRight');
    await page.getByText(/Параметры совпали/).waitFor();
    assert.ok((await page.locator('.lab-code pre').innerText()).includes('mesh.position.set(2, 1, -1)'));
    await canvas.scrollIntoViewIfNeeded();
    const after = await canvas.screenshot();
    assert.notDeepEqual(before, after, '3D output should change after transform');
    await page.getByRole('button', { name: 'Сброс', exact: true }).click();
    assert.ok((await page.locator('.lab-code pre').innerText()).includes('mesh.position.set(0, 0, 0)'));
    await page.getByRole('button', { name: 'Остановить 3D' }).click();
    assert.equal(await canvas.count(), 0, 'Canvas must unmount');
    await page.getByRole('button', { name: 'Запустить 3D' }).click();
    await canvas.waitFor({ state: 'visible' });
    await page.getByText('Инициализация WebGL…').waitFor({ state: 'hidden', timeout: 60000 });
    assert.equal(await page.getByRole('alert').count(), 0, 'Second initialization failed');
    await page.getByRole('button', { name: 'Остановить 3D' }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Mobile overflow');
    assert.deepEqual(errors, [], 'Browser runtime errors');
    console.log('Browser checks passed: catalog, lazy WebGL, challenge, changed canvas, reset, restart, mobile overflow.');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
