<template>
  <div class="interface-edit-page">
    <div class="form-header">
      <div class="header-content">
        <div class="header-icon">
          <ApiOutlined />
        </div>
        <div class="header-text">
          <div class="header-title">{{ isEdit ? '编辑接口' : '创建接口' }}</div>
          <div class="header-subtitle">{{ isEdit ? '修改接口信息和参数配置' : '创建新的接口并配置参数' }}</div>
        </div>
      </div>
    </div>

    <div class="form-content">
      <a-card class="form-card" :bordered="false">
        <a-form
          ref="formRef"
          :model="form"
          :rules="rules"
          :label-col="{ span: 2 }"
          :wrapper-col="{ span: 22 }"
          class="interface-form-content"
          size="small"
          layout="horizontal"
        >
          <!-- 基本信息区域 -->
          <div class="form-section basic-info-section">
            <div class="section-header">
              <div class="section-icon">
                <IdcardOutlined />
              </div>
              <div class="section-title">基本信息</div>
            </div>
            
            <a-form-item label="接口名称" name="name" class="basic-info-item">
              <a-input
                v-model:value="form.name"
                placeholder="请输入接口名称"
                size="middle"
                class="form-input"
              >
                <template #prefix>
                  <ApiOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>

            <a-form-item label="请求方法" name="method" class="basic-info-item">
              <a-select
                v-model:value="form.method"
                placeholder="请选择请求方法"
                size="middle"
                class="form-input method-select"
                @change="handleMethodChange"
              >
                <a-select-option
                  v-for="method in HTTP_METHODS"
                  :key="method.value"
                  :value="method.value"
                >
                  {{ method.label }}
                </a-select-option>
              </a-select>
            </a-form-item>

            <a-form-item 
              v-if="form.method && ['POST', 'PUT', 'PATCH'].includes(form.method)"
              label="POST类型" 
              name="postType"
              :rules="[{ required: true, message: '请选择POST类型' }]"
              class="basic-info-item basic-info-item--wide"
            >
              <a-select
                v-model:value="form.postType"
                placeholder="请选择POST类型"
                size="middle"
                class="form-input post-type-select"
              >
                <a-select-option
                  v-for="type in POST_TYPES"
                  :key="type.value"
                  :value="type.value"
                >
                  {{ type.label }}
                </a-select-option>
              </a-select>
            </a-form-item>

            <a-form-item label="请求URL" name="url" class="basic-info-item basic-info-item--wide">
              <a-input
                v-model:value="form.url"
                placeholder="请输入请求URL"
                size="middle"
                class="form-input url-input"
              >
                <template #prefix>
                  <LinkOutlined class="input-icon" />
                </template>
              </a-input>
            </a-form-item>

            <a-form-item label="接口环境" name="environment" class="basic-info-item">
              <a-select
                v-model:value="form.environment"
                placeholder="请选择接口环境"
                size="middle"
                class="form-input"
                allow-clear
              >
                <template #suffixIcon>
                  <EnvironmentOutlined />
                </template>
                <a-select-option
                  v-for="tag in TAGS"
                  :key="tag.value"
                  :value="tag.value"
                >
                  {{ tag.label }}
                </a-select-option>
              </a-select>
            </a-form-item>

            <a-form-item label="超时时间" name="timeout" class="basic-info-item">
              <a-input-number
                v-model:value="form.timeout"
                :min="1"
                :max="300"
                :step="1"
                placeholder="请输入超时时间"
                size="middle"
                class="form-input"
                addon-after="秒"
                style="width: 100%"
              >
                <template #prefix>
                  <ClockCircleOutlined class="input-icon" />
                </template>
              </a-input-number>
              <div class="form-help-text">
                接口执行超时时间，范围：1秒 - 5分钟，默认60秒
              </div>
            </a-form-item>

            <a-form-item label="取值路径" name="valuePath" class="basic-info-item basic-info-item--wide">
              <a-input
                v-model:value="form.valuePath"
                placeholder="例如：$.data.result 或 $.items[0].name"
                size="middle"
                class="form-input value-path-input"
                allow-clear
              >
                <template #prefix>
                  <NodeIndexOutlined class="input-icon" />
                </template>
                <template #suffix>
                  <a-tooltip title="JSONPath示例">
                    <a-button 
                      type="text" 
                      size="small" 
                      @click="showJsonPathExamples"
                      style="padding: 0; height: auto;"
                    >
                      <span style="font-size: 12px;">示例</span>
                    </a-button>
                  </a-tooltip>
                </template>
              </a-input>
              <div class="form-help-text">
                可选，用于从响应结果中提取特定值。支持JSONPath表达式，如：$.data.result、$.items[0].name等
              </div>
            </a-form-item>

            <a-form-item label="接口描述" name="description" class="basic-info-item basic-info-item--wide">
              <a-textarea
                v-model:value="form.description"
                placeholder="请输入接口描述"
                :rows="4"
                size="middle"
                class="form-textarea"
                show-count
                :maxlength="200"
              />
            </a-form-item>
          </div>

          <!-- 参数配置区域 -->
          <div class="form-section">
            <div class="section-header">
              <div class="section-icon">
                <SettingOutlined />
              </div>
              <div class="section-title">参数配置</div>
            </div>
            
            <!-- URL参数配置 -->
            <a-form-item label="URL参数">
              <div class="compact-params-container">
                <div class="compact-params-header">
                  <span class="params-count">{{ form.urlParams?.length || 0 }} 个参数</span>
                </div>
                
                <div v-if="form.urlParams && form.urlParams.length > 0" class="compact-params-list">
                  <div v-for="(param, index) in form.urlParams" :key="index" class="compact-param-item">
                    <div class="compact-param-content">
                      <ParamForm
                        :param="param"
                        :index="index"
                        param-type="urlParams"
                        :disabled="false"
                        @input-type-change="handleInputTypeChange"
                        @data-type-change="handleDataTypeChange"
                        @default-value-change="handleDefaultValueChange"
                        @param-name-change="handleParamNameChange"
                        @add-option="handleAddOption"
                        @remove-option="handleRemoveOption"
                      />
                    </div>
                    <ThemeButton
                      variant="danger"
                      size="small"
                      :icon="DeleteOutlined"
                      @click="handleRemoveUrlParam(index)"
                      class="compact-delete-btn"
                    />
                  </div>
                </div>
                
                <div v-else class="compact-no-params">
                  <span class="no-params-text">暂无URL参数</span>
                </div>
                
                <div class="compact-params-footer">
                  <ThemeButton
                    variant="primary"
                    size="small"
                    :icon="PlusOutlined"
                    @click="handleAddUrlParam"
                    class="add-param-btn"
                  >
                    添加URL参数
                  </ThemeButton>
                </div>
              </div>
            </a-form-item>

          <!-- Header参数配置 -->
          <a-form-item label="Header参数">
            <div class="compact-params-container">
              <div class="compact-params-header">
                <span class="params-count">{{ form.headerParams?.length || 0 }} 个参数</span>
              </div>
              
              <div v-if="form.headerParams && form.headerParams.length > 0" class="compact-params-list">
                <div v-for="(param, index) in form.headerParams" :key="index" class="compact-param-item">
                  <div class="compact-param-content">
                    <ParamForm
                      :param="param"
                      :index="index"
                      param-type="headerParams"
                      :disabled="false"
                      @input-type-change="handleInputTypeChange"
                      @data-type-change="handleDataTypeChange"
                      @default-value-change="handleDefaultValueChange"
                      @param-name-change="handleParamNameChange"
                      @add-option="handleAddOption"
                      @remove-option="handleRemoveOption"
                    />
                  </div>
                  <ThemeButton
                    variant="danger"
                    size="small"
                    :icon="DeleteOutlined"
                    @click="handleRemoveHeaderParam(index)"
                    class="compact-delete-btn"
                  />
                </div>
              </div>
              
              <div v-else class="compact-no-params">
                <span class="no-params-text">暂无Header参数</span>
              </div>
              
              <div class="compact-params-footer">
                <ThemeButton
                  variant="primary"
                  size="small"
                  :icon="PlusOutlined"
                  @click="handleAddHeaderParam"
                  class="add-param-btn"
                >
                  添加Header参数
                </ThemeButton>
              </div>
            </div>
          </a-form-item>

          <!-- Body参数配置 -->
          <a-form-item 
            v-if="form.method && ['POST', 'PUT', 'PATCH'].includes(form.method)"
            label="Body参数"
          >
            <div class="compact-params-container">
              <div class="compact-params-header">
                <span class="params-count">{{ form.bodyParams?.length || 0 }} 个参数</span>
              </div>
              
              <div v-if="form.bodyParams && form.bodyParams.length > 0" class="compact-params-list">
                <div v-for="(param, index) in form.bodyParams" :key="index" class="compact-param-item">
                  <div class="compact-param-content">
                    <ParamForm
                      :param="param"
                      :index="index"
                      param-type="bodyParams"
                      :disabled="false"
                      @input-type-change="handleInputTypeChange"
                      @data-type-change="handleDataTypeChange"
                      @default-value-change="handleDefaultValueChange"
                      @param-name-change="handleParamNameChange"
                      @add-option="handleAddOption"
                      @remove-option="handleRemoveOption"
                    />
                  </div>
                  <ThemeButton
                    variant="danger"
                    size="small"
                    :icon="DeleteOutlined"
                    @click="handleRemoveBodyParam(index)"
                    class="compact-delete-btn"
                  />
                </div>
              </div>
              
              <div v-else class="compact-no-params">
                <span class="no-params-text">暂无Body参数</span>
              </div>
              
              <div class="compact-params-footer">
                <ThemeButton
                  variant="primary"
                  size="small"
                  :icon="PlusOutlined"
                  @click="handleAddBodyParam"
                  class="add-param-btn"
                >
                  添加Body参数
                </ThemeButton>
              </div>
            </div>
          </a-form-item>
          </div>
          
          <!-- 操作按钮区域 -->
          <div class="form-actions">
            <a-space size="small">
              <ThemeButton 
                variant="primary" 
                size="small"
                :icon="CheckOutlined"
                :disabled="saving"
                @click="handleSave"
                class="submit-btn"
              >
                {{ isEdit ? '更新接口' : '创建接口' }}
              </ThemeButton>
              <ThemeButton 
                variant="secondary"
                size="small"
                :icon="CloseOutlined"
                @click="handleBack"
                class="cancel-btn"
              >
                取消
              </ThemeButton>
            </a-space>
          </div>
        </a-form>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined, ApiOutlined, IdcardOutlined, LinkOutlined, SettingOutlined, CheckOutlined, CloseOutlined, DeleteOutlined, EnvironmentOutlined, ClockCircleOutlined, NodeIndexOutlined } from '@ant-design/icons-vue'
