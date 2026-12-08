<template>
  <div 
    ref="editorContainer" 
    class="code-editor-container" 
    :style="{ height: typeof props.height === 'number' ? props.height + 'px' : props.height }"
  ></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, shallowRef } from 'vue'
import * as monaco from 'monaco-editor'
import type { editor } from 'monaco-editor'

// Props
interface Props {
  modelValue: string
  language?: string
  theme?: 'light' | 'dark' | 'auto'
  height?: string | number
  width?: string | number
  readonly?: boolean
  placeholder?: string
  options?: any
}

const props = withDefaults(defineProps<Props>(), {
  language: 'json',
  theme: 'light',
  height: 200,
  width: '100%',
  readonly: false,
  placeholder: '',
  options: () => ({})
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'change': [value: string]
  'focus': []
  'blur': []
}>()

// 响应式数据
const editorContainer = ref<HTMLElement>()
const editorInstance = shallowRef<editor.IStandaloneCodeEditor>()

// 定义自定义主题（Google Cloud / 现代 IDE 清爽浅色与深色风格）
const defineCustomTheme = () => {
  monaco.editor.defineTheme('github-light', {
    base: 'vs',
    inherit: true,
    rules: [
      // JSON 专用配色
      { token: 'key', foreground: '0b57d0' },
      { token: 'string.key.json', foreground: '0b57d0' },
      { token: 'string', foreground: '137333' },
      { token: 'string.value.json', foreground: '137333' },
      { token: 'number', foreground: '8430ce' },
      { token: 'number.json', foreground: '8430ce' },
      { token: 'keyword.json', foreground: '0b57d0' },
      { token: 'delimiter.bracket', foreground: '5f6368' },
      { token: 'delimiter.square', foreground: '5f6368' },
      { token: 'delimiter.brace', foreground: '5f6368' },
      { token: 'delimiter.comma', foreground: '5f6368' },
      { token: 'delimiter.colon', foreground: '5f6368' },

      // Java / 通用代码配色（去粉红、去斜体注释、去杂乱彩虹色）
      { token: 'keyword', foreground: '0b57d0' },
      { token: 'identifier', foreground: '1f1f1f' },
      { token: 'variable', foreground: '1f1f1f' },
      { token: 'variable.name', foreground: '1f1f1f' },
      { token: 'type', foreground: '00639b' },
      { token: 'type.identifier', foreground: '00639b' },
      { token: 'function', foreground: '1f1f1f' },
      { token: 'constant', foreground: '8430ce' },
      { token: 'annotation', foreground: 'b06000' },
      { token: 'operator', foreground: '5f6368' },
      { token: 'delimiter', foreground: '5f6368' },
      { token: 'regexp', foreground: '137333' },
      { token: 'comment', foreground: '747775' },
      { token: 'comment.doc', foreground: '747775' },
      { token: 'tag', foreground: '0b57d0' },
      { token: 'attribute.name', foreground: '00639b' },
      { token: 'attribute.value', foreground: '137333' },
    ],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#1f1f1f',
      'editor.lineHighlightBackground': '#f4f7fc',
      'editorLineNumber.foreground': '#8e959e',
      'editorLineNumber.activeForeground': '#0b57d0',
      'editor.selectionBackground': '#d3e3fd',
      'editor.inactiveSelectionBackground': '#e8f0fe',
      'editor.selectionHighlightBackground': '#e8f0feaa',
      'editor.findMatchBackground': '#fef08a99',
      'editor.findMatchHighlightBackground': '#fef08a55',
      'editorCursor.foreground': '#0b57d0',
      'editorBracketMatch.background': '#e8f0fe',
      'editorBracketMatch.border': '#a8c7fa',
      'editorIndentGuide.background1': '#eef2f6',
      'editorIndentGuide.activeBackground1': '#c2d4ee',
      'editorGutter.background': '#f8fafd',
      'editorGutter.border': '#eef2f6'
    }
  })

  monaco.editor.defineTheme('github-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'key', foreground: '79b8ff', fontStyle: 'bold' },
      { token: 'string.key.json', foreground: '79b8ff', fontStyle: 'bold' },
      { token: 'string', foreground: '9ecbff' },
      { token: 'string.value.json', foreground: '9ecbff' },
      { token: 'number', foreground: '79c0ff' },
      { token: 'number.json', foreground: '79c0ff' },
      { token: 'keyword.json', foreground: '79c0ff' },
      { token: 'keyword', foreground: 'ff7b72' },
      { token: 'comment', foreground: '8b949e', fontStyle: 'italic' },
      { token: 'function', foreground: 'd2a8ff' },
      { token: 'type.identifier', foreground: 'd2a8ff' },
      { token: 'constant', foreground: '79c0ff' },
    ],
    colors: {
      'editor.background': '#1e1e1e',
      'editor.foreground': '#e6edf3',
      'editor.lineHighlightBackground': '#1f2937',
      'editorLineNumber.foreground': '#6e7681',
      'editorLineNumber.activeForeground': '#e6edf3',
      'editor.selectionBackground': '#3b5070',
      'editorCursor.foreground': '#58a6ff',
    }
  })
}

