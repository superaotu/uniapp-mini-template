import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { scanLayouts, wrapUvueWithLayout } from '../vite/uni-layouts-uvue'

const layout = {
  name: 'default',
  component: 'LayoutDefault',
  file: '/proj/layouts/default/index.uvue',
  importPath: '@/layouts/default/index.uvue'
}

describe('wrapUvueWithLayout', () => {
  it('包裹模板并把 import 注入 script setup', () => {
    const code = `<template>
  <view class="page">
    <text>hi</text>
  </view>
</template>

<script setup lang="ts">
const a = 1
</script>
`
    const result = wrapUvueWithLayout(code, layout)

    expect(result.changed).toBe(true)
    expect(result.code).toContain('<LayoutDefault>')
    expect(result.code).toContain('</LayoutDefault>')
    expect(result.code).toContain(`import LayoutDefault from '@/layouts/default/index.uvue'`)
    // import 必须在 script setup 内
    const scriptStart = result.code.indexOf('<script setup lang="ts">')
    expect(result.code.indexOf('import LayoutDefault')).toBeGreaterThan(scriptStart)
    // 原内容不丢
    expect(result.code).toContain('<text>hi</text>')
    expect(result.code).toContain('const a = 1')
  })

  it('重复执行不叠加包裹', () => {
    const code = `<template>
  <view class="page" />
</template>

<script setup lang="ts">
const a = 1
</script>
`
    const once = wrapUvueWithLayout(code, layout)
    const twice = wrapUvueWithLayout(once.code, layout)

    expect(once.changed).toBe(true)
    expect(twice.changed).toBe(false)
    expect(twice.code).toBe(once.code)
  })

  it('没有 template 时原样返回', () => {
    const code = `<script setup lang="ts">
const a = 1
</script>
`
    const result = wrapUvueWithLayout(code, layout)

    expect(result.changed).toBe(false)
    expect(result.code).toBe(code)
  })

  it('没有 script setup 时补一个', () => {
    const code = `<template>
  <view class="page" />
</template>
`
    const result = wrapUvueWithLayout(code, layout)

    expect(result.changed).toBe(true)
    expect(result.code).toContain('<script setup lang="ts">')
    expect(result.code).toContain(`import LayoutDefault from '@/layouts/default/index.uvue'`)
    expect(result.code).toContain('<LayoutDefault>')
  })
})

describe('scanLayouts', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'uvue-layouts-'))
  fs.mkdirSync(path.join(tmpRoot, 'layouts', 'default'), { recursive: true })
  fs.mkdirSync(path.join(tmpRoot, 'layouts', 'admin'), { recursive: true })
  fs.mkdirSync(path.join(tmpRoot, 'layouts', 'user'), { recursive: true })
  fs.writeFileSync(path.join(tmpRoot, 'layouts', 'default', 'index.uvue'), '')
  fs.writeFileSync(path.join(tmpRoot, 'layouts', 'admin', 'index.uvue'), '')
  fs.writeFileSync(path.join(tmpRoot, 'layouts', 'admin', 'detail.uvue'), '')
  fs.writeFileSync(path.join(tmpRoot, 'layouts', 'user', 'detail.uvue'), '')
  fs.writeFileSync(path.join(tmpRoot, 'layouts', 'ignore.vue'), '')

  afterAll(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true })
  })

  it('只扫 uvue，按目录名/index 生成布局名，同名用父目录区分', () => {
    const layouts = scanLayouts('layouts', '@', tmpRoot)

    expect(layouts.map(item => item.name).sort()).toEqual(['admin', 'default', 'detail', 'user-detail'])
    expect(layouts.map(item => item.component).sort()).toEqual(['LayoutAdmin', 'LayoutDefault', 'LayoutDetail', 'LayoutUserDetail'])
    expect(layouts.every(item => item.importPath.startsWith('@/layouts/'))).toBe(true)
  })
})
