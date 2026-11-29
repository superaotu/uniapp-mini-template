import type { ComputedRef, Ref } from 'vue'

interface Rule {
  required?: boolean | Ref<boolean> | ComputedRef<boolean>
  min?: number
  max?: number
  pattern?: string
  message: string
}

interface ValidateCb {
  (bool: boolean, value?: any): void
}

// 避免依赖 vue 运行时 API
function unwrap(value: boolean | Ref<boolean> | ComputedRef<boolean>): boolean {
  return typeof value === 'boolean' ? value : value.value
}

// 表单校验
export function validate(form: Record<string, any>, rules: Record<string, Rule[]>, cb: ValidateCb) {
  for (const key in form) {
    const value = form[key]
    const rule = rules[key]
    if (rule) {
      for (const r of rule) {
        if (
          (r.required && !unwrap(r.required) && !value)
          || (r.min && value.length < r.min)
          || (r.max && value.length > r.max)
          || (r.pattern && !new RegExp(r.pattern).test(value))
        ) {
          return failValidate(r.message, cb, value, key)
        }
      }
    }
  }
  return cb(true)
}

export function failValidate(msg: string, cb: ValidateCb, value?: any, key?: string) {
  const content = msg || `${key}验证不通过`
  console.error(content)
  uni.showToast({ title: content })
  cb(false, value)
}