// 获取语言映射
const getMonacoLanguage = (lang: string): string => {
  const langMap: Record<string, string> = {
    javascript: 'javascript',
    typescript: 'typescript',
    json: 'json',
    xml: 'xml',
    sql: 'sql',
    html: 'html',
    css: 'css',
    java: 'java',
    kotlin: 'kotlin',
    text: 'plaintext',
    yaml: 'yaml'
  }
  
  return langMap[lang.toLowerCase()] || 'json'
}

// 获取主题
const getTheme = (): string => {
  if (props.theme === 'dark') {
    return 'github-dark'
  } else if (props.theme === 'auto') {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    return isDark ? 'github-dark' : 'github-light'
  }
  return 'github-light'
}

const DEFAULT_CODE_FONT_FAMILY = '"Intel One Mono", "SF Mono", Consolas, monospace'
const DEFAULT_CODE_FONT_SIZE = 12

// 主动触发并等待代码字体加载完成（带超时兜底，避免离线环境阻塞）
const waitForFonts = async (): Promise<void> => {
  try {
    const loadTask = Promise.all([
      document.fonts.load(`400 ${DEFAULT_CODE_FONT_SIZE}px "Intel One Mono"`),
      document.fonts.load(`500 ${DEFAULT_CODE_FONT_SIZE}px "Intel One Mono"`),
      document.fonts.ready
    ])
    await Promise.race([
      loadTask,
      new Promise<void>(resolve => setTimeout(resolve, 1500))
    ])
  } catch (error) {
    console.warn('Failed to wait for fonts:', error)
  }
}

// 创建编辑器
const createEditor = async () => {
  if (!editorContainer.value) return

  // 等待字体加载完成
  await waitForFonts()

  // 定义自定义主题
  defineCustomTheme()

  // 应用自定义选项和清晰现代代码字体
  const fontSize = props.options.fontSize || DEFAULT_CODE_FONT_SIZE
  const fontFamily = props.options.fontFamily || DEFAULT_CODE_FONT_FAMILY
  const lineHeight = props.options.lineHeight || Math.round(1.6 * fontSize)

  const editorOptions: editor.IStandaloneEditorConstructionOptions = {
    value: props.modelValue || '',
    language: getMonacoLanguage(props.language),
    theme: getTheme(),
    readOnly: props.readonly,
    fontSize: fontSize,
    fontFamily: fontFamily,
    fontLigatures: false,
    letterSpacing: 0,
    lineHeight: lineHeight,
    padding: { top: 8, bottom: 8 },
    tabSize: 4,
    insertSpaces: true,
    automaticLayout: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    lineNumbers: 'on',
    lineNumbersMinChars: 3,
    lineDecorationsWidth: 12,
    glyphMargin: false,
    folding: true,
    renderLineHighlight: 'line',
    selectOnLineNumbers: true,
    matchBrackets: 'always',
    autoClosingBrackets: 'always',
    autoClosingQuotes: 'always',
    formatOnPaste: true,
    formatOnType: true,
    smoothScrolling: true,
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: 'on',
    guides: {
      indentation: true,
      bracketPairs: false
    },
    scrollbar: {
      verticalScrollbarSize: 8,
      horizontalScrollbarSize: 8
    },
    bracketPairColorization: {
      enabled: false
    },
    ...props.options
  }

  editorInstance.value = monaco.editor.create(editorContainer.value, editorOptions)

  // 字体加载完成后，强制重新测量字体宽度与布局
  monaco.editor.remeasureFonts()
  await nextTick()
  editorInstance.value.layout()

  // 监听内容变化
  editorInstance.value.onDidChangeModelContent(() => {
    const value = editorInstance.value?.getValue() || ''
    emit('update:modelValue', value)
    emit('change', value)
  })

  // 监听焦点事件
  editorInstance.value.onDidFocusEditorText(() => {
    emit('focus')
  })

  editorInstance.value.onDidBlurEditorText(() => {
    emit('blur')
  })

  // 监听粘贴事件
  editorInstance.value.onDidPaste((e) => {
    handlePaste(e)
  })

  // 添加双击选中引号内字符串的功能
  setupDoubleClickSelection()
}

