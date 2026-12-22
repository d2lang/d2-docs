module.exports = function findColors(data, scope, code) {
  if (!Array.isArray(data?.sources)) return;
  const i = data.sources.findIndex(
    (source) => source?.[0] === scope && source?.[1] === code
  );
  if (i < 0) return;

  // A partial response must never break the page, even after a theme switch.
  const count = code.split("\n").length;
  const prepared = {};
  for (const mode of ["light", "dark"]) {
    const colors = data[mode]?.colors;
    const lines = data[mode]?.blocks?.[i];
    if (
      !Array.isArray(colors) ||
      !Array.isArray(lines) ||
      lines.length !== count ||
      !lines.every(
        (line) =>
          Array.isArray(line) &&
          line.length > 0 &&
          line.length % 2 === 0 &&
          line.every(Number.isInteger)
      )
    )
      return;
    prepared[mode] = { colors, lines };
  }
  return prepared;
};
