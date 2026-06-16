import coreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = [...coreWebVitals, ...nextTypescript, prettierConfig];

export default eslintConfig;
