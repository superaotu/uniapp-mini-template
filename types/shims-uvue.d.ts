// tsc 兜底：.uvue 组件由 HBuilderX 编译，这里仅声明模块形态
declare module '*.uvue' {
  const component: any
  export default component
}