// 查找引号的开始和结束位置
const findQuoteRange = (lineContent: string, column: number): { start: number, end: number } | null => {
  let start = -1
  let end = -1
  
  // 向前查找起始引号（从双击位置向左）
  let escapeCount = 0
  for (let i = column - 2; i >= 0; i--) {
    if (lineContent[i] === '\\') {
      escapeCount++
    } else {
      if (lineContent[i] === '"' && escapeCount % 2 === 0) {
        start = i
        break
      }
      escapeCount = 0
    }
  }
  
  // 如果没有找到起始引号，返回null
  if (start === -1) return null
  
  // 向后查找结束引号（从双击位置向右）
  escapeCount = 0
  for (let i = column - 1; i < lineContent.length; i++) {
    if (lineContent[i] === '\\') {
      escapeCount++
    } else {
      if (lineContent[i] === '"' && escapeCount % 2 === 0) {
        end = i
        break
      }
      escapeCount = 0
    }
  }
  
  // 如果没有找到结束引号，返回null
  if (end === -1) return null
  
  return { start, end }
}

// 设置双击选中引号内字符串的功能
const setupDoubleClickSelection = () => {
  if (!editorInstance.value) return
  
  const domNode = editorInstance.value.getDomNode()
  if (!domNode) return
  
  // 监听双击事件
  domNode.addEventListener('dblclick', (e: MouseEvent) => {
    if (!editorInstance.value) return
    
    const target = editorInstance.value.getTargetAtClientPoint(e.clientX, e.clientY)
    if (!target || !target.position) return
    
    const model = editorInstance.value.getModel()
    if (!model) return
    
    const position = target.position
    const lineContent = model.getLineContent(position.lineNumber)
    
    // 检查是否在引号内或双击的是引号本身
    const isInString = isInsideString(model, position)
    const charAtPosition = lineContent[position.column - 1]
    
    // 如果不在引号内且双击的不是引号，则返回
    if (!isInString && charAtPosition !== '"') return
    
    // 查找引号范围
    const range = findQuoteRange(lineContent, position.column)
    if (!range) return
    
    // 选中引号内的内容（不包括引号本身）
    // range.start和range.end是字符串索引（从0开始）
    // Monaco的列号从1开始，所以需要+1
    // 再+1跳过开始引号，end不需要再+1因为我们想选到end之前（不包括结束引号）
    const selection = new monaco.Selection(
      position.lineNumber,
      range.start + 2, // +1转换为列号，再+1跳过开始引号
      position.lineNumber,
      range.end + 1    // +1转换为列号，这样就不包括结束引号
    )
    
    editorInstance.value.setSelection(selection)
    editorInstance.value.revealPositionInCenter(position)
    
    // 阻止默认的双击选中行为
    e.preventDefault()
    e.stopPropagation()
  })
}

