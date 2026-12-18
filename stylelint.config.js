export default {
  extends: ["stylelint-config-standard"],
  ignoreFiles: ["dist/**", "node_modules/**"],
  rules: {
    "no-descending-specificity": true,
    "block-no-empty": true,
    // Keep colours written the way the palette already reads
    "color-hex-length": "long",
    "value-keyword-case": ["lower", { camelCaseSvgKeywords: true }],
    // Comments above a declaration stay attached to the declaration they
    // explain; one that opens a group keeps its blank line
    "declaration-empty-line-before": "never",
  },
}
