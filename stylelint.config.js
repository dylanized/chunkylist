export default {
  extends: ["stylelint-config-standard"],
  ignoreFiles: ["dist/**", "node_modules/**"],
  rules: {
    // The app leans on the cascade: later media queries and the hover rules
    // deliberately override earlier ones, and reordering the file to satisfy
    // this would change which rule wins
    "no-descending-specificity": null,

    // Empty rule sets left over from removed styles would hide their selectors
    // from a reader without doing anything
    "block-no-empty": true,

    // Keep colours written the way the palette already reads
    "color-hex-length": "long",
    "value-keyword-case": ["lower", { camelCaseSvgKeywords: true }],

    // Comments above a declaration stay attached to the declaration they
    // explain; one that opens a group keeps its blank line
    "declaration-empty-line-before": null,
  },
}
