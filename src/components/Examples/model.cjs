const examples = require("../../../static/examples/manifest.json");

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

function matches(example, query, topic = "All") {
  if (topic !== "All" && !example.topics.includes(topic)) return false;
  const { name, topics, alt, keywords } = example;
  const terms = words([name, ...topics, alt, keywords, "diagram"].join(" "));
  return words(query).every((word) =>
    terms.some(
      (term) =>
        word === term ||
        (word.length >= 3 && term.startsWith(word)) ||
        word === term + "s",
    ),
  );
}

module.exports = { examples, fromFragment, matches };
