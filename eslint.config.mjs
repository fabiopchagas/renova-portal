import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

const anyFeature = {
  regex: '^@/features/',
  message: 'Features do not depend on each other. Compose them in src/app or share the code.',
};
const outOfTheFeature = {
  regex: '^(\\.\\./){2,}',
  message: "Use '@/' to leave the feature, so that its boundary stays visible.",
};
const formLibraries = {
  regex: '^(react-hook-form|@hookform/.*)$',
  message: 'Use src/components/form and src/lib instead of the library.',
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [anyFeature, outOfTheFeature, formLibraries] },
      ],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/lib/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [anyFeature] }] },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [formLibraries] }] },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
    'src/lib/api/schema.ts',
  ]),
]);