import { interfaceApi, HTTP_METHODS, POST_TYPES, TAGS, type ApiInterface, type ApiParam } from '@/api/interface'
import ThemeButton from '@/components/ThemeButton.vue'
import ParamForm from './ParamForm.vue'
import { JsonPathValidator } from '@/utils/jsonpath-validator'

const route = useRoute()
const router = useRouter()

// 响应式数据
const formRef = ref()
const saving = ref(false)
const isEdit = ref(false)
const interfaceData = ref<ApiInterface | null>(null)

// 表单数据
const form = reactive({
  name: '',
  method: '',
  url: '',
  description: '',
  postType: '',
  environment: '',
  timeout: 60,
  valuePath: '',
  urlParams: [] as ApiParam[],
  headerParams: [] as ApiParam[],
  bodyParams: [] as ApiParam[]
})

// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入接口名称', trigger: 'blur' }],
  method: [{ required: true, message: '请选择请求方法', trigger: 'change' }],
  url: [{ required: true, message: '请输入请求URL', trigger: 'blur' }],
  valuePath: [
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (!value || value.trim() === '') {
          callback()
          return
        }
        
        const result = JsonPathValidator.validate(value)
        if (!result.isValid) {
          callback(new Error(result.errorMessage))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 获取接口ID
const interfaceId = route.params.id as string

// 初始化数据
onMounted(async () => {
  if (interfaceId && interfaceId !== 'create') {
    isEdit.value = true
    await loadInterfaceData()
  } else {
    isEdit.value = false
    initializeForm()
  }
})

// 初始化表单
const initializeForm = () => {
  Object.assign(form, {
    name: '',
    method: '',
    url: '',
    description: '',
    postType: '',
    environment: '',
    timeout: 60,
    urlParams: [],
    headerParams: [],
    bodyParams: []
  })
}

// 加载接口数据
const loadInterfaceData = async () => {
  try {
    const response = await interfaceApi.getById(Number(interfaceId))
    interfaceData.value = response.data
    
    // 填充表单数据
    Object.assign(form, {
      ...response.data,
      timeout: response.data.timeout || 60,
      valuePath: response.data.valuePath || '',
      urlParams: response.data.urlParams ? [...response.data.urlParams] : [],
      headerParams: response.data.headerParams ? [...response.data.headerParams] : [],
      bodyParams: response.data.bodyParams ? [...response.data.bodyParams] : []
    })
  } catch (error) {
    console.error('加载接口数据失败:', error)
    message.error('加载接口数据失败')
    router.back()
  }
}

// 返回上一页
const handleBack = () => {
  router.back()
}

// 显示JSONPath示例
const showJsonPathExamples = () => {
  const examples = JsonPathValidator.getExamples()
  const exampleText = examples.join('\n')
  
  Modal.info({
    title: 'JSONPath表达式示例',
    content: h('div', [
      h('p', '以下是一些常用的JSONPath表达式示例：'),
      h('pre', {
        style: {
          background: '#f5f5f5',
          padding: '12px',
          borderRadius: '4px',
          fontSize: '12px',
          lineHeight: '1.5',
          overflow: 'auto',
          maxHeight: '300px'
        }
      }, exampleText),
      h('p', {
        style: { marginTop: '12px', fontSize: '12px', color: '#666' }
      }, '点击示例可以复制到输入框')
    ]),
    width: 500,
    onOk() {
      // 用户点击确定后，可以选择一个示例填入输入框
      const selectedExample = examples[0] // 默认选择第一个示例
      form.valuePath = selectedExample
    }
  })
}

// 验证选项value
const validateOptions = () => {
  const allParams = [...form.urlParams, ...form.headerParams, ...form.bodyParams]
  
  for (const param of allParams) {
    if ((param.inputType === 'SELECT' || param.inputType === 'MULTI_SELECT') && param.options) {
      for (let i = 0; i < param.options.length; i++) {
        const option = param.options[i]
        if (!option.value || option.value.trim() === '') {
          message.error(`参数"${param.name}"的第${i + 1}个选项值不能为空`)
          return false
        }
      }
    }
  }
  return true
}

// 保存接口
const handleSave = async () => {
  try {
    saving.value = true
    await formRef.value?.validate()
    
    // 验证选项value
    if (!validateOptions()) {
      return
    }
    
    // 检查参数名重复
    if (!validateParamNames()) {
      return
    }
    
    // 准备提交数据，将空字符串转换为undefined
    const submitData = {
      ...form,
      environment: form.environment && form.environment.trim() !== '' ? form.environment : undefined,
      postType: form.postType && form.postType.trim() !== '' ? form.postType : undefined,
      description: form.description && form.description.trim() !== '' ? form.description : undefined,
      valuePath: form.valuePath && form.valuePath.trim() !== '' ? form.valuePath : undefined
    }
    
    // 调试日志
    console.log('提交数据:', submitData)
    console.log('环境字段值:', submitData.environment)
    
    if (isEdit.value && interfaceData.value?.id) {
      await interfaceApi.update(interfaceData.value.id, submitData)
      message.success('接口更新成功')
    } else {
      await interfaceApi.create(submitData)
      message.success('接口创建成功')
    }
    
    router.back()
  } catch (error) {
    console.error('保存接口失败:', error)
    message.error('保存接口失败')
  } finally {
    saving.value = false
  }
}

// 请求方法变化处理
const handleMethodChange = () => {
  // 清空POST类型
  form.postType = ''
}

// 添加URL参数
const handleAddUrlParam = () => {
  form.urlParams.push({
    name: '',
    chineseName: '',
    description: '',
    dataType: 'STRING',
    inputType: 'TEXT',
    paramType: 'URL_PARAM',
    required: false,
    defaultValue: '',
    options: []
  })
}

// 删除URL参数
const handleRemoveUrlParam = (index: number) => {
  form.urlParams.splice(index, 1)
}

// 添加Header参数
const handleAddHeaderParam = () => {
  form.headerParams.push({
    name: '',
    chineseName: '',
    description: '',
    dataType: 'STRING',
    inputType: 'TEXT',
    paramType: 'HEADER_PARAM',
    required: false,
    defaultValue: '',
    options: []
  })
}

// 删除Header参数
const handleRemoveHeaderParam = (index: number) => {
  form.headerParams.splice(index, 1)
}

// 添加Body参数
const handleAddBodyParam = () => {
  form.bodyParams.push({
    name: '',
    chineseName: '',
    description: '',
    dataType: 'STRING',
    inputType: 'TEXT',
    paramType: 'BODY_PARAM',
    required: false,
    defaultValue: '',
    options: []
  })
}

// 删除Body参数
const handleRemoveBodyParam = (index: number) => {
  form.bodyParams.splice(index, 1)
}

// 参数相关事件处理
const handleInputTypeChange = (_paramType: string, _index: number) => {
  // 输入类型变化时，数据类型会自动由ParamForm组件处理
  // 这里只需要处理其他逻辑
}

const handleParamNameChange = (_paramType: string, _index: number, _name: string) => {
  // 检查参数名是否重复
  checkDuplicateParamNames()
}

const handleDataTypeChange = (paramType: string, index: number, dataType: string) => {
  // 根据参数类型找到对应的参数数组
  let paramArray: ApiParam[] = []
  if (paramType === 'urlParams') {
    paramArray = form.urlParams
  } else if (paramType === 'headerParams') {
    paramArray = form.headerParams
  } else if (paramType === 'bodyParams') {
    paramArray = form.bodyParams
  }
  
  // 更新数据类型
  if (paramArray[index]) {
    paramArray[index].dataType = dataType as any
  }
}

const handleDefaultValueChange = (paramType: string, index: number, value: string | any[]) => {
  // 根据参数类型找到对应的参数数组
  let paramArray: ApiParam[] = []
  if (paramType === 'urlParams') {
    paramArray = form.urlParams
  } else if (paramType === 'headerParams') {
    paramArray = form.headerParams
  } else if (paramType === 'bodyParams') {
    paramArray = form.bodyParams
  }
  
  // 更新默认值
  if (paramArray[index]) {
    paramArray[index].defaultValue = value
  }
}

const handleAddOption = (paramType: string, index: number) => {
  // 根据参数类型找到对应的参数数组
  let paramArray: ApiParam[] = []
  if (paramType === 'urlParams') {
    paramArray = form.urlParams
  } else if (paramType === 'headerParams') {
    paramArray = form.headerParams
  } else if (paramType === 'bodyParams') {
    paramArray = form.bodyParams
  }
  
  // 添加选项
  if (paramArray[index]) {
    if (!paramArray[index].options) {
      paramArray[index].options = []
    }
    paramArray[index].options!.push({ value: '', label: '' })
  }
}

const handleRemoveOption = (paramType: string, index: number, optionIndex: number) => {
  // 根据参数类型找到对应的参数数组
  let paramArray: ApiParam[] = []
  if (paramType === 'urlParams') {
    paramArray = form.urlParams
  } else if (paramType === 'headerParams') {
    paramArray = form.headerParams
  } else if (paramType === 'bodyParams') {
    paramArray = form.bodyParams
  }
  
  // 删除选项
  if (paramArray[index] && paramArray[index].options) {
    paramArray[index].options!.splice(optionIndex, 1)
  }
}

// 检查参数名重复
const checkDuplicateParamNames = () => {
  const duplicates: string[] = []
  
  // 检查URL参数内部重复
  const urlDuplicates = checkDuplicatesInArray(form.urlParams, 'URL参数')
  duplicates.push(...urlDuplicates)
  
  // 检查Header参数内部重复
  const headerDuplicates = checkDuplicatesInArray(form.headerParams, 'Header参数')
  duplicates.push(...headerDuplicates)
  
  // 检查Body参数内部重复
  const bodyDuplicates = checkDuplicatesInArray(form.bodyParams, 'Body参数')
  duplicates.push(...bodyDuplicates)
  
  // 如果有重复，显示警告
  if (duplicates.length > 0) {
    message.warning(duplicates.join('；'))
  }
}

// 检查单个参数数组内的重复
const checkDuplicatesInArray = (params: ApiParam[], paramTypeName: string): string[] => {
  const nameCount = new Map<string, number>()
  const duplicates = new Set<string>()
  
  // 统计每个参数名的出现次数
  params.forEach(param => {
    if (param.name && param.name.trim()) {
      const name = param.name.trim()
      const count = nameCount.get(name) || 0
      nameCount.set(name, count + 1)
      if (count > 0) {
        duplicates.add(name)
      }
    }
  })
  
  // 返回重复的参数名信息
  if (duplicates.size > 0) {
    const duplicateNames = Array.from(duplicates).join('、')
    return [`${paramTypeName}中参数名 "${duplicateNames}" 重复`]
  }
  
  return []
}

// 验证参数名是否重复（用于保存时验证）
const validateParamNames = (): boolean => {
  const duplicates: string[] = []
  
  // 检查URL参数内部重复
  const urlDuplicates = checkDuplicatesInArray(form.urlParams, 'URL参数')
  duplicates.push(...urlDuplicates)
  
  // 检查Header参数内部重复
  const headerDuplicates = checkDuplicatesInArray(form.headerParams, 'Header参数')
  duplicates.push(...headerDuplicates)
  
  // 检查Body参数内部重复
  const bodyDuplicates = checkDuplicatesInArray(form.bodyParams, 'Body参数')
  duplicates.push(...bodyDuplicates)
  
  // 如果有重复，显示错误并返回false
  if (duplicates.length > 0) {
    message.error(duplicates.join('；') + '，请修改参数名后再保存')
    return false
  }
  
  return true
}
</script>

<style scoped>
.interface-edit-page {
  min-height: 100%;
  background: transparent;
  padding: 0;
}

.form-header {
  margin-bottom: 14px;
  padding: 0;
  margin-top: 0;
}

.header-content {
  display: flex;
  align-items: center;
  background: var(--im-bg-surface);
  border-radius: var(--im-radius-lg);
  padding: 16px 20px;
  box-shadow: var(--im-shadow-sm);
  border: 1px solid var(--im-border);
}

:global(:root[data-theme='google']) .header-content {
  background: var(--im-bg-subtle);
  border-color: transparent;
  box-shadow: none;
}

.header-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--im-radius-sm);
  background: var(--im-ink-solid);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14px;
  color: #ffffff;
  font-size: 17px;
  flex-shrink: 0;
}

