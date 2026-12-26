const { deflateRaw } = require("pako");

// The Playground reads a raw DEFLATE stream encoded as URL-safe base64.
module.exports = function playgroundURL(
  script,
  layout,
  { theme, sketch, ascii } = {},
) {
  const bytes = deflateRaw(new TextEncoder().encode(script), { level: 9 });
  const encoded = btoa(
    Array.from(bytes, (b) => String.fromCharCode(b)).join(""),
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  const url = new URL("https://play.d2lang.com");
  url.searchParams.set("script", encoded);
  if (layout) url.searchParams.set("layout", layout);
  if (theme != null) url.searchParams.set("theme", theme);
  if (sketch) url.searchParams.set("sketch", "1");
  if (ascii) url.searchParams.set("ascii", "1");
  return url.toString();
};
