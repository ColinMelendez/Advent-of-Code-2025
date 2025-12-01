import antfu from '@antfu/eslint-config'

export default antfu({
  formatters: true,
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
  rules: {
    // check for and disallow widening type assertions
    '@typescript-eslint/no-unsafe-type-assertion': 'error',

    // allow console.logs (we're just scripting here)
    'no-console': 'off',

    // lambda functions should always use argument parenthesis (two overlapping rules)
    'style/arrow-parens': ['error', 'always'],

    // I prefer to use arrow-functions at all times
    'antfu/top-level-function': 'off',

    // I prefer to control when I omit "new" when throwing errors
    'unicorn/throw-new-error': 'off',

    // make unused values warnings instead of errors for less visual noise while coding
    'unused-imports/no-unused-vars': 'warn',

    // allow for redeclarations to enable type and interface shadowing (useful for schemas)
    'ts/no-redeclare': 'off',
  },
})
