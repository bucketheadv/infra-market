import { reactive } from 'vue'

export type ConfirmKind = 'danger' | 'copy' | 'warning' | 'default'

export interface ConfirmOptions {
  title: string
  description?: string
  subject?: string
  confirmText?: string
  kind?: ConfirmKind
}

export const confirmState = reactive({
  open: false,
  title: '',
  description: '',
  subject: '',
  confirmText: '确认',
  kind: 'default' as ConfirmKind
})

let resolvePending: ((confirmed: boolean) => void) | null = null

export const showConfirm = (options: ConfirmOptions): Promise<boolean> => {
  if (resolvePending) {
    resolvePending(false)
  }

  confirmState.title = options.title
  confirmState.description = options.description || ''
  confirmState.subject = options.subject || ''
  confirmState.confirmText = options.confirmText || '确认'
  confirmState.kind = options.kind || 'default'
  confirmState.open = true

  return new Promise((resolve) => {
    resolvePending = resolve
  })
}

export const closeConfirm = (confirmed: boolean) => {
  confirmState.open = false
  resolvePending?.(confirmed)
  resolvePending = null
}
