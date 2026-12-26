const { middleware } = require("./server.cjs");

module.exports = function editor(context) {
  return {
    name: "local-d2-editor",
    getThemePath: () => require("node:path").join(__dirname, "theme"),
    configureWebpack: () => ({
      devServer: {
        setupMiddlewares(stack) {
          stack.unshift(
            (req, res, next) => {
              if (req.url !== "/" || !process.env.D2_EDITOR_ROUTE) return next();
              res.writeHead(302, { Location: process.env.D2_EDITOR_ROUTE });
              res.end();
            },
            middleware({
              root: context.siteDir,
              allowLocalFiles: process.env.D2_EDITOR_LOCAL_FILES === "1",
              bin: process.env.D2_BIN || "d2",
            }),
          );
          return stack;
        },
      },
    }),
  };
};
