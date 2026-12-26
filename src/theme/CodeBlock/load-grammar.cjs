// Keep the site build and the browser on the same TextMate grammars.
// The browser only downloads a language when a block needs it.
const loaders = {
  "source.go": () => import("@shikijs/langs/go"),
  "source.js": () => import("@shikijs/langs/javascript"),
  "source.json": () => import("@shikijs/langs/json"),
  "source.shell": () => import("@shikijs/langs/shellscript"),
  "source.yaml": () => import("@shikijs/langs/yaml"),
};

module.exports = async function loadGrammar(scope) {
  const load = Object.hasOwn(loaders, scope) && loaders[scope];
  if (!load) return null;
  const { default: grammars } = await load();
  return grammars.find((grammar) => grammar.scopeName === scope) ?? null;
};
