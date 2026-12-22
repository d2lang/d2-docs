const fs = require("node:fs");
const path = require("node:path");
const { load } = require("cheerio");

// Check the actual static output. Hydration can repair a damaged link in the
// browser while leaving it broken for direct visits and search crawlers.
function checkHeadings(html, filename) {
  if (!html.includes("hash-link") && !html.includes("<foreignObject")) return 0;
  const $ = load(html);
  if ($("svg .md").find("h1, h2, h3, h4, h5, h6").length) {
    throw new Error(`${filename} has diagram labels in the page outline`);
  }
  const ids = new Set(
    $("[id]")
      .map((_, el) => el.attribs.id)
      .get()
  );
  const links = $("a.hash-link");
  for (const el of links) {
    const { href, title, "aria-label": label } = el.attribs;
    const fragment = decodeURIComponent(href || "");
    if (!fragment.startsWith("#") || !ids.has(fragment.slice(1))) {
      throw new Error(`${filename} has a heading link with no target (${href})`);
    }
    if ([fragment, title, label].some((s) => /[\0\uFFFD]/.test(s))) {
      throw new Error(`${filename} has a damaged heading link (${href})`);
    }
  }
  return links.length;
}

function checkDirectory(dir) {
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) count += checkDirectory(file);
    else if (entry.isFile() && entry.name.endsWith(".html")) {
      count += checkHeadings(fs.readFileSync(file, "utf8"), file);
    }
  }
  return count;
}

if (require.main === module) {
  const count = checkDirectory("build");
  if (!count) throw new Error("No heading links found in the generated site");
  console.log(`Checked ${count} heading links`);
}

module.exports = checkHeadings;
