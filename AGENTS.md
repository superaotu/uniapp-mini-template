# AGENTS.md

本文件是给进入本仓库工作的 AI 代理看的专属操作手册。目标不是介绍技术栈本身，而是帮助代理在最短时间内按本项目的真实约定完成改动，并尽量避免误改、漏改和无效重构。

## 1. 你正在接手的项目

- 项目类型：`uni-app` H5
- 主要技术：`Vue 3`、`TypeScript`、`Pinia`、`Wot Design Uni`、`UnoCSS`、`Vite`
- 包管理器：`pnpm`
- 路由来源：`@uni-helper/vite-plugin-uni-pages` 自动生成
- 路由使用：`@wot-ui/router`
- 请求封装：`@uni-helper/uni-network`

AI 在开始改代码前，默认先把自己当作“维护现有工程的人”，而不是“重新设计工程的人”。

## 2. 第一原则

1. 先读再改，优先读与任务直接相关的页面、API、store、配置文件。
2. 保持小步修改，尽量沿用现有目录、命名、调用方式和代码风格。
3. 不主动做大重构，不顺手清理无关代码，不引入新的架构层。
4. 能复用现有封装时，不直接绕过封装。
5. 改动后至少做一轮和任务风险匹配的自检。
6. 改动后，请务必在代码里添加注释。
7. 自检是可以build，但不需要运行。
8. use context7。
9. 变量，参数，常量必须加注释，方法需要简要说明功能。

## 3. 进入仓库后的最小阅读清单

如果用户没有指定文件，先看这些：

- `README.md`：项目概览与常用命令
- `package.json`：脚本、依赖、构建目标
- `pages.config.ts`：页面注册、首页、tabBar
- `vite.config.ts`：插件链、别名、页面常量生成逻辑
- `src/router/index.ts`：路由生成与导航守卫
- `src/services/request/index.ts`：请求拦截、loading、返回结构
- `src/layouts/tabbar.vue` 与 `src/composables/useTabbar.ts`：自定义 tabbar 机制

## 4. 目录与职责

### 页面层

- 页面放在 `src/pages/**`
- 分包页面放在 `src/pages-sub/**`
- 页面路由由文件系统自动生成，不手写集中式路由表
- 每个页面应使用 `definePage(...)`,页面名称name需要大写，如：UserInfo
- 当前启动页是 `pages/launch/launch`，如果是分享某页面，分享地址也应该是启动页，通过传参，在启动页处理跳转

### 布局与导航

- 自定义 tabbar 使用 `src/layouts/tabbar.vue`
- tab 项定义在 `src/composables/useTabbar.ts`
- 页面切 tab 时优先使用 `router.pushTab({ name })`
- 若新增或删除 tab 页面，需要同时检查：
  - `pages.config.ts` 中的 `tabBar.list`
  - `src/composables/useTabbar.ts`
  - 对应页面是否包裹 `Tabbar`

### 服务层

- API 按业务域放在 `src/services/apis/*.ts`
- 请求统一走 `src/services/request/index.ts`
- 除非有明确理由，不要直接使用 `uni.request`
- 当前请求层约定：
  - `GET` 请求通常传 `{ params }`
  - `POST` 请求通常直接传对象
  - 默认支持全局 loading
  - 返回值通常已被拦截器处理为业务数据

### 状态管理

- Pinia store 放在 `src/stores/modules/*.ts`
- 新增全局状态优先放 store，不要散落在页面里模拟全局单例

### 工具与环境

- 环境变量读取走 `src/utils/env.ts`
- 通用工具优先放 `src/utils/**`

## 5. 自动生成文件：默认不要手改

以下文件或内容带有明显生成属性，AI 默认不要手动编辑，除非用户明确要求：

- `src/pages.json`
- `src/manifest.json`
- `src/constants/pageConst.ts`

原因：

- `pages.json`、`manifest.json` 由插件链生成
- `src/constants/pageConst.ts` 由 `builder/write-page-const.js` 自动写入

如果任务涉及页面路径常量、页面注册或 manifest 配置，优先修改源配置，而不是改生成结果。

## 6. 本项目里的具体编码约定

1. Vue 组件默认使用 `<script setup lang="ts">`
2. 组件在模板中使用 `PascalCase`
3. 新代码优先使用组合式 API
4. 样式优先延续当前文件写法；不要强行把全项目改成另一种风格
5. 文案默认使用中文，除非该区域已有明确英文风格
6. 日志、调试代码是否保留，以任务目标为准；不要机械地全删或全加
7. 类型能补则补，但不要为了“绝对完美类型”把简单改动做得很重

## 7. 新增页面时怎么做

1. 在 `src/pages` 或 `src/pages-sub` 下创建页面目录和 `.vue` 文件，页面模板看情况要或者不要
2. 在页面中补 `definePage({ name, style })`
3. 如属于 tab 页，接入 `Tabbar` 布局
4. 如需要跳转，优先走现有 router 能力
5. 如需要路径常量，依赖生成后的 `PageUrlConst`，不要手写另一套常量

注意：`PageUrlConst` 是生成物。如果你新增页面后常量未出现，优先检查页面路径和构建生成流程，而不是直接改该文件。

## 8. 新增接口时怎么做

1. 优先放入最接近业务域的 `src/services/apis/*.ts`
2. 保持现有函数式导出风格
3. `GET` / `POST` 参数形态与同文件已有接口保持一致
4. 如果响应结构特殊，再考虑在调用侧或请求层补适配
5. 不要在页面里堆接口地址字符串

## 9. 修改页面时优先留意这些联动点

- 是否影响 tabbar 高亮与切换
- 是否影响首页 `launch` 的跳转路径
- 是否依赖 `PageUrlConst`
- 是否需要更新 store、接口或环境变量
- 是否会触发多端差异，尤其是 `H5` / `微信小程序` / `App`，以H5为主，其它端加上TODO说明就行

## 10. 常用命令

```sh
pnpm install
pnpm dev:h5
pnpm dev:mp-weixin
pnpm type-check
pnpm lint
pnpm styleslint
pnpm test
```

如果只是改了 TS/Vue 逻辑，至少优先跑：

```sh
pnpm type-check
pnpm lint
```

如果只改样式，可补跑：

```sh
pnpm styleslint
```

## 11. AI 的工作方式要求

### 应该做

- 改动前先用搜索确认相关实现位置
- 优先修改离需求最近的文件
- 在最终说明里告诉用户：
  - 改了哪些文件
  - 为什么这样改
  - 是否完成验证
  - 有没有残留风险

### 不应该做

- 不要把生成文件当源码改
- 不要新增一套和现有请求层、路由层平行的封装
- 不要为了“代码更优雅”擅自大面积搬运、改名、拆目录
- 不要无依据替换依赖或升级技术栈

## 12. 提交前自检清单

在结束任务前，至少确认：

- 相关文件是否仍符合现有目录职责
- 页面跳转路径是否正确
- tab 页面联动是否完整
- 请求调用是否仍走统一封装
- 没有误改自动生成文件
- 已运行与风险匹配的检查命令，或明确说明未运行

## 13. 一句话行为准则

在这个仓库里，AI 最重要的不是“写出一套新的最好方案”，而是“沿着现有工程约定，稳定地把当下任务做对”。