:global(:root[data-theme='google']) .header-icon {
  background: var(--im-accent-soft);
  color: var(--im-accent);
  border-radius: var(--im-radius-md);
}

.header-text {
  flex: 1;
}

.header-title {
  font-family: var(--im-font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--im-text-primary);
  margin-bottom: 3px;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.header-subtitle {
  font-size: 12px;
  color: var(--im-text-secondary);
  line-height: 1.3;
}

.form-content {
  padding: 0;
}

.form-card {
  border-radius: var(--im-radius-lg);
  box-shadow: var(--im-shadow-sm);
  border: 1px solid var(--im-border);
  background: var(--im-bg-surface);
}

.interface-form-content {
  padding: 8px 0;
}

/* 表单标签与控件对齐 */
.description-item :deep(.ant-form-item-label) {
  text-align: left;
  padding-left: 0;
  line-height: 32px;
  padding-top: 0;
}

.interface-form-content :deep(.ant-form-item) {
  margin-bottom: 18px;
}

.interface-form-content :deep(.ant-form-item-label) {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 32px;
  padding-left: 0;
  padding-right: 10px;
  margin-left: 0;
  text-align: right;
}

.interface-form-content :deep(.ant-form-item-label > label) {
  height: 32px;
  line-height: 32px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--im-text-secondary);
  white-space: nowrap;
}

