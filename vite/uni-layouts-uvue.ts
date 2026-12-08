import type { Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parse as parseSfc } from '@vue/compiler-sfc'

/**
 * uni-app x（.uvue）版布局插件。
 * 参考 @uni-helper/vite-plugin-uni-layouts，但原插件只 glob *.vue、只 transform .vue/.nvue，
 * 且依赖 app.component 运行时注册——uvue 组件必须编译期可解析，所以这里改为在页面源码里
 * 直接注入 import + 用组件标签包裹模板。
 */

export interface UvueLayoutsOptions {
  /** 布局目录，相对项目根 */
  layoutDir?: string
  /** 默认布局名；false 表示默认不套布局 */
  defaultLayout?: string | false
  /** 按页面覆盖：键是 pages.json 里的 path（不带扩展名），false 表示该页不套布局 */
  pages?: Record<string, string | false>
  /** 路径别名，用于生成 import */
  alias?: string
}

interface Layout {
  name: string
  component: string
  file: string
  importPath: string
}

const UVUE_RE = /\.uvue$/

// default / admin-home / detail_index 统一转成 PascalCase，拼成 LayoutXxx 组件名
function toPascal(name: string) {
  return name
    .split(/[-_.]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

function walkUvue(dir: string, out: string[] = []) {
  if (!fs.existsSync(dir)) {
    return out
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkUvue(full, out)
    }
    else if (entry.isFile() && UVUE_RE.test(entry.name)) {
      out.push(full)
    }
  }
  return out
}

/**
 * 扫描布局目录。命名规则：`default/index.uvue` 叫 default，`default/default.uvue` 也叫 default，
 * `admin/index.uvue` 叫 admin；同名冲突时用上级目录名区分。
 */
export function scanLayouts(layoutDir: string, alias = '@', root = process.cwd()): Layout[] {
  const dir = path.resolve(root, layoutDir)
  const layouts: Layout[] = []
  const used = new Set<string>()
  for (const file of walkUvue(dir).sort()) {
    const relativeFile = path.relative(dir, file).replace(/\\/g, '/')
    const parts = relativeFile.split('/')
    const fileName = parts.pop()!.replace(UVUE_RE, '')
    const dirParts = parts
    const baseName = fileName.toLowerCase() === 'index'
      ? (dirParts.at(-1) || fileName)
      : fileName
    // 同名布局逐级加父目录区分，仍冲突就加序号，保证组件名唯一
    let name = baseName
    if (used.has(name)) {
      for (let depth = 1; depth <= dirParts.length; depth++) {
        const candidate = [...dirParts.slice(-depth), baseName].join('-')
        if (!used.has(candidate)) {
          name = candidate
          break
        }
      }
      let index = 2
      while (used.has(name)) {
        name = `${baseName}-${index++}`
      }
    }
    used.add(name)
    const importPath = `${alias}/${path.relative(root, file).replace(/\\/g, '/')}`
    layouts.push({
      name,
      component: `Layout${toPascal(name)}`,
      file,
      importPath
    })
  }
  return layouts
}

export function findLayout(layouts: Layout[], name: string) {
  return layouts.find(layout => layout.name === name)
}

/**
 * 把页面模板包进布局组件，并在 script setup 顶部注入 import。
 * 纯字符串处理 + compiler-sfc 提供的偏移，方便单测；不生成 sourcemap（模板结构未变）。
 */
export function wrapUvueWithLayout(code: string, layout: Layout) {
  if (code.includes(`from '${layout.importPath}'`)) {
    return { code, changed: false }
  }

  const { descriptor } = parseSfc(code)
  const template = descriptor.template
  if (!template) {
    return { code, changed: false }
  }

  const importLine = `import ${layout.component} from '${layout.importPath}'`

  // 1. script setup 存在则插到内容最前面；不存在则补一个，保证组件能在编译期解析
  let next = code
  if (descriptor.scriptSetup) {
    const at = descriptor.scriptSetup.loc.start.offset
    next = `${next.slice(0, at)}\n${importLine}\n${next.slice(at)}`
  }
  else {
    next = `${next}\n<script setup lang="ts">\n${importLine}\n</script>\n`
  }

  // 2. 重新解析拿到偏移（插入 import 后模板位置已偏移）
  const { descriptor: fresh } = parseSfc(next)
  const freshTemplate = fresh.template
  if (!freshTemplate) {
    return { code, changed: false }
  }

  const start = freshTemplate.loc.start.offset
  const end = freshTemplate.loc.end.offset
  const content = freshTemplate.content
  const wrapped = `\n  <${layout.component}>${content}  </${layout.component}>\n`
  return {
    code: `${next.slice(0, start)}${wrapped}${next.slice(end)}`,
    changed: true
  }
}

export default function UniLayoutsUvue(userOptions: UvueLayoutsOptions = {}): Plugin {
  const options = {
    layoutDir: 'layouts',
    defaultLayout: false as string | false,
    pages: {},
    alias: '@',
    ...userOptions
  }

  let root = process.cwd()
  let layouts: Layout[] = []
  const warned = new Set<string>()

  const resolveLayoutName = (pageKey: string): string | false => {
    const override = options.pages[pageKey]
    if (override !== undefined) {
      return override
    }
    return options.defaultLayout
  }

  return {
    name: 'uni-layouts-uvue',
    // 必须早于 uni() 的 uvue 编译，先拿到原始 SFC 源码
    enforce: 'pre',
    configResolved(config) {
      root = config.root
      layouts = scanLayouts(options.layoutDir, options.alias, root)
    },
    configureServer(server) {
      const dir = path.resolve(root, options.layoutDir)
      server.watcher.add(dir)
      // 布局增删改后重新扫描并整页刷新，避免模板改动不生效
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(dir) || !UVUE_RE.test(file)) {
          return
        }
        layouts = scanLayouts(options.layoutDir, options.alias, root)
        warned.clear()
        server.moduleGraph.invalidateAll()
        server.ws.send({ type: 'full-reload' })
      })
    },
    transform(code, id) {
      if (!UVUE_RE.test(id)) {
        return
      }
      const pageKey = path.relative(root, id).replace(/\\/g, '/').replace(UVUE_RE, '')
      const layoutName = resolveLayoutName(pageKey)
      if (!layoutName) {
        return
      }
      const layout = findLayout(layouts, layoutName)
      if (!layout) {
        if (!warned.has(pageKey)) {
          warned.add(pageKey)
          console.warn(`[uni-layouts-uvue] 页面 ${pageKey} 指定的布局 "${layoutName}" 不存在，按无布局渲染`)
        }
        return
      }
      const result = wrapUvueWithLayout(code, layout)
      if (!result.changed) {
        return
      }
      return { code: result.code, map: null }
    }
  }
}
