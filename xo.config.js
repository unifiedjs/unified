/**
 * @import {FlatXoConfig} from 'xo'
 */

/** @type {FlatXoConfig} */
const xoConfig = [
  {
    name: 'default',
    prettier: 'compat',
    rules: {
      'import-x/order': 'off',
      'jsdoc/check-indentation': 'off',
      'jsdoc/check-line-alignment': 'off',
      'jsdoc/check-param-names': 'off',
      'jsdoc/check-template-names': 'off',
      'jsdoc/informative-docs': 'off',
      'jsdoc/reject-any-type': 'off',
      'jsdoc/reject-function-type': 'off',
      'jsdoc/require-asterisk-prefix': 'off',
      'jsdoc/require-returns-check': 'off',
      'jsdoc/valid-types': 'off',
      'no-shadow': 'off',
      'prefer-arrow-callback': 'off',
      'regexp/prefer-named-capture-group': 'off',
      'require-unicode-regexp': 'off',
      'unicorn/consistent-boolean-name': 'off',
      'unicorn/no-this-assignment': 'off',
      'unicorn/single-line-block-comment-style': 'off'
    },
    space: true
  },
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-restricted-types': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/strict-boolean-expressions': 'off',
      'import-x/no-duplicates': 'off'
    }
  },
  {
    files: ['test/**/*.js'],
    rules: {
      'jsdoc/require-description': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'node-test/no-import-test-files': 'off',
      'node-test/prefer-equality-assertion': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/prefer-then-catch': 'off',
      'unicorn/require-array-sort-compare': 'off'
    }
  },
  {
    files: ['package.json'],
    rules: {
      'package-json/no-orphan-types': 'off',
      'package-json/require-engines': 'off',
      'package-json/sort-files': 'off',
      'package-json/sort-properties': 'off',
      'package-json/valid-fields': 'off'
    }
  }
]

export default xoConfig
