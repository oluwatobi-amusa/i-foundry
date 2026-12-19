export type GlyphTile = { x: number; y: number; width: number; height: number };
export type GlyphSnapshot = {
  canvas: HTMLCanvasElement;
  tiles: GlyphTile[];
  ratio: number;
  padding: number;
  width: number;
  height: number;
};

/** Rasterize measured DOM glyphs rather than reflowing a copy of the element's text. */
export function snapshotGlyphs(element: HTMLElement, mobile: boolean): GlyphSnapshot | null {
  const bounds = element.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const padding = 8;
  const ratio = mobile ? 1.5 : 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((bounds.width + padding * 2) * ratio);
  canvas.height = Math.ceil((bounds.height + padding * 2) * ratio);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(ratio, ratio);
  ctx.textBaseline = "alphabetic";
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || !node.textContent) continue;
    const style = getComputedStyle(parent);
    if (style.display === "none" || style.visibility === "hidden") continue;
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fontKerning = "normal";
    ctx.fillStyle = style.color;
    const metrics = ctx.measureText("Hg");
    const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * 0.8;
    const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * 0.2;
    const runs: { text: string; rect: DOMRect }[] = [];
    for (const { segment, index } of segmenter.segment(node.textContent)) {
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      let glyph = segment;
      if (style.textTransform === "uppercase") glyph = glyph.toLocaleUpperCase();
      if (style.textTransform === "lowercase") glyph = glyph.toLocaleLowerCase();
      if (
        style.textTransform === "capitalize" &&
        (index === 0 || /\s/.test(node.textContent[index - 1] ?? ""))
      )
        glyph = glyph.toLocaleUpperCase();
      if (!segment.trim()) glyph = " ";
      const last = runs[runs.length - 1];
      // Preserve the browser's wraps; shaping and letter spacing are applied per visual run.
      if (last && Math.abs(last.rect.top - rect.top) < 0.5) {
        if (glyph !== " " || !last.text.endsWith(" ")) last.text += glyph;
      } else runs.push({ text: glyph, rect });
    }
    ctx.direction = style.direction === "rtl" ? "rtl" : "ltr";
    ctx.textAlign = "left";
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    ctx.wordSpacing = style.wordSpacing === "normal" ? "0px" : style.wordSpacing;
    for (const { text, rect } of runs) {
      ctx.fillText(
        text,
        rect.left - bounds.left + padding,
        rect.top - bounds.top + padding + (rect.height - ascent - descent) / 2 + ascent,
      );
    }
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  // Keep grains near one CSS pixel, even for larger headings. Growing tiles to
  // satisfy a particle budget made the dispersed text look like square blocks.
  const tiles: GlyphTile[] = [];
  const tilePixels = Math.max(1, Math.round(ratio));
  for (let y = 0; y < canvas.height; y += tilePixels) {
    for (let x = 0; x < canvas.width; x += tilePixels) {
      const width = Math.min(tilePixels, canvas.width - x);
      const height = Math.min(tilePixels, canvas.height - y);
      let hasInk = false;
      for (let py = y; py < y + height && !hasInk; py++) {
        for (let px = x; px < x + width; px++) {
          if ((pixels.data[(py * canvas.width + px) * 4 + 3] ?? 0) > 0) {
            hasInk = true;
            break;
          }
        }
      }
      if (hasInk)
        tiles.push({ x: x / ratio, y: y / ratio, width: width / ratio, height: height / ratio });
    }
  }
  return tiles.length
    ? { canvas, tiles, ratio, padding, width: bounds.width, height: bounds.height }
    : null;
}
