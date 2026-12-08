/**
 * @description: Development mode
 */
export const devMode = 'development'

/**
 * @description: Production mode
 */
export const prodMode = 'production'

/**
 * @description: Get environment variables
 * @returns:
 * @example:
 */
export function getEnv(): string {
  return import.meta.env.MODE
}
export function getHttpUrl(): string {
  // H5 开发态走 vite 代理（VITE_BASE_API）规避跨域；App / 小程序没有代理，直连业务域名
  // #ifdef H5
  if (import.meta.env.DEV) {
    return import.meta.env.VITE_BASE_API
  }
  // #endif
  return import.meta.env.VITE_HTTP_URL
}

/**
 * @description: Is it a development mode
 * @returns:
 * @example:
 */
export function isDevMode(): boolean {
  return getEnv() === 'development'
}

/**
 * @description: Is it a production mode
 * @returns:
 * @example:
 */
export function isProdMode(): boolean {
  return getEnv() === 'production'
}