.interface-form-content :deep(.ant-form-item-control) {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.interface-form-content :deep(.ant-form-item-control-input),
.interface-form-content :deep(.ant-form-item-control-input-content) {
  width: 100%;
}

.interface-form-content :deep(.ant-col-2) {
  flex: 0 0 100px;
  max-width: 100px;
}

.interface-form-content :deep(.ant-col-22) {
  flex: 1 1 0;
  max-width: none;
}

/* 输入框与技术字段等宽字体 */
.form-input {
  height: 34px;
  line-height: 34px;
  border-radius: var(--im-radius-sm);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
  font-size: 13px;
  width: 100%;
  min-width: 200px;
}

.url-input :deep(input),
.post-type-select :deep(.ant-select-selection-item),
.post-type-select :deep(.ant-select-selection-placeholder),
.value-path-input :deep(.ant-input) {
  font-family: var(--im-font-mono) !important;
  font-size: 12.5px;
}

.form-textarea {
  height: auto;
  min-height: 34px;
  line-height: 1.55;
  padding: 7px 11px;
  border-radius: var(--im-radius-sm);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
  resize: vertical;
  font-size: 13px;
  width: 100%;
}

.input-icon {
  color: var(--im-text-muted);
  font-size: 12px;
}

/* 请求方法选择框图标 */
.method-select :deep(.ant-select-selector) {
  position: relative;
  padding-left: 32px !important;
}

.method-select :deep(.ant-select-selector::before) {
  content: '';
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 1024'%3E%3Cpath fill='%238c8c85' d='M848 359.3H627.7L825.8 109c4.1-5.3.4-13-6.3-13H436c-2.8 0-5.5 1.5-6.9 4L170 547.8c-3.1 5.3.7 12 6.9 12h174.4l-89.4 357.6c-1.9 7.8 7.5 13.3 13.3 7.7L853.5 373c5.2-4.9 1.7-13.7-5.5-13.7z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  pointer-events: none;
  z-index: 1;
}

/* POST类型选择框图标 */
.post-type-select :deep(.ant-select-selector) {
  position: relative;
  padding-left: 32px !important;
}

.post-type-select :deep(.ant-select-selector::before) {
  content: '';
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 1024'%3E%3Cpath fill='%238c8c85' d='M832 64H192c-17.7 0-32 14.3-32 32v832c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32V96c0-17.7-14.3-32-32-32zm-600 72h560v208H232V136zm560 480H232V408h560v208zm0 272H232V680h560v208z'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
  pointer-events: none;
  z-index: 1;
}

/* ===== 表单分区标题 ===== */
.form-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--im-border);
}

