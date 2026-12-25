import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "public/sw.js",
      "public/sw.js.map",
      "public/swe-worker-*.js",
      "public/swe-worker-*.js.map",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
