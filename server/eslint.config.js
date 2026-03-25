import js from '@eslint/js';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import eslintConfigPrettier from 'eslint-config-prettier';
import importX from 'eslint-plugin-import-x';
import perfectionist from 'eslint-plugin-perfectionist';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const tsconfigRootDir = import.meta.dirname;
const typeCheckedConfigs = tseslint.configs.recommendedTypeChecked.map((config) => ({
  ...config,
  files: ['**/*.ts'],
}));

export default tseslint.config(
  {
    ignores: ['dist/**'],
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
  {
    files: ['**/*.{js,ts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
  js.configs.recommended,
  ...typeCheckedConfigs,
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir,
      },
    },
    plugins: {
      'import-x': importX,
      perfectionist,
    },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          alwaysTryTypes: true,
          project: './tsconfig.json',
        }),
      ],
    },
    rules: {
      'sort-imports': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          fixStyle: 'separate-type-imports',
          prefer: 'type-imports',
        },
      ],
      '@typescript-eslint/no-misused-promises': [
        'error',
        {
          checksVoidReturn: {
            attributes: false,
          },
        },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'import-x/no-duplicates': 'error',
      'import-x/no-unresolved': 'error',
      'perfectionist/sort-imports': [
        'error',
        {
          customGroups: [
            {
              anyOf: [
                {
                  modifiers: ['value'],
                  selector: 'builtin',
                },
                {
                  modifiers: ['value'],
                  selector: 'external',
                },
              ],
              groupName: 'external-value',
            },
            {
              anyOf: [
                {
                  modifiers: ['type'],
                  selector: 'builtin',
                },
                {
                  modifiers: ['type'],
                  selector: 'external',
                },
              ],
              groupName: 'external-type',
            },
            {
              anyOf: [
                {
                  modifiers: ['value'],
                  selector: 'sibling',
                },
                {
                  modifiers: ['value'],
                  selector: 'index',
                },
              ],
              groupName: 'sibling-value',
            },
            {
              anyOf: [
                {
                  modifiers: ['type'],
                  selector: 'sibling',
                },
                {
                  modifiers: ['type'],
                  selector: 'index',
                },
              ],
              groupName: 'sibling-type',
            },
          ],
          groups: [
            ['external-value', 'external-type'],
            {
              newlinesBetween: 1,
            },
            ['value-internal', 'type-internal'],
            {
              newlinesBetween: 1,
            },
            ['value-parent', 'type-parent'],
            {
              newlinesBetween: 1,
            },
            ['sibling-value', 'sibling-type'],
          ],
          ignoreCase: true,
          internalPattern: ['^@/.+'],
          newlinesBetween: 1,
          newlinesInside: 0,
          order: 'asc',
          tsconfig: {
            rootDir: tsconfigRootDir,
          },
          type: 'alphabetical',
        },
      ],
      'perfectionist/sort-named-exports': [
        'error',
        {
          ignoreCase: true,
          order: 'asc',
          type: 'alphabetical',
        },
      ],
      'perfectionist/sort-named-imports': [
        'error',
        {
          ignoreCase: true,
          order: 'asc',
          type: 'alphabetical',
        },
      ],
    },
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  eslintConfigPrettier,
);
