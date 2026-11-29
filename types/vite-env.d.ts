/// <reference types="vite/client" />

// 项目自定义的环境变量类型
interface ImportMetaEnv {
  readonly VITE_BASE_API: string
  readonly VITE_HTTP_URL: string
  readonly VITE_REQUEST_TIMEOUT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
