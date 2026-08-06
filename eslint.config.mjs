import antfu from "@antfu/eslint-config"
import vaaski from "eslint-plugin-vaaski"
import withNuxt from "./.nuxt/eslint.config.mjs"

export default withNuxt(
  antfu(
    {
      type: "app",

      vue: true,
      typescript: true,

      formatters: {
        css: true,
        html: true,
      },

      stylistic: {
        quotes: "double",
        indent: 2,
      },

      /// keep-sorted
      rules: {
        "@stylistic/brace-style": ["error", "1tbs"],
        "@typescript-eslint/consistent-type-definitions": ["error", "type"],
        "antfu/if-newline": "off",
        "antfu/no-top-level-await": "off",
        "antfu/top-level-function": "off",
        "n/prefer-global/process": ["error", "always"],
        "no-console": "off",
        "ts/explicit-function-return-type": "off",
      },

      /// keep-sorted
      ignores: ["./dist", "./output"],
    },
    {
      files: ["**/*.ts", "**/*.vue"],
      plugins: { vaaski },
      rules: {
        "vaaski/if-newline": "error",
      },
    },
    {
      files: ["**/*.md"],
      /// keep-sorted
      rules: {
        "markdown/heading-increment": "off",
        "markdown/no-missing-atx-heading-space": "off",
        "markdown/no-multiple-h1": "off",
      },
    },
  ),
)
