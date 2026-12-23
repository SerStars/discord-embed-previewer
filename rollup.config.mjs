import svelte from "rollup-plugin-svelte";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";

const production = !process.env.ROLLUP_WATCH;

function css({ output }) {
  const styles = new Map();

  return {
    name: "css",
    transform(code, id) {
      if (!id.endsWith(".css")) return null;
      styles.set(id, code);
      return { code: "", map: { mappings: "" } };
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: output,
        source: [...styles.values()].join("\n"),
      });
    },
  };
}

export default {
  input: "src/main.js",
  output: {
    sourcemap: true,
    format: "iife",
    name: "app",
    file: "public/build/bundle.js",
  },
  plugins: [
    svelte({
      compilerOptions: {
        dev: !production,
      },
    }),
    css({ output: "bundle.css" }),

    resolve({
      browser: true,
      dedupe: ["svelte"],
      exportConditions: ["svelte"],
    }),
    commonjs(),

    production && terser(),
  ],
  onwarn(warning, warn) {
    if (
      warning.code === "CIRCULAR_DEPENDENCY" &&
      warning.ids?.every(
        (id) =>
          id.includes("node_modules/svelte/") ||
          id.endsWith("components/Component.svelte")
      )
    ) {
      return;
    }
    warn(warning);
  },
  watch: {
    clearScreen: false,
  },
};
