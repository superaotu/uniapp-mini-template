import antfu from '@antfu/eslint-config'

// .uvue 由 HBuilderX 编译器与 IDE 校验，ESLint 只处理 ts/js/配置类文件
export default antfu({
  vue: true,
  typescript: true,
  ignores: [
    'dist/**',
    'unpackage/**',
    'node_modules/**',
    'docs/**',
    'pages.json',
    'manifest.json',
    '**/*.uvue'
  ]
}, {
  rules: {
    'no-console': 'off',
    'no-debugger': 'off',
    'no-async-promise-executor': 'off',
    '@typescript-eslint/no-unused-vars': 'warn',
    'style/comma-dangle': ['error', 'never']
  }
})
