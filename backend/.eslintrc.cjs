// Legacy ESLint config, matching the package's `eslint "..."` script.
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  plugins: ['@typescript-eslint'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
  env: { node: true, jest: true, es2022: true },
  ignorePatterns: ['dist', 'node_modules', 'coverage'],
  rules: {
    // Types are checked by `nest build`; ESLint stays focused on real mistakes.
    'no-undef': 'off',
    // ELA CSV data uses non-breaking spaces on purpose (in regexes and strings).
    'no-irregular-whitespace': ['error', { skipRegExps: true, skipStrings: true, skipComments: true, skipTemplates: true }],
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
    ],
    '@typescript-eslint/no-var-requires': 'off',
    '@typescript-eslint/ban-ts-comment': 'warn',
    'no-empty': 'warn',
  },
}
