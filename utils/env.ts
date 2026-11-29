// uni-app x 编译期注入的环境变量
declare const process: {
  env: {
    NODE_ENV?: string
  }
}

export const devMode = 'development'
export const prodMode = 'production'

// 各环境接口地址：uni-app x 不建议依赖 .env 注入，直接在这里维护
const httpUrlMap: Record<string, string> = {
  development: 'https://api.github.com',
  production: 'https://api.github.com'
}

export function getEnv(): string {
  return process.env.NODE_ENV || prodMode
}

export function getHttpUrl(): string {
  return httpUrlMap[getEnv()] || httpUrlMap[prodMode]
}

export function isDevMode(): boolean {
  return getEnv() === devMode
}

export function isProdMode(): boolean {
  return getEnv() === prodMode
}
