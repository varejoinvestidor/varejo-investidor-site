import next from "eslint-config-next/core-web-vitals";

export default [
  ...next,
  { ignores: [".next/**", "out/**", "build/**", "next-env.d.ts"] },
  {
    // Keep diagnostics visible for existing UI patterns without making the
    // framework migration depend on unrelated lifecycle and link refactors.
    rules: {
      "react-hooks/immutability": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "@next/next/no-html-link-for-pages": "warn",
      "@next/next/no-location-assign-relative-destination": "warn",
    },
  },
];
