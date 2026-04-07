// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript"), {
  ignores: [
    "node_modules/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ],
}, {
  rules: {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unused-vars": "warn",
  },
}, {
  files: ["components/scriptwriting/ScreenplayEditor.tsx", "lib/screenplay/censor_script.ts", "lib/screenplay/screenplay.ts"],
  rules: {
    "@typescript-eslint/no-explicit-any": "off",
  },
}, {
  files: ["components/censor/CensorEditor.tsx"],
  rules: {
    "@typescript-eslint/no-explicit-any": "off",
    "prefer-const": "off",
  },
}, {
  files: ["components/scriptwriting/ScreenplayEditor.tsx"],
  rules: {
    "prefer-const": "off",
  },
}, // Test files configuration - disable strict rules for test files
{
  files: [
    "**/*.test.ts",
    "**/*.test.tsx",
    "**/__tests__/**/*",
    "vitest.config.ts",
    "vitest.setup.ts",
    "vitest.d.ts",
  ],
  rules: {
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-empty-object-type": "off",
    "@typescript-eslint/no-unused-vars": "off",
  },
}, ...storybook.configs["flat/recommended"]];

export default eslintConfig;