.section-icon {
  width: 22px;
  height: 22px;
  border-radius: var(--im-radius-xs);
  background: var(--im-accent-soft);
  color: var(--im-accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.section-title {
  font-family: var(--im-font-display);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--im-text-primary);
  letter-spacing: -0.01em;
}

/* ===== 参数配置容器（双主题重构） ===== */
.compact-params-container {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  background: var(--im-bg-surface);
  overflow: hidden;
}

.compact-params-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 14px;
  background: var(--im-bg-subtle);
  border-bottom: 1px solid var(--im-border);
}

.params-count {
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: var(--im-text-secondary);
  font-weight: 600;
  letter-spacing: 0.02em;
}

.compact-params-list {
  display: flex;
  flex-direction: column;
}

.compact-param-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-surface);
  transition: background-color 0.15s ease;
}

.compact-param-item:last-child {
  border-bottom: none;
}

.compact-param-item:hover {
  background: var(--im-bg-hover);
}

.compact-param-content {
  flex: 1;
  min-width: 0;
}

/* 克制现代的幽灵删除图标按钮（告别红渐变块） */
.compact-delete-btn {
  flex-shrink: 0;
  width: 30px !important;
  height: 30px !important;
  padding: 0 !important;
  min-width: 30px !important;
  border-radius: var(--im-radius-sm) !important;
  background: var(--im-bg-surface) !important;
  border: 1px solid var(--im-border) !important;
  color: var(--im-text-muted) !important;
  font-size: 13px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-shadow: none !important;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;
}

