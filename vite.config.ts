import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "no-unused-vars": [
        "warn",
        {
          fix: {
            imports: "fix",
            variables: "off",
          },
        },
      ],
    },
    options: { typeAware: true, typeCheck: true },
  },
});
