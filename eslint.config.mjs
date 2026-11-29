import parser from "@typescript-eslint/parser";

const coreBoundary = {
  create(context) {
    function checkSource({ source }) {
      if (source && !/^\.\/(?:[\w-]+\/)*[\w-]+\.js$/u.test(source.value)) {
        context.report({ node: source, message: "Core may import only core." });
      }
    }

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
    };
  },
};

export default [
  {
    files: ["src/**/*.ts", "src/**/*.cts", "tests/**/*.ts"],
    languageOptions: { parser },
    rules: {
      "no-constant-binary-expression": "error",
      "no-debugger": "error",
      "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
      "no-unreachable": "error",
    },
  },
  {
    files: ["src/core/**/*.ts"],
    plugins: { coast: { rules: { "core-boundary": coreBoundary } } },
    rules: {
      "coast/core-boundary": "error",
      "no-restricted-syntax": [
        "error",
        "ImportExpression",
        "TSImportEqualsDeclaration",
        "TSImportType",
      ],
      "no-restricted-globals": [
        "error",
        "Date",
        "console",
        "fetch",
        "performance",
        "process",
        "require",
        "setInterval",
        "setTimeout",
      ],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random" },
      ],
    },
  },
];
