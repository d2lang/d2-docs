const assert = require("node:assert/strict");
const { test } = require("node:test");

test("only warm links that a reader can use, after the initial load", async (t) => {
  const { onRouteDidUpdate } = await import("../src/prefetch.mjs");
  const warmed = [];
  const afterLoad = [];
  let onFocus;
  let top = 1200;
  const article = {
    isConnected: true,
    getAttribute: () => "/guide/",
    getBoundingClientRect: () => ({
      top,
      bottom: top + 20,
      left: 20,
      right: 100,
      width: 80,
      height: 20,
    }),
  };
  global.document = {
    readyState: "loading",
    querySelectorAll: () => [article],
    addEventListener(event, cb) {
      assert.equal(event, "focusin");
      onFocus = cb;
    },
  };
  global.location = new URL("https://d2lang.com/tour/");
  global.window = {
    innerWidth: 1200,
    innerHeight: 800,
    addEventListener(event, cb) {
      assert.equal(event, "load");
      afterLoad.push(cb);
    },
    docusaurus: {
      prefetch: () => assert.fail("Do not fetch every visible sidebar link"),
      preload(path) {
        if (path === "/data-saver/") return false;
        warmed.push(path);
        return Promise.resolve();
      },
    },
  };
  t.after(() => {
    delete global.document;
    delete global.location;
    delete global.window;
  });

  onRouteDidUpdate({});
  const router = window.docusaurus;
  // A visible sidebar item can have the same URL as an offscreen paragraph.
  router.prefetch("/guide/");
  assert.equal(afterLoad.length, 0);
  top = 20;
  router.prefetch("/guide/");
  assert.deepEqual(warmed, []);
  assert.equal(afterLoad.length, 1);

  // A reader might leave the guide before its load event fires.
  article.isConnected = false;
  document.readyState = "complete";
  afterLoad[0]();
  assert.deepEqual(warmed, []);

  article.isConnected = true;
  onRouteDidUpdate({ previousLocation: location });
  assert.equal(window.docusaurus, router);
  await router.prefetch("/guide/");
  router.prefetch("/sidebar/");
  assert.deepEqual(warmed, ["/guide/"]);
  assert.equal(router.preload("/data-saver/"), false);

  function focus(href, keyboard) {
    const url = new URL(href, location);
    const link = {
      origin: url.origin,
      pathname: url.pathname,
      matches: () => keyboard,
      hasAttribute: () => false,
    };
    onFocus({ target: { closest: () => link } });
  }
  focus("https://example.org/", true);
  focus("/pointer/", false);
  focus("/tour/#examples", true);
  focus("/keyboard/", true);
  assert.deepEqual(warmed, ["/guide/", "/keyboard/"]);
});

test("observing a canceled prefetch preserves the router's rejected promise", async (t) => {
  const { onRouteDidUpdate } = await import("../src/prefetch.mjs");
  const failure = Object.assign(new Error("Interrupted"), { name: "ChunkLoadError" });
  const request = Promise.reject(failure);
  global.window = { docusaurus: { prefetch() {}, preload: () => request } };
  global.document = { querySelectorAll: () => [], addEventListener() {} };
  t.after(() => {
    delete global.window;
    delete global.document;
  });
  onRouteDidUpdate({});
  const pending = window.docusaurus.preload("/guide/");
  // The warmup has no caller awaiting it. A later navigation must still
  // see the original failure and be able to retry the page.
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(pending, request);
  await assert.rejects(pending, failure);
});
