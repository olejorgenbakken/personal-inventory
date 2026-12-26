import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-debugger': 'error',
      'no-alert': 'error',
      'no-else-return': 'error',
      'no-param-reassign': ['error', { props: true }],
      'no-return-await': 'error',
      'no-warning-comments': ['warn', { terms: ['TODO', 'FIXME', 'HACK'], location: 'start' }],
      'no-restricted-globals': [
        'error',
        { name: 'event', message: 'Pass event objects explicitly; do not rely on the global event.' },
        { name: 'name', message: 'Use an explicitly scoped variable instead of window.name.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'eval', message: 'Dynamic code execution is prohibited.' },
        { object: 'document', property: 'write', message: 'Document.write is prohibited.' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    },
  },
)