.compact-delete-btn:hover {
  background: var(--im-danger-soft) !important;
  border-color: var(--im-danger) !important;
  color: var(--im-danger) !important;
  transform: none !important;
  box-shadow: none !important;
}

.compact-delete-btn :deep(.theme-button__icon),
.compact-delete-btn :deep(.theme-button__icon *) {
  color: currentColor !important;
  font-size: 13px !important;
}

.compact-no-params {
  padding: 16px 12px;
  text-align: center;
  background: var(--im-bg-surface);
}

.no-params-text {
  font-size: 12px;
  color: var(--im-text-muted);
}

.compact-params-footer {
  padding: 10px 14px;
  background: var(--im-bg-subtle);
  border-top: 1px solid var(--im-border);
  text-align: left;
}

.compact-params-footer .add-param-btn {
  font-size: 12px !important;
  padding: 0 14px !important;
  height: 30px !important;
  min-width: 116px !important;
  border-radius: var(--im-radius-pill) !important;
  font-weight: 600 !important;
}

/* ===== 操作按钮区 ===== */
.form-actions {
  padding: 16px 0 4px 0;
  margin-top: 18px;
  border-top: 1px solid var(--im-border);
  text-align: center;
}

.submit-btn,
.cancel-btn {
  border-radius: var(--im-radius-pill);
  transition: all 0.15s ease;
  font-size: 13px;
}

