import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // These views are imperative canvas engines and submit timers. Their refs
    // intentionally hold the latest callbacks and mutable animation state;
    // they are not React render inputs and are not compiled by React Compiler.
    files: [
      "app/crypto/components/**/*.{js,jsx}",
      "app/crypto/full/**/*.{js,jsx}",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/preserve-manual-memoization": "off",
    },
  },
  {
    // The phased shell deliberately hydrates local persistence and synchronizes
    // its shareable URL/demo controls after mount. These effects are state
    // adapters for external browser state, not derived render state. The share
    // helper also owns an off-screen DOM capture target; that ref is consumed
    // only by user-triggered image actions, never as rendered state.
    files: ["app/page.tsx"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".claude/**",
    // Checked-in runtime/vendor snapshots are delivery artifacts rather than
    // authored prototype source. Lint their integration points, not minified
    // or upstream Three.js internals.
    "public/assets/vendor/**",
    "public/assets/referral-3d/**",
    "public/reference/**",
  ]),
]);

export default eslintConfig;