// 转义字符串中的特殊字符
const escapeString = (str: string): string => {
  return str
    .replace(/\\/g, '\\\\')  // 反斜杠
    .replace(/"/g, '\\"')     // 双引号
    .replace(/\n/g, '\\n')    // 换行符
    .replace(/\r/g, '\\r')    // 回车符
    .replace(/\t/g, '\\t')    // 制表符
}

// 检测光标是否在字符串内
const isInsideString = (model: monaco.editor.ITextModel, position: monaco.Position): boolean => {
  const lineContent = model.getLineContent(position.lineNumber)
  const beforeCursor = lineContent.substring(0, position.column - 1)
  
  // 统计双引号数量，如果为奇数则在字符串内
  let doubleQuoteCount = 0
  let inEscape = false
  
  for (let i = 0; i < beforeCursor.length; i++) {
    const char = beforeCursor[i]
    
    if (inEscape) {
      inEscape = false
      continue
    }
    
    if (char === '\\') {
      inEscape = true
      continue
    }
    
    if (char === '"') {
      doubleQuoteCount++
    }
  }
  
  return doubleQuoteCount % 2 === 1
}

// 处理粘贴事件
const handlePaste = (e: any) => {
  if (!editorInstance.value) return
  
  const model = editorInstance.value.getModel()
  if (!model) return
  
  const selection = editorInstance.value.getSelection()
  if (!selection) return
  
  // 获取粘贴的位置
  const position = selection.getStartPosition()
  
  // 检查是否在字符串内
  if (!isInsideString(model, position)) {
    return // 不在字符串内，不处理
  }
  
  // 获取粘贴的范围
  const range = e.range
  if (!range) return
  
  // 延迟处理，让粘贴操作先完成
  setTimeout(() => {
    if (!editorInstance.value) return
    const model = editorInstance.value.getModel()
    if (!model) return
    
    // 获取粘贴后的内容
    const pastedText = model.getValueInRange(range)
    
    // 检查是否需要转义（如果包含需要转义的字符）
    if (/["\\\\n\r\t]/.test(pastedText)) {
      const escapedText = escapeString(pastedText)
      
      // 替换粘贴的内容为转义后的内容
      editorInstance.value.executeEdits('paste', [{
        range: range,
        text: escapedText
      }])
      
      // 设置光标位置到转义后文本的末尾
      const newPosition = new monaco.Position(
        range.endLineNumber,
        range.startColumn + escapedText.length
      )
      editorInstance.value.setPosition(newPosition)
    }
  }, 10)
}

// 更新编辑器内容
const updateEditorValue = (newValue: string) => {
  if (!editorInstance.value) return
  
  const currentValue = editorInstance.value.getValue()
  if (currentValue !== newValue) {
    editorInstance.value.setValue(newValue || '')
  }
}

// 更新语言
const updateLanguage = (lang: string) => {
  if (!editorInstance.value) return
  
  const model = editorInstance.value.getModel()
  if (model) {
    monaco.editor.setModelLanguage(model, getMonacoLanguage(lang))
  }
}

// 更新主题
const updateTheme = () => {
  monaco.editor.setTheme(getTheme())
}

// 更新只读状态
const updateReadOnly = (readonly: boolean) => {
  if (!editorInstance.value) return
  editorInstance.value.updateOptions({ readOnly: readonly })
}

// 监听props变化
watch(() => props.modelValue, (newValue) => {
  updateEditorValue(newValue)
})

watch(() => props.language, (newLang) => {
  updateLanguage(newLang)
})

watch(() => props.theme, () => {
  updateTheme()
})

watch(() => props.readonly, (newReadOnly) => {
  updateReadOnly(newReadOnly)
})

watch(() => [props.options?.fontSize, props.options?.fontFamily, props.options?.lineHeight], () => {
  if (!editorInstance.value) return
  
  const fontSize = props.options.fontSize || DEFAULT_CODE_FONT_SIZE
  const fontFamily = props.options.fontFamily || DEFAULT_CODE_FONT_FAMILY
  const lineHeight = props.options.lineHeight || Math.round(1.6 * fontSize)
  
  editorInstance.value.updateOptions({
    fontSize: fontSize,
    fontFamily: fontFamily,
    fontLigatures: false,
    lineHeight: lineHeight
  })
  monaco.editor.remeasureFonts()
})

// 处理窗口大小变化
const handleResize = () => {
  if (editorInstance.value) {
    // 延迟执行以确保DOM更新完成
    setTimeout(() => {
      editorInstance.value?.layout()
    }, 100)
  }
}

// 生命周期
onMounted(async () => {
  await nextTick()
  await createEditor()
  
  // 添加窗口大小变化监听器
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 移除事件监听器
  window.removeEventListener('resize', handleResize)
  
  editorInstance.value?.dispose()
  editorInstance.value = undefined
})

// 暴露方法给父组件
defineExpose({
  getEditor: () => editorInstance.value,
  getValue: () => editorInstance.value?.getValue() || '',
  setValue: (value: string) => updateEditorValue(value),
  focus: () => editorInstance.value?.focus(),
  blur: () => {
    const domNode = editorInstance.value?.getDomNode()
    if (domNode) {
      domNode.blur()
    }
  }
})
</script>

<style scoped>
.code-editor-container {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-sm);
  overflow: hidden;
  background: var(--im-bg-surface);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
  box-shadow: none;
  min-height: 200px;
  height: 100%;
}

.code-editor-container:hover {
  border-color: var(--im-border-strong);
}

.code-editor-container:focus-within {
  border-color: var(--im-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--im-accent) 14%, transparent);
}

.code-editor-container :deep(.monaco-editor) {
  height: 100%;
}

.code-editor-container :deep(.monaco-editor .margin) {
  background-color: #f8fafd;
}

:deep(.monaco-hover),
:deep(.monaco-hover .monaco-hover-content) {
  font-family: var(--im-font-mono) !important;
}
</style>