.submit-btn {
  min-width: 112px;
}

.cancel-btn {
  min-width: 84px;
}

/* 表单帮助文本 */
.form-help-text {
  font-size: 11.5px;
  color: var(--im-text-muted);
  margin-top: 4px;
  line-height: 1.4;
}

/* ===== 基本信息双列布局 ===== */
.basic-info-section {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 20px;
  align-items: start;
}

.basic-info-section .section-header {
  grid-column: 1 / -1;
}

.basic-info-section .basic-info-item {
  min-width: 0;
  margin-bottom: 14px;
}

.basic-info-section .basic-info-item--wide {
  grid-column: 1 / -1;
}

.basic-info-section :deep(.ant-form-item-label) {
  flex: 0 0 100px;
  max-width: 100px;
  height: 34px;
  padding: 0 10px 0 0;
  text-align: right;
  overflow: visible;
}

.basic-info-section .basic-info-item :deep(.ant-col-2) {
  flex: 0 0 100px;
  max-width: 100px;
}

.basic-info-section .basic-info-item :deep(.ant-col-22) {
  flex: 1 1 0;
  max-width: none;
  margin-left: 0;
}

.basic-info-section :deep(.ant-form-item-label > label) {
  height: 34px;
  color: var(--im-text-secondary);
  font-size: 12.5px;
  font-weight: 600;
}

