const assert = require("node:assert/strict");
const { test } = require("node:test");
const { request, EditorUnavailableError } = require("./editor/request.cjs");

test("a disconnected save can be retried explicitly with the same draft", async (t) => {
  const draft = {
    page: "docs/tour/example.md",
    source: "# New title",
    version: "v1",
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push([url, options.body]);
    if (calls.length === 1) throw new TypeError("Failed to fetch");
    return Response.json({ saved: [draft.page] });
  });
  await assert.rejects(request("save", draft), (error) => {
    assert.ok(error instanceof EditorUnavailableError);
    assert.match(error.message, /Keep this tab open/);
    assert.match(error.message, /npm run edit -- --no-open/);
    assert.match(error.message, /try Save again/);
    return true;
  });
  assert.equal(calls.length, 1);
  assert.deepEqual(await request("save", draft), { saved: [draft.page] });
  assert.deepEqual(calls[0], ["/__d2edit/save", JSON.stringify(draft)]);
  assert.deepEqual(calls[1], calls[0]);
});

test("an unavailable preview is distinct from a D2 error or a version conflict", async (t) => {
  const responses = [
    new Response("<html>Regular docs site</html>"),
    Response.json({ error: "Line 3: missing value" }, { status: 400 }),
    Response.json({ error: "This page changed on disk." }, { status: 409 }),
  ];
  t.mock.method(globalThis, "fetch", async () => responses.shift());
  await assert.rejects(request("render", {}), EditorUnavailableError);
  await assert.rejects(request("render", {}), /Line 3: missing value/);
  await assert.rejects(request("save", {}), /This page changed on disk/);
});

test("canceling a preview does not report a disconnected editor", async (t) => {
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_, { signal }) =>
    signal.throwIfAborted(),
  );
  await assert.rejects(request("render", {}, controller.signal), {
    name: "AbortError",
  });
});
