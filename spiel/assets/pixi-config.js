'use strict';
// Pixi's path.toAbsolute treats its base URL as a directory, whereas the
// browser's baseURI normally includes index.php. Give Pixi the directory URL
// so JSON, atlases and their image dependencies resolve like native URLs.
const epochalonBrowserAdapter = PIXI.DOMAdapter.get();
PIXI.DOMAdapter.set({
  ...epochalonBrowserAdapter,
  getBaseUrl: () => new URL('.', epochalonBrowserAdapter.getBaseUrl()).href,
});
// PixiJS creates image decoding workers from blob: URLs by default. Decode
// locally on the main thread so the existing strict CSP needs no blob workers.
// SVG blobs cannot be decoded by createImageBitmap in every browser. Use
// ordinary same-origin HTML images for SVG and PNG without blob: image URLs.
PIXI.Assets.setPreferences({ preferWorkers: false, preferCreateImageBitmap: false });

// Pixi's separate SVG parser still uses a blob: URL regardless of the texture
// preferences above. Decode the original same-origin URL instead, which keeps
// SVG loading compatible with img-src 'self' data: and produces a Texture.
PIXI.extensions.add({
  extension: { type: PIXI.ExtensionType.LoadParser, name: 'epochalonSvgImage', priority: PIXI.LoaderParserPriority.High + 1 },
  name: 'epochalonSvgImage',
  test: url => /\.svg(?:[?#]|$)/i.test(url),
  async load(url) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = url;
    await image.decode();
    return PIXI.Texture.from(image);
  },
  unload(texture) { texture.destroy(true); },
});