.basic-info-section :deep(.ant-form-item-control) {
  flex: 1 1 0;
  min-width: 0;
}

.basic-info-section :deep(.ant-form-item-control-input) {
  min-height: 34px;
}

.basic-info-section :deep(.ant-input),
.basic-info-section :deep(.ant-input-affix-wrapper),
.basic-info-section :deep(.ant-select-selector),
.basic-info-section :deep(.ant-input-number) {
  border-color: var(--im-border);
  border-radius: var(--im-radius-sm);
  background: var(--im-bg-surface);
}

.basic-info-section :deep(.ant-input-affix-wrapper > input.ant-input),
.basic-info-section :deep(.ant-input-affix-wrapper > input.ant-input:hover),
.basic-info-section :deep(.ant-input-affix-wrapper > input.ant-input:focus) {
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  padding: 0 !important;
}

.basic-info-section :deep(.ant-input:hover),
.basic-info-section :deep(.ant-input-affix-wrapper:hover),
.basic-info-section :deep(.ant-select:hover .ant-select-selector),
.basic-info-section :deep(.ant-input-number:hover) {
  border-color: var(--im-border-strong);
}

.basic-info-section :deep(.ant-input:focus),
.basic-info-section :deep(.ant-input-affix-wrapper-focused),
.basic-info-section :deep(.ant-select-focused .ant-select-selector),
.basic-info-section :deep(.ant-input-number-focused) {
  border-color: var(--im-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--im-accent) 14%, transparent);
}

.basic-info-section .form-textarea {
  min-height: 92px;
  border-color: var(--im-border);
  border-radius: var(--im-radius-sm);
  background: var(--im-bg-surface);
}

.basic-info-section .form-help-text {
  margin-top: 4px;
  color: var(--im-text-muted);
  font-size: 11.5px;
}

/* 响应式设计 */
@media (max-width: 900px) {
  .basic-info-section {
    grid-template-columns: 1fr;
  }

  .basic-info-section .basic-info-item--wide,
  .basic-info-section .section-header {
    grid-column: auto;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 14px 16px;
  }

  .header-icon {
    width: 32px;
    height: 32px;
    font-size: 15px;
  }

  .header-title {
    font-size: 15px;
  }
}
</style>
