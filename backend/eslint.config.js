import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

import globals from 'globals';
import path from 'node:path';
import js from '@eslint/js';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const compat = new FlatCompat({
    baseDirectory: dirname,
    recommendedConfig: js.configs.recommended,
    allConfig: js.configs.all
});

export default [
    ...compat.extends('airbnb-base', 'prettier'),
    {
        languageOptions: {
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module'
            },
            globals: {
                ...globals.browser,
                ...globals.commonjs
            }
        },

        rules: {
            'no-console': 'off',
            radix: 'off',
            'spaced-comment': 'off',
            'no-return-await': 'off',
            'consistent-return': 'off',
            'global-require': 'off',
            'import/named': 'off',
            'import/prefer-default-export': 'off',
            'import/no-dynamic-require': 'off',
            'import/no-import-module-exports': 'off',
            'import/no-extraneous-dependencies': 'off',
            'no-underscore-dangle': 'off',
            'no-restricted-syntax': 'off',
            'no-plusplus': 'off',
            'no-continue': 'off',
            curly: ['error', 'multi-line'],
            'import/extensions': [
                'error',
                'ignorePackages',
                {
                    js: 'always',
                    jsx: 'always',
                    ts: 'always',
                    tsx: 'always'
                }
            ]
        }
    }
];
