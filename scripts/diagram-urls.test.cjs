const assert = require("node:assert/strict");
const { test } = require("node:test");
const transform = require("./inline-d2-examples.cjs");

test("Markdown links to standalone SVGs without the inline import query", () => {
  const input =
    '<div dangerouslySetInnerHTML={{__html: require("@site/static/img/generated/tables-1.svg?inline")}}></div>';
  assert.equal(
    transform(input, __dirname),
    "[tables 1 (SVG)](https://d2lang.com/img/generated/tables-1.svg)",
  );
});

test("ordinary SVG images keep their URL and alt text", () => {
  const input = '<img src="/logo.svg?theme=dark" alt="D2 logo" />';
  assert.equal(
    transform(input, __dirname),
    "![D2 logo](https://d2lang.com/logo.svg?theme=dark)",
  );
});

test("the CLI demo in Markdown links to the playable video", () => {
  const input = `<ScreenCast
  alt="D2 watch mode"
  src={require('@site/static/img/screenshots/cli.mp4').default}
  webm={require('@site/static/img/screenshots/cli.webm').default}
/>`;
  assert.equal(
    transform(input, __dirname),
    "[D2 watch mode (video)](https://d2lang.com/img/screenshots/cli.mp4)",
  );
});
