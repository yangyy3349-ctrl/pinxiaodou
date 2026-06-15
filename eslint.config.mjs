import nextPlugin from "@next/eslint-plugin-next";
import stylisticPlugin from "@stylistic/eslint-plugin";
import tsEslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import importPlugin from "eslint-plugin-import";
import prettierPlugin from "eslint-plugin-prettier";

const nextCoreWebVitalsRules = nextPlugin.configs["core-web-vitals"]?.rules ?? {};

const eslintConfig = [
  {
    ignores: [
      "svg/icons/*.tsx",
      ".next/**",
      "node_modules/**",
      "extracted/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      "@next/next": nextPlugin,
      "@stylistic": stylisticPlugin,
      "@typescript-eslint": tsEslint,
      import: importPlugin,
      prettier: prettierPlugin,
    },
    settings: {
      next: {
        rootDir: ".",
      },
    },
    rules: {
      ...nextCoreWebVitalsRules,

      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true },
      ],
      "@typescript-eslint/prefer-as-const": "error",
      "@typescript-eslint/no-require-imports": "warn",
      "@typescript-eslint/no-empty-function": "warn",
      "@typescript-eslint/no-empty-interface": "warn",

      "import/no-duplicates": "error",
      "import/no-unused-modules": [
        "error",
        {
          unusedExports: true,
          ignoreExports: [
            "src/app/layout.tsx",
            "src/app/page.tsx",
            "src/app/**/layout.tsx",
            "src/app/**/page.tsx",
            "src/app/**/route.ts",
            "src/proxy.ts",
          ],
        },
      ],
      "import/no-absolute-path": "error",
      "import/order": [
        "error",
        {
          groups: [["builtin", "external"], "internal", ["parent", "sibling", "index"]],
          pathGroups: [
            {
              pattern: "{react,react-dom,next,next/**}",
              group: "external",
              position: "before",
            },
            {
              pattern: "@/**",
              group: "internal",
              position: "before",
            },
          ],
          pathGroupsExcludedImportTypes: ["builtin"],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],

      "@stylistic/lines-between-class-members": [
        "error",
        "always",
        { exceptAfterSingleLine: false },
      ],
      "@stylistic/padding-line-between-statements": [
        "error",
        {
          blankLine: "always",
          prev: ["class", "function", "interface", "type", "export"],
          next: "*",
        },
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "block-like", next: "*" },
      ],

      "no-unused-labels": "error",
      "no-unreachable": "error",
      "no-console": "off",
      "no-unused-vars": "off",

      "prettier/prettier": "error",

      "@next/next/no-page-custom-font": "off",
    },
  },
];

export default eslintConfig;
