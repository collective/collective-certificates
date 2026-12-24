// The add-on lives outside the Volto app, so the app's configuration reaches
// it through this file: its TypeScript is parsed as TypeScript.
const path = require('path');

// The parser is installed with the Volto app: resolve it from there.
const parser = require.resolve('@typescript-eslint/parser', {
  paths: [path.resolve(__dirname, '../../volto')],
});

module.exports = {
  extends: ['../../volto/.eslintrc.js'],
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      parser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
  ],
};
