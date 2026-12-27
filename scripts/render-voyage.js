async page => {
  // 在 Astro 开发站上运行。所有画面都由航行页使用的同一套着色器直接输出。
  const base = await page.locator('#mast .brand').evaluate(n => n.href);
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/.test(base)) throw Error('请在本机开发站的根路径运行');
  await page.setViewportSize({ width: 1440, height: 900 });
  const ids = await page.evaluate(async () => {
    const { makeRenderer } = await import('/src/lib/space/universe.js');
    const { destinations } = await import('/src/lib/voyage.mjs');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:2240px;height:800px;opacity:0;pointer-events:none';
    document.body.append(canvas);
    const view = makeRenderer(canvas);
    if (!view) throw Error('需要 WebGL 2 支持');
    try {
      const shots = new Map();
      for (const { id } of destinations) {
        view.paint({ id, yaw:0, pitch:0, zoom:1, time:0, position:1, still:true });
        const frame = canvas.toDataURL('image/webp', .89);
        if (!frame.startsWith('data:image/webp')) throw Error('浏览器不支持 WebP 编码');
        shots.set(id, frame);
      }
      window.downloadDestination = id => {
        const a = document.createElement('a');
        a.download = 'voyage-' + id + '.webp';
        a.href = shots.get(id);
        a.click();
      };
      return [...shots.keys()];
    } finally { canvas.remove(); }
  });
  try {
    for (const id of ids) {
      const [file] = await Promise.all([
        page.waitForEvent('download', { timeout:5000 }),
        page.evaluate(key => window.downloadDestination(key), id)
      ]);
      await file.saveAs('public/universe/voyage-' + id + '.webp');
    }
    return ids;
  } finally {
    await page.evaluate(() => { delete window.downloadDestination; });
  }
}
