import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    rules: {
      "jsx-quotes": ["error", "prefer-double"],
      quotes: ["error", "double", { avoidEscape: false }]
    }
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    },
    rules: {
      "jsx-quotes": ["error", "prefer-single"],
      quotes: ["error", "single", { avoidEscape: false }],
      "no-console": "off"
    }
  },
  {
    files: ["design/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser
      }
    },
    rules: {
      "@typescript-eslint/no-unused-expressions": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "no-console": "off",
      "no-empty": "off"
    }
  },
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/.wrangler/**"
    ]
  }
];
