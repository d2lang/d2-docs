const { deflateRaw } = require("pako");

// The Playground reads a raw DEFLATE stream encoded as URL-safe base64.
module.exports = function playgroundURL(script, layout, ascii = false) {
  const bytes = deflateRaw(new TextEncoder().encode(script), { level: 9 });
  const encoded = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  const url = new URL("https://play.d2lang.com");
  url.searchParams.set("script", encoded);
  if (layout) url.searchParams.set("layout", layout);
  if (ascii) url.searchParams.set("ascii", "1");
  return url.toString();
};
