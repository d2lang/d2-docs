const { createHash } = require("node:crypto");

// D2's older SVGs use the WOFF MIME type for both WOFF and TrueType.
function fontExtension(bytes) {
  switch (bytes.toString("latin1", 0, 4)) {
    case "wOFF":
      return "woff";
    case "wOF2":
      return "woff2";
    case "\x00\x01\x00\x00":
      return "ttf";
  }
}

// Keep the diagram's Markdown styling while excluding its labels from
// the host article's heading hierarchy and search results.
function inlineLabels(svg) {
  if (!/<h[1-6]\b/.test(svg)) return svg;
  const { load } = require("cheerio");
  let changed = false;
  svg = svg.replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject>/g, (block) => {
    if (!/<h[1-6]\b/.test(block)) return block;
    const $ = load(block, { xml: { decodeEntities: false } }, false);
    const labels = $(".md").find("h1, h2, h3, h4, h5, h6");
    if (!labels.length) return block;
    for (const label of labels) {
      label.attribs["data-d2-heading"] = label.name;
      label.name = "div";
    }
    changed = true;
    return $.xml();
  });
  if (!changed) return svg;
  return svg.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (css) =>
    css.replace(/(\.md\s+)(h[1-6])\b/g, "$1[data-d2-heading=$2]"),
  );
}

// Only bundled imports pass through this loader. Static SVG downloads retain
// their embedded fonts and images so that they still work when opened offline.
module.exports = function inlineSvg(svg) {
  const { baseUrl, emitFiles } = this.getOptions();
  const asset = (bytes, folder, ext) => {
    const hash = createHash("sha256").update(bytes).digest("hex");
    const file = `assets/${folder}/${hash}.${ext}`;
    if (emitFiles) this.emitFile(file, bytes);
    return baseUrl + file;
  };

  // An XML declaration is valid in a standalone SVG but invalid inside HTML.
  svg = svg.replace(/^\s*<\?xml\s+[^?]*\?>\s*(?=<svg\b)/, "");
  svg = inlineLabels(svg);
  const fontSource =
    /(\bsrc\s*:\s*)url\(\s*(["']?)data:(?:application\/font-woff|font\/woff2?);base64,([A-Za-z0-9+/]+={0,2})\2\s*\)/gi;

  svg = svg.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (style) =>
    style.replace(/@font-face\s*\{[^{}]*\}/gi, (face) =>
      face.replace(fontSource, (source, property, _quote, encoded) => {
        const bytes = Buffer.from(encoded, "base64");
        const ext = fontExtension(bytes);
        if (!ext || bytes.toString("base64") !== encoded) return source;

        return `${property}url("${asset(bytes, "d2-fonts", ext)}")`;
      }),
    ),
  );

  // An animated diagram can embed the same bitmap in every frame. Keep
  // small icons inline and emit larger bitmaps once, across all diagrams.
  return svg.replace(
    /(<image\b[^>]*?\s(?:xlink:)?href\s*=\s*["'])data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})(?=["'])/gi,
    (match, prefix, format, encoded) => {
      if (encoded.length < 8192) return match;
      const bytes = Buffer.from(encoded, "base64");
      if (bytes.toString("base64") !== encoded) return match;
      return prefix + asset(bytes, "d2-images", format.toLowerCase());
    },
  );
};
