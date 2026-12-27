const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");

test("a docs rebuild drops stale output only after all renders succeed", (t) => {
  const root = path.resolve(__dirname, "..");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "d2-docs-render-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  for (const dir of ["ci/sub", "static/d2", "static/img/generated"]) {
    fs.mkdirSync(path.join(tmp, dir), { recursive: true });
  }
  for (const file of ["ci/render.sh", "ci/sub/lib.sh"]) {
    fs.copyFileSync(path.join(root, file), path.join(tmp, file));
  }

  // Stand in for D2 so this runs without installing an engine or fetching assets.
  fs.writeFileSync(
    path.join(tmp, "d2"),
    `#!/bin/sh
for arg do
  case "$arg" in
    elk|dagre) exit 2 ;;
    */current.svg)
      if [ -n "$FAIL_RENDER" ]; then exit 1; fi
      printf rendered >"$arg"
      ;;
  esac
done
`,
    { mode: 0o755 },
  );
  const generated = path.join(tmp, "static/img/generated");
  fs.writeFileSync(path.join(tmp, "static/d2/current.d2"), "a -> b");
  fs.writeFileSync(path.join(generated, "current.svg"), "original");
  fs.writeFileSync(path.join(generated, "stale.svg"), "old");
  fs.writeFileSync(path.join(generated, "mcp-job-queue.png"), "saved");
  const read = (name) => fs.readFileSync(path.join(generated, name), "utf8");
  function render(fail) {
    return spawnSync("sh", ["ci/render.sh"], {
      cwd: tmp,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: tmp + path.delimiter + process.env.PATH,
        JOBFILTER: "",
        FAIL_RENDER: fail ? "1" : "",
      },
    });
  }

  const failed = render(true);
  assert.notEqual(failed.status, 0);
  assert.equal(read("current.svg"), "original");
  assert.equal(read("stale.svg"), "old");
  const result = render(false);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(read("current.svg"), "rendered");
  assert.equal(fs.existsSync(path.join(generated, "stale.svg")), false);
  assert.equal(read("mcp-job-queue.png"), "saved");
});
