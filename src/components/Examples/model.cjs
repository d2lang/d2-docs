const examples = require("../../../static/examples/manifest.json");

function variants(example, source) {
  const { slug, alt, edit } = example;
  const items = [{ file: slug, source, alt }];
  if (edit) {
    items.push({
      file: slug + "-changed",
      source: source.trimEnd() + "\n" + edit.line + "\n",
      alt: alt + " " + edit.description,
    });
  }
  return items;
}

// The same names also appear in links shared from the former gallery modals.
function fromFragment(hash) {
  return examples.find((example) => hash === "#example-" + example.slug);
}

function words(text) {
  return (
    text
      .normalize("NFKD")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) || []
  );
}

function matches(example, query) {
  const { name, category, summary, keywords } = example;
  const terms = words([name, category, summary, keywords, "diagram"].join(" "));
  return words(query).every((word) =>
    terms.some(
      (term) =>
        word === term ||
        (word.length >= 3 && term.startsWith(word)) ||
        word === term + "s",
    ),
  );
}

module.exports = { examples, variants, fromFragment, matches };
