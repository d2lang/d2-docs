const lightTheme = require("../../d2-vscode/themes/light-color-theme.json");
const darkTheme = require("../../d2-vscode/themes/dark-color-theme.json");

// TextMate reads VS Code's tokenColors as settings. Keep both imported
// themes intact and brighten escape sequences against the dark background.
module.exports = {
  light: { ...lightTheme, settings: lightTheme.tokenColors },
  dark: {
    ...darkTheme,
    settings: [
      ...darkTheme.tokenColors,
      { scope: "constant.character.escape", settings: { foreground: "#469A51" } },
    ],
  },
};
