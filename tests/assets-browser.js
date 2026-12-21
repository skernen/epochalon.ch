'use strict';
(async () => {
  const manifest = await (await fetch('../spiel/assets/manifest.json')).json();
  const icons = manifest.assets.filter(a => a.file.endsWith('.svg'));
  const app = new PIXI.Application();
  await app.init({ width: 960, height: 420, preference: 'webgl', background: 0x15232c });
  document.getElementById('images').append(app.canvas);
  const sheet = await PIXI.Assets.load('../spiel/assets/networks.json');
  if (Object.keys(sheet.textures).length !== 288 || !sheet.textures['road-85']) throw Error('Netzwerkatlas unvollständig');
  let index = 0;
  for (const asset of [...icons, { key: 'terrain-grass', file: 'terrain-grass.png' }]) {
    const texture = await PIXI.Assets.load('../spiel/assets/' + asset.file);
    if (texture.width !== (asset.width || 256) || texture.height !== (asset.height || 256)) throw Error('Falsche Abmessungen: ' + asset.key);
    const sprite = new PIXI.Sprite(texture);
    sprite.position.set((index % 10) * 96 + 16, Math.floor(index / 10) * 160 + 12);
    sprite.width = sprite.height = 64;
    app.stage.addChild(sprite);
    const label = new PIXI.Text({ text: asset.key, style: { fontSize: 10, fill: 0xffffff } });
    label.position.set((index % 10) * 96 + 2, Math.floor(index / 10) * 160 + 92);
    app.stage.addChild(label);
    index++;
  }
  const road = new PIXI.Sprite(sheet.textures['road-85']);
  road.position.set(16, 330);road.width=road.height=64;app.stage.addChild(road);
  app.render();
  document.getElementById('result').textContent = 'Bestanden: JSON-Netzwerkatlas mit 288 Ausschnitten, Atlas-PNG, ' + icons.length + ' SVG-Symbole und Terrain-PNG über den produktiven Pixi-Lader dekodiert und mit WebGL gezeichnet.';
})().catch(error => { document.getElementById('result').textContent = 'Fehlgeschlagen: ' + error.message; });
