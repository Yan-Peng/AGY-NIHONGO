/**
 * Lightweight Jest runtime mock for @stylexjs/stylex.
 * ts-jest does not execute @stylexjs/babel-plugin, so this mock lets unit tests
 * import StyleX token files (.stylex.ts) and components cleanly without throwing.
 */
function flattenStyles(input, out) {
  if (!input) return;
  if (Array.isArray(input)) {
    for (const item of input) flattenStyles(item, out);
    return;
  }
  if (typeof input === "object") {
    for (const [key, val] of Object.entries(input)) {
      if (key === "$$css") continue;
      if (typeof val === "string") {
        out.push(val);
      }
    }
  }
}

module.exports = {
  defineVars(vars) {
    return vars;
  },
  defineConsts(consts) {
    return consts;
  },
  createTheme() {
    return { $$css: true };
  },
  create(styles) {
    const compiled = {};
    for (const key of Object.keys(styles)) {
      compiled[key] = { $$css: true, [key]: `sx-${key}` };
    }
    return compiled;
  },
  props(...styles) {
    const classNames = [];
    flattenStyles(styles, classNames);
    return {
      className: classNames.join(" "),
    };
  },
  firstThatWorks(...values) {
    return values[0];
  },
  keyframes() {
    return "sx-keyframes";
  },
};
