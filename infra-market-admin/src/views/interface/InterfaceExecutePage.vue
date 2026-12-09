<template>
  <div class="interface-execute-page">
    <div class="form-header">
      <div class="header-content">
        <div class="header-icon">
          <PlayCircleOutlined />
        </div>
        <div class="header-text">
          <div class="header-title-row">
            <div class="header-title">接口执行</div>
            <span
              v-if="interfaceData?.environment"
              class="env-badge env-badge--header"
              :class="isProductionEnv ? 'is-prod' : 'is-test'"
            >
              <span class="env-badge-dot"></span>
              <span>{{ getTagLabel(interfaceData.environment) }}</span>
            </span>
          </div>
          <div class="header-subtitle">{{ interfaceData?.name || '接口测试' }}</div>
        </div>
        <div class="header-actions">
          <a-tooltip title="编辑接口">
            <ThemeButton
              variant="secondary"
              size="small"
              :icon="EditOutlined"
              aria-label="编辑接口"
              @click="handleEdit"
              class="edit-btn"
            />
          </a-tooltip>
        </div>
      </div>
    </div>

    <div class="form-content">
      <a-card class="form-card" :bordered="false">
        <!-- 基本信息区域 -->
        <div class="form-section">
          <div class="section-header">
            <div class="section-icon">
              <ProfileOutlined />
            </div>
            <div class="section-title">接口基本信息</div>
          </div>
          
          <div v-if="loading" class="loading-container">
            <a-spin size="large" />
          </div>
          <div v-else-if="interfaceData" class="interface-info">
            <dl class="interface-info-grid">
              <div class="interface-info-item">
                <dt>接口名称</dt>
                <dd class="info-value">{{ interfaceData.name }}</dd>
              </div>
              <div class="interface-info-item">
                <dt>请求方法</dt>
                <dd><a-tag :color="getMethodColor(interfaceData.method)" class="method-tag">{{ interfaceData.method }}</a-tag></dd>
              </div>
              <div class="interface-info-item interface-info-item--wide">
                <dt>请求 URL</dt>
                <dd><code class="url-text">{{ interfaceData.url }}</code></dd>
              </div>
              <div class="interface-info-item interface-info-item--wide">
                <dt>接口描述</dt>
                <dd class="description-text">{{ interfaceData.description || '暂无描述' }}</dd>
              </div>
              <div class="interface-info-item">
                <dt>POST 类型</dt>
                <dd>
                  <a-tag v-if="interfaceData.postType" color="blue" class="post-type-tag">{{ getPostTypeLabel(interfaceData.postType) }}</a-tag>
                  <span v-else class="text-muted">-</span>
                </dd>
              </div>
              <div
                class="interface-info-item interface-info-item--env"
                :class="interfaceData.environment ? (isProductionEnv ? 'is-prod' : 'is-test') : ''"
              >
                <dt>接口环境</dt>
                <dd>
                  <span
                    v-if="interfaceData.environment"
                    class="env-badge"
                    :class="isProductionEnv ? 'is-prod' : 'is-test'"
                  >
                    <span class="env-badge-dot"></span>
                    <span>{{ getTagLabel(interfaceData.environment) }}</span>
                  </span>
                  <span v-else class="text-muted">-</span>
                </dd>
              </div>
              <div class="interface-info-item">
                <dt>状态</dt>
                <dd><a-tag :color="interfaceData.status === 1 ? 'green' : 'red'" class="status-tag">{{ interfaceData.status === 1 ? '启用' : '禁用' }}</a-tag></dd>
              </div>
              <div class="interface-info-item">
                <dt>超时时间</dt>
                <dd class="timeout-text">{{ interfaceData.timeout ? formatTimeout(interfaceData.timeout) : '-' }}</dd>
              </div>
              <div class="interface-info-item">
                <dt>取值路径</dt>
                <dd><code v-if="interfaceData.valuePath" class="value-path-text">{{ interfaceData.valuePath }}</code><span v-else class="text-muted">-</span></dd>
              </div>
              <div class="interface-info-item">
                <dt>创建时间</dt>
                <dd class="time-text">{{ formatDateTime(interfaceData.createTime) }}</dd>
              </div>
              <div class="interface-info-item interface-info-item--wide">
                <dt>更新时间</dt>
                <dd class="time-text">{{ formatDateTime(interfaceData.updateTime) }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- 主要内容区域 -->
        <a-tabs v-model:activeKey="mainActiveTab" class="main-tabs">
          <!-- 接口执行标签页 -->
          <a-tab-pane key="execute">
            <template #tab>
              <span class="tab-content">
                <RocketOutlined class="tab-icon" />
                <span>接口执行</span>
              </span>
            </template>
            <a-row :gutter="16" class="content-row">
              <!-- 左侧：参数配置 -->
              <a-col :span="14">
                <div class="form-section workspace-section workspace-section--parameters">
                  <div class="section-header">
                    <div class="section-icon">
                      <SlidersOutlined />
                    </div>
                    <div class="section-title">参数配置</div>
                  </div>
                  <div v-if="loading" class="loading-container">
                    <a-spin size="large" />
                  </div>
                  <div v-else>
                    <a-form ref="formRef" :model="executeForm" layout="vertical">
                      <!-- URL参数 -->
                      <div v-if="urlParams.length > 0" class="param-group">
                        <h4>URL参数</h4>
                        <a-row v-for="param in urlParams" :key="param.name" class="param-row" :gutter="[6, 0]">
                          <a-col :span="6">
                            <label class="param-label">
                              {{ getParamDisplayName(param) }}
                              <span v-if="param.required" class="required">*</span>
                              <a-tooltip v-if="param.description" :title="param.description" placement="top">
                                <QuestionCircleOutlined class="help-icon" />
                              </a-tooltip>
                            </label>
                          </a-col>
                          <a-col :span="18">
                            <a-form-item
                              :name="['params', param.name]"
                              :rules="param.required ? [{ required: true, message: `请输入${getParamDisplayName(param)}` }] : []"
                            >
                              <!-- 代码编辑器弹窗按钮 -->
                              <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-editor-input">
                                <a-input
                                  :value="getCodePreview(executeForm.params[param.name])"
                                  :placeholder="`请输入${getParamDisplayName(param)}`"
                                  :disabled="!param.changeable"
                                  readonly
                                  class="code-preview-input"
                                  @click="!param.changeable || openCodeEditor(param, 'params')"
                                >
                                  <template #suffix>
                                    <ThemeButton
                                      v-if="param.changeable"
                                      variant="secondary"
                                      size="small"
                                      @click.stop="openCodeEditor(param, 'params')"
                                    >
                                      <template #icon>
                                        <ProfileOutlined />
                                      </template>
                                      编辑
                                    </ThemeButton>
                                  </template>
                                </a-input>
                              </div>
                              <!-- 其他输入组件 -->
                              <component
                                v-else
                                :is="getInputComponent(param)"
                                v-bind="getInputBindings(param, 'params')"
                                :placeholder="`请输入${getParamDisplayName(param)}`"
                                :options="getSelectOptions(param)"
                                :disabled="!param.changeable"
                                :required="param.required"
                              />
                            </a-form-item>
                          </a-col>
                        </a-row>
                      </div>

                      <!-- Header参数 -->
                      <div v-if="headerParams.length > 0" class="param-group">
                        <h4>Header参数</h4>
                        <a-row v-for="param in headerParams" :key="param.name" class="param-row" :gutter="[6, 0]">
                          <a-col :span="6">
                            <label class="param-label">
                              {{ getParamDisplayName(param) }}
                              <span v-if="param.required" class="required">*</span>
                              <a-tooltip v-if="param.description" :title="param.description" placement="top">
                                <QuestionCircleOutlined class="help-icon" />
                              </a-tooltip>
                            </label>
                          </a-col>
                          <a-col :span="18">
                            <a-form-item
                              :name="['headers', param.name]"
                              :rules="param.required ? [{ required: true, message: `请输入${getParamDisplayName(param)}` }] : []"
                            >
                              <!-- 代码编辑器弹窗按钮 -->
                              <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-editor-input">
                                <a-input
                                  :value="getCodePreview(executeForm.headers[param.name])"
                                  :placeholder="`请输入${getParamDisplayName(param)}`"
                                  :disabled="!param.changeable"
                                  readonly
                                  class="code-preview-input"
                                  @click="!param.changeable || openCodeEditor(param, 'headers')"
                                >
                                  <template #suffix>
                                    <ThemeButton
                                      v-if="param.changeable"
                                      variant="secondary"
                                      size="small"
                                      @click.stop="openCodeEditor(param, 'headers')"
                                    >
                                      <template #icon>
                                        <ProfileOutlined />
                                      </template>
                                      编辑
                                    </ThemeButton>
                                  </template>
                                </a-input>
                              </div>
                              <!-- 其他输入组件 -->
                              <component
                                v-else
                                :is="getInputComponent(param)"
                                v-bind="getInputBindings(param, 'headers')"
                                :placeholder="`请输入${getParamDisplayName(param)}`"
                                :options="getSelectOptions(param)"
                                :disabled="!param.changeable"
                                :required="param.required"
                              />
                            </a-form-item>
                          </a-col>
                        </a-row>
                      </div>

                      <!-- Body参数 -->
                      <div v-if="bodyParams.length > 0 && interfaceData?.method !== 'GET'" class="param-group">
                        <h4>Body参数</h4>
                        <a-row v-for="param in bodyParams" :key="param.name" class="param-row" :gutter="[6, 0]">
                          <a-col :span="6">
                            <label class="param-label">
                              {{ getParamDisplayName(param) }}
                              <span v-if="param.required" class="required">*</span>
                              <a-tooltip v-if="param.description" :title="param.description" placement="top">
                                <QuestionCircleOutlined class="help-icon" />
                              </a-tooltip>
                            </label>
                          </a-col>
                          <a-col :span="18">
                            <a-form-item
                              :name="['bodyParams', param.name]"
                              :rules="param.required ? [{ required: true, message: `请输入${getParamDisplayName(param)}` }] : []"
                            >
                              <!-- 代码编辑器弹窗按钮 -->
                              <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-editor-input">
                                <a-input
                                  :value="getCodePreview(executeForm.bodyParams[param.name])"
                                  :placeholder="`请输入${getParamDisplayName(param)}`"
                                  :disabled="!param.changeable"
                                  readonly
                                  class="code-preview-input"
                                  @click="!param.changeable || openCodeEditor(param, 'bodyParams')"
                                >
                                  <template #suffix>
                                    <ThemeButton
                                      v-if="param.changeable"
                                      variant="secondary"
                                      size="small"
                                      @click.stop="openCodeEditor(param, 'bodyParams')"
                                    >
                                      <template #icon>
                                        <ProfileOutlined />
                                      </template>
                                      编辑
                                    </ThemeButton>
                                  </template>
                                </a-input>
                              </div>
                              <!-- 其他输入组件 -->
                              <component
                                v-else
                                :is="getInputComponent(param)"
                                v-bind="getInputBindings(param, 'bodyParams')"
                                :placeholder="`请输入${getParamDisplayName(param)}`"
                                :options="getSelectOptions(param)"
                                :disabled="!param.changeable"
                                :required="param.required"
                              />
                            </a-form-item>
                          </a-col>
                        </a-row>
                      </div>

                      <!-- 备注输入框 -->
                      <div class="param-group">
                        <h4>备注</h4>
                        <a-form-item name="remark">
                          <div class="remark-control">
                            <a-textarea
                              v-model:value="executeForm.remark"
                              class="remark-textarea"
                              :placeholder="'请输入备注信息（选填）'"
                              :rows="3"
                              :maxlength="500"
                              show-count
                              allow-clear
                            />
                          </div>
                        </a-form-item>
                      </div>

                      <div v-if="urlParams.length === 0 && headerParams.length === 0 && bodyParams.length === 0" class="no-params">
                        <a-empty description="该接口无需配置参数" />
                      </div>

                    </a-form>
                  </div>
                </div>
              </a-col>

              <!-- 右侧：执行结果 -->
              <a-col :span="10">
                <div class="form-section workspace-section workspace-section--result">
                  <div class="section-header">
                    <div class="section-icon">
                      <BarChartOutlined />
                    </div>
                    <div class="section-title">执行结果</div>
                  </div>
                  <div v-if="executing" class="executing-container">
                    <a-spin size="large" />
                    <div class="executing-text">正在执行接口...</div>
                    <div v-if="timeoutCountdown > 0" class="timeout-countdown">
                      <a-alert 
                        :message="`预计剩余时间: ${timeoutCountdown}秒`"
                        :type="getCountdownAlertType()" 
                        show-icon
                        :closable="false"
                        class="countdown-alert"
                      />
                    </div>
                  </div>
                  <div v-else-if="!executeResult" class="no-result">
                    <div class="result-empty-state">
                      <div class="result-empty-icon"><BarChartOutlined /></div>
                      <div class="result-empty-title">等待执行</div>
                      <div class="result-empty-description">执行后将在此展示响应结果</div>
                      <ThemeButton
                        variant="primary"
                        size="small"
                        :icon="PlayCircleOutlined"
                        :disabled="interfaceData?.status !== 1"
                        @click="handleExecute"
                        class="result-empty-action"
                      >
                        执行接口
                      </ThemeButton>
                    </div>
                  </div>
                  <div v-else>
                    <a-tabs v-model:activeKey="activeTab">
                      <a-tab-pane key="response" tab="响应内容">
                        <div class="response-container">
                          <div class="response-header">
                            <a-tag :color="executeResult.success ? 'green' : 'red'">
                              {{ executeResult.status }}
                            </a-tag>
                            <span class="response-time">
                              响应时间: {{ executeResult.responseTime }}ms
                            </span>
                          </div>
                          <!-- 提取值显示 -->
                          <div v-if="executeResult.extractedValue" class="extracted-value-section">
                            <div class="extracted-value-header">
                              <h4>提取的值</h4>
                              <div class="action-buttons">
                                <ThemeButton
                                  variant="secondary"
                                  size="small"
                                  @click="extractedValueReadonly = !extractedValueReadonly"
                                  class="readonly-toggle-btn"
                                  :class="{ 'readonly-active': extractedValueReadonly }"
                                >
                                  <template #icon>
                                      <LockOutlined v-if="extractedValueReadonly" />
                                      <EditOutlined v-else />
                                  </template>
                                  {{ extractedValueReadonly ? '只读' : '编辑' }}
                                </ThemeButton>
                                <div class="copy-buttons">
                                  <ThemeButton
                                    variant="secondary"
                                    size="small"
                                    @click="copyToClipboard(extractedValueContent, '提取的值')"
                                    class="copy-btn"
                                  >
                                    <template #icon>
                                      <CopyOutlined />
                                    </template>
                                    拷贝
                                  </ThemeButton>
                                  <ThemeButton
                                    variant="secondary"
                                    size="small"
                                    @click="copyToClipboard(compressJson(extractedValueContent), '压缩的提取值')"
                                    class="copy-btn"
                                  >
                                    <template #icon>
                                      <FileZipOutlined />
                                    </template>
                                    拷贝压缩
                                  </ThemeButton>
                                </div>
                              </div>
                            </div>
                            <div class="extracted-value-content">
                              <CodeEditor
                                v-model="extractedValueContent"
                                :readonly="extractedValueReadonly"
                                :height="400"
                                :language="detectResponseLanguage(executeResult.extractedValue)"
                                :options="{
                                  minimap: { enabled: false },
                                  scrollBeyondLastLine: false,
                                  wordWrap: 'on',
                                  lineNumbers: 'on',
                                  folding: false,
                                  fontSize: 11.5,
                                  lineHeight: 18,
                                  readOnly: extractedValueReadonly
                                }"
                              />
                            </div>
                          </div>
                          <div class="response-body">
                            <div class="response-body-header" @click="executeResult.extractedValue ? toggleResponseBody() : null" :class="{ 'clickable': executeResult.extractedValue }">
                              <h4>响应体</h4>
                              <div class="response-header-right">
                                <div class="action-buttons">
                                  <ThemeButton
                                    variant="secondary"
                                    size="small"
                                    @click.stop="responseBodyReadonly = !responseBodyReadonly"
                                    class="readonly-toggle-btn"
                                    :class="{ 'readonly-active': responseBodyReadonly }"
                                  >
                                    <template #icon>
                                      <LockOutlined v-if="responseBodyReadonly" />
                                      <EditOutlined v-else />
                                    </template>
                                    {{ responseBodyReadonly ? '只读' : '编辑' }}
                                  </ThemeButton>
                                  <div class="copy-buttons">
                                    <ThemeButton
                                      variant="secondary"
                                      size="small"
                                      @click.stop="copyToClipboard(responseBodyContent, '响应体')"
                                      class="copy-btn"
                                    >
                                      <template #icon>
                                        <CopyOutlined />
                                      </template>
                                      拷贝
                                    </ThemeButton>
                                    <ThemeButton
                                      variant="secondary"
                                      size="small"
                                      @click.stop="copyToClipboard(compressJson(responseBodyContent), '压缩的响应体')"
                                      class="copy-btn"
                                    >
                                      <template #icon>
                                        <FileZipOutlined />
                                      </template>
                                      拷贝压缩
                                    </ThemeButton>
                                  </div>
                                </div>
                                <span class="response-size">{{ executeResult.body?.length || 0 }} 字符</span>
                                <a-button 
                                  v-if="executeResult.extractedValue"
                                  type="text" 
                                  size="small" 
                                  class="collapse-btn"
                                  :icon="responseBodyCollapsed ? h(DownOutlined) : h(UpOutlined)"
                                />
                              </div>
                            </div>
                            <div v-show="!executeResult.extractedValue || !responseBodyCollapsed" class="response-body-content">
                              <CodeEditor
                                v-model="responseBodyContent"
                                :readonly="responseBodyReadonly"
                                :height="getResponseEditorHeight(responseBodyContent)"
                                :language="detectResponseLanguage(executeResult.body)"
                                :options="{
                                  minimap: { enabled: true },
                                  scrollBeyondLastLine: false,
                                  wordWrap: 'on',
                                  lineNumbers: 'on',
                                  folding: true,
                                  fontSize: 11.5,
                                  lineHeight: 18,
                                  readOnly: responseBodyReadonly,
                                  renderLineHighlight: 'gutter',
                                  cursorStyle: 'line',
                                  selectOnLineNumbers: true,
                                  roundedSelection: false,
                                  scrollbar: {
                                    vertical: 'auto',
                                    horizontal: 'auto',
                                    verticalScrollbarSize: 10,
                                    horizontalScrollbarSize: 10
                                  },
                                  padding: { top: 12, bottom: 12 },
                                  contextmenu: true,
                                  mouseWheelZoom: true,
                                  smoothScrolling: true
                                }"
                              />
                            </div>
                          </div>
                        </div>
                      </a-tab-pane>
                      <a-tab-pane key="headers" tab="响应头">
                        <div class="headers-container">
                          <table class="response-headers-table">
                            <tbody>
                              <tr v-for="header in getHeaderEntries(executeResult.headers)" :key="header.name">
                                <th scope="row">{{ header.name }}</th>
                                <td>{{ header.value }}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </a-tab-pane>
                      <a-tab-pane v-if="executeResult.error" key="error" tab="错误信息">
                        <div class="error-container">
                          <pre>{{ executeResult.error }}</pre>
                        </div>
                      </a-tab-pane>
                    </a-tabs>
                  </div>
                </div>
              </a-col>
            </a-row>
          </a-tab-pane>

          <!-- 执行记录标签页 -->
          <a-tab-pane key="records">
            <template #tab>
              <span class="tab-content">
                <HistoryOutlined class="tab-icon" />
                <span>执行记录</span>
              </span>
            </template>
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon">
                  <HistoryOutlined />
                </div>
                <div class="section-title">执行记录</div>
                <div class="section-actions">
                  <a-input-search
                    v-model:value="recordRemark"
                    placeholder="按备注筛选"
                    allow-clear
                    @search="handleRecordRemarkSearch"
                  />
                  <ThemeButton 
                    variant="secondary" 
                    size="small"
                    :icon="ReloadOutlined"
                    @click="loadExecutionRecords"
                    :loading="recordsLoading"
                  >
                    刷新
                  </ThemeButton>
                </div>
              </div>
              
              <div class="execution-records-container">
                <div v-if="recordsLoading" class="loading-container">
                  <a-spin size="large" />
                </div>
                <div v-else-if="executionRecords.length === 0" class="no-records">
                  <a-empty description="暂无执行记录" />
                </div>
                <div v-else>
                  <a-table
                    :columns="recordColumns"
                    :data-source="executionRecords"
                    :pagination="recordPagination"
                    :loading="recordsLoading"
                    size="small"
                    :scroll="{ x: 800 }"
                    @change="handleRecordTableChange"
                    class="execution-records-table"
                    :locale="{
                      emptyText: '暂无数据',
                      filterConfirm: '确定',
                      filterReset: '重置',
                      filterEmptyText: '无筛选项',
                      selectAll: '全选',
                      selectInvert: '反选',
                      sortTitle: '排序',
                      expand: '展开行',
                      collapse: '收起行'
                    }"
                  >
                    <template #bodyCell="{ column, record }">
                      <template v-if="column.key === 'success'">
                        <a-tag :color="record.success ? 'green' : 'red'">
                          {{ record.success ? '成功' : '失败' }}
                        </a-tag>
                      </template>
                      <template v-else-if="column.key === 'executionTime'">
                        <span v-if="record.executionTime">{{ record.executionTime }}ms</span>
                        <span v-else class="text-muted">-</span>
                      </template>
                      <template v-else-if="column.key === 'responseStatus'">
                        <a-tag v-if="record.responseStatus" :color="getStatusColor(record.responseStatus)">
                          {{ record.responseStatus }}
                        </a-tag>
                        <span v-else class="text-muted">-</span>
                      </template>
                      <template v-else-if="column.key === 'createTime'">
                        {{ record.createTime || '-' }}
                      </template>
                      <template v-else-if="column.key === 'remark'">
                        <span v-if="record.remark" :title="record.remark">{{ record.remark }}</span>
                        <span v-else class="text-muted">-</span>
                      </template>
                      <template v-else-if="column.key === 'action'">
                        <a-space size="small">
                          <ThemeButton 
                            variant="secondary"
                            size="small"
                            @click="viewRecordDetail(record)"
                            class="detail-btn"
                          >
                            <template #icon>
                              <EyeOutlined />
                            </template>
                            查看详情
                          </ThemeButton>
                        </a-space>
                      </template>
                    </template>
                  </a-table>
                </div>
              </div>
            </div>
          </a-tab-pane>
        </a-tabs>

        <!-- 操作按钮区域 -->
        <div class="form-actions">
          <div class="execution-actions">
            <span
              v-if="interfaceData?.environment"
              class="env-badge env-badge--action"
              :class="isProductionEnv ? 'is-prod' : 'is-test'"
            >
              <span class="env-badge-dot"></span>
              <span>{{ getTagLabel(interfaceData.environment) }}</span>
            </span>
            <span v-if="interfaceData?.environment" class="execution-action-divider"></span>
            <ThemeButton 
              variant="primary" 
              size="small"
              :icon="PlayCircleOutlined"
              :loading="executing"
              :disabled="executing || interfaceData?.status !== 1"
              @click="handleExecute"
              class="submit-btn"
            >
              {{ executing ? '执行中...' : (interfaceData?.status !== 1 ? '接口已禁用' : '执行接口') }}
            </ThemeButton>
            <ThemeButton 
              variant="secondary"
              size="small"
              :icon="CloseOutlined"
              @click="handleBack"
              class="cancel-btn"
            >
              返回
            </ThemeButton>
          </div>
        </div>
      </a-card>
    </div>

    <!-- 代码编辑器弹窗 -->
    <CodeEditorModal
      v-model:open="codeEditorVisible"
      v-model:value="tempCodeValue"
      :language="getCodeLanguage()"
      :placeholder="getCodePlaceholder()"
      @confirm="handleCodeConfirm"
      @cancel="handleCodeCancel"
    />

    <!-- 执行记录详情弹窗 -->
    <a-modal
      v-model:open="recordDetailVisible"
      width="960px"
      class="record-detail-modal"
    >
      <template #title>
        <span class="record-modal-title">
          <HistoryOutlined />
          执行记录详情
        </span>
      </template>
      <template #footer>
        <div class="modal-footer-content">
          <ThemeButton
            variant="primary"
            size="medium"
            @click="handleFillParamsFromRecord"
          class="fill-params-btn"
        >
          <template #icon>
              <ProfileOutlined />
          </template>
            使用此配置填充参数
          </ThemeButton>
          <ThemeButton
            variant="secondary"
            size="medium"
            @click="recordDetailVisible = false"
            class="close-btn"
          >
            关闭
          </ThemeButton>
        </div>
      </template>
      <div v-if="selectedRecord" class="record-detail-content">
        <table class="record-summary-table">
          <tbody>
            <tr>
              <th scope="row">执行ID</th>
              <td>{{ selectedRecord.id }}</td>
              <th scope="row">执行人</th>
              <td>{{ selectedRecord.executorName || '-' }}</td>
            </tr>
            <tr>
              <th scope="row">执行状态</th>
              <td>
                <a-tag :color="selectedRecord.success ? 'green' : 'red'">
                  {{ selectedRecord.success ? '成功' : '失败' }}
                </a-tag>
              </td>
              <th scope="row">响应状态码</th>
              <td>
                <a-tag v-if="selectedRecord.responseStatus" :color="getStatusColor(selectedRecord.responseStatus)">
                  {{ selectedRecord.responseStatus }}
                </a-tag>
                <span v-else class="text-muted">-</span>
              </td>
            </tr>
            <tr>
              <th scope="row">执行耗时</th>
              <td>{{ selectedRecord.executionTime ? `${selectedRecord.executionTime}ms` : '-' }}</td>
              <th scope="row">客户端IP</th>
              <td>{{ selectedRecord.clientIp || '-' }}</td>
            </tr>
            <tr>
              <th scope="row">创建时间</th>
              <td colspan="3">{{ selectedRecord.createTime || '暂无' }}</td>
            </tr>
            <tr v-if="selectedRecord.remark">
              <th scope="row">备注</th>
              <td colspan="3">{{ selectedRecord.remark }}</td>
            </tr>
            <tr v-if="selectedRecord.errorMessage">
              <th scope="row">错误信息</th>
              <td colspan="3"><div class="error-message">{{ selectedRecord.errorMessage }}</div></td>
            </tr>
          </tbody>
        </table>

        <a-tabs v-model:activeKey="detailActiveTab" class="detail-tabs">
          <a-tab-pane key="request" tab="请求参数">
            <div class="detail-content">
              <!-- URL参数 -->
              <div v-if="urlParams.length > 0" class="param-section">
                <h4>URL参数</h4>
                <div class="record-params-container">
                  <a-row v-for="param in urlParams" :key="param.name" class="record-param-row" :gutter="[6, 0]">
                    <a-col :span="6">
                      <label class="record-param-label">
                        {{ getParamDisplayName(param) }}
                        <span v-if="param.required" class="required">*</span>
                        <a-tooltip v-if="param.description" :title="param.description" placement="top">
                          <QuestionCircleOutlined class="help-icon" />
                        </a-tooltip>
                      </label>
                    </a-col>
                    <a-col :span="18">
                      <div class="record-param-value">
                        <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-value-display">
                          <CodeEditor
                            :model-value="getRecordParamValue(selectedRecord?.requestParams, param.name)"
                            :readonly="true"
                            :height="150"
                            :language="getCodeLanguageForParam(param)"
                            :options="{
                              fontSize: 12,
                              lineHeight: 18,
                              minimap: { enabled: false },
                              readOnly: true
                            }"
                          />
                        </div>
                        <a-input
                          v-else
                          :value="getRecordParamDisplayValue(selectedRecord?.requestParams, param)"
                          readonly
                          :placeholder="`无${getParamDisplayName(param)}`"
                          class="readonly-input"
                        />
                      </div>
                    </a-col>
                  </a-row>
                </div>
              </div>
              
              <!-- Header参数 -->
              <div v-if="headerParams.length > 0" class="param-section">
                <h4>请求头</h4>
                <div class="record-params-container">
                  <a-row v-for="param in headerParams" :key="param.name" class="record-param-row" :gutter="[6, 0]">
                    <a-col :span="6">
                      <label class="record-param-label">
                        {{ getParamDisplayName(param) }}
                        <span v-if="param.required" class="required">*</span>
                        <a-tooltip v-if="param.description" :title="param.description" placement="top">
                          <QuestionCircleOutlined class="help-icon" />
                        </a-tooltip>
                      </label>
                    </a-col>
                    <a-col :span="18">
                      <div class="record-param-value">
                        <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-value-display">
                          <CodeEditor
                            :model-value="getRecordParamValue(selectedRecord?.requestHeaders, param.name)"
                            :readonly="true"
                            :height="150"
                            :language="getCodeLanguageForParam(param)"
                            :options="{
                              fontSize: 12,
                              lineHeight: 18,
                              minimap: { enabled: false },
                              readOnly: true
                            }"
                          />
                        </div>
                        <a-input
                          v-else
                          :value="getRecordParamDisplayValue(selectedRecord?.requestHeaders, param)"
                          readonly
                          :placeholder="`无${getParamDisplayName(param)}`"
                          class="readonly-input"
                        />
                      </div>
                    </a-col>
                  </a-row>
                </div>
              </div>
              
              <!-- Body参数 -->
              <div v-if="bodyParams.length > 0 && interfaceData?.method !== 'GET'" class="param-section">
                <h4>请求体</h4>
                <div class="record-params-container">
                  <a-row v-for="param in bodyParams" :key="param.name" class="record-param-row" :gutter="[6, 0]">
                    <a-col :span="6">
                      <label class="record-param-label">
                        {{ getParamDisplayName(param) }}
                        <span v-if="param.required" class="required">*</span>
                        <a-tooltip v-if="param.description" :title="param.description" placement="top">
                          <QuestionCircleOutlined class="help-icon" />
                        </a-tooltip>
                      </label>
                    </a-col>
                    <a-col :span="18">
                      <div class="record-param-value">
                        <div v-if="param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')" class="code-value-display">
                          <CodeEditor
                            :model-value="getRecordParamValue(selectedRecord?.requestBody, param.name)"
                            :readonly="true"
                            :height="150"
                            :language="getCodeLanguageForParam(param)"
                            :options="{
                              fontSize: 12,
                              lineHeight: 18,
                              minimap: { enabled: false },
                              readOnly: true
                            }"
                          />
                        </div>
                        <a-input
                          v-else
                          :value="getRecordParamDisplayValue(selectedRecord?.requestBody, param)"
                          readonly
                          :placeholder="`无${getParamDisplayName(param)}`"
                          class="readonly-input"
                        />
                      </div>
                    </a-col>
                  </a-row>
                </div>
              </div>
              
              <div v-if="urlParams.length === 0 && headerParams.length === 0 && bodyParams.length === 0" class="no-content">
                <a-empty description="该接口未定义任何参数" />
              </div>
            </div>
          </a-tab-pane>
          <a-tab-pane key="response" tab="响应内容">
            <div class="detail-content">
              <div v-if="selectedRecord.responseBody" class="param-section">
                <!-- 如果配置了取值路径且成功提取值，则显示提取值 -->
                <div v-if="interfaceData?.valuePath && recordExtractedValue" class="extracted-value-section-record">
                  <div class="extracted-value-header-record">
                    <h4>
                      提取的值
                      <span class="value-path-badge">{{ interfaceData.valuePath }}</span>
                    </h4>
                    <div class="action-buttons">
                      <ThemeButton
                        variant="secondary"
                        size="small"
                        @click="recordExtractedValueReadonly = !recordExtractedValueReadonly"
                        class="readonly-toggle-btn"
                        :class="{ 'readonly-active': recordExtractedValueReadonly }"
                      >
                        <template #icon>
                          <LockOutlined v-if="recordExtractedValueReadonly" />
                          <EditOutlined v-else />
                        </template>
                        {{ recordExtractedValueReadonly ? '只读' : '编辑' }}
                      </ThemeButton>
                      <div class="copy-buttons">
                        <ThemeButton
                          variant="secondary"
                          size="small"
                          @click="copyToClipboard(recordExtractedValueContent, '提取的值')"
                          class="copy-btn"
                        >
                          <template #icon>
                            <CopyOutlined />
                          </template>
                          拷贝
                        </ThemeButton>
                        <ThemeButton
                          variant="secondary"
                          size="small"
                          @click="copyToClipboard(compressJson(recordExtractedValueContent), '压缩的提取值')"
                          class="copy-btn"
                        >
                          <template #icon>
                            <FileZipOutlined />
                          </template>
                          拷贝压缩
                        </ThemeButton>
                      </div>
                    </div>
                  </div>
                  <div class="extracted-value-content-record">
                    <CodeEditor
                      v-model="recordExtractedValueContent"
                      :readonly="recordExtractedValueReadonly"
                      :height="getResponseEditorHeight(recordExtractedValueContent)"
                      :language="detectResponseLanguage(recordExtractedValue)"
                      :options="{
                        fontSize: 12,
                        lineHeight: 18,
                        minimap: { enabled: false },
                        readOnly: recordExtractedValueReadonly
                      }"
                    />
                  </div>
                </div>
                
                <!-- 响应体 -->
                <div class="response-body-record">
                  <div 
                    class="response-body-header-record" 
                    @click="interfaceData?.valuePath && recordExtractedValue ? toggleRecordResponseBody() : null" 
                    :class="{ 'clickable': interfaceData?.valuePath && recordExtractedValue }"
                  >
                    <h4>原始响应体</h4>
                    <div class="response-header-right-record">
                      <div class="action-buttons">
                        <ThemeButton
                          variant="secondary"
                          size="small"
                          @click.stop="recordResponseBodyReadonly = !recordResponseBodyReadonly"
                          class="readonly-toggle-btn"
                          :class="{ 'readonly-active': recordResponseBodyReadonly }"
                        >
                          <template #icon>
                            <LockOutlined v-if="recordResponseBodyReadonly" />
                            <EditOutlined v-else />
                          </template>
                          {{ recordResponseBodyReadonly ? '只读' : '编辑' }}
                        </ThemeButton>
                        <div class="copy-buttons">
                          <ThemeButton
                            variant="secondary"
                            size="small"
                            @click.stop="copyToClipboard(recordResponseBodyContent, '响应体')"
                            class="copy-btn"
                          >
                            <template #icon>
                              <CopyOutlined />
                            </template>
                            拷贝
                          </ThemeButton>
                          <ThemeButton
                            variant="secondary"
                            size="small"
                            @click.stop="copyToClipboard(compressJson(recordResponseBodyContent), '压缩的响应体')"
                            class="copy-btn"
                          >
                            <template #icon>
                              <FileZipOutlined />
                            </template>
                            拷贝压缩
                          </ThemeButton>
                        </div>
                      </div>
                      <span class="response-size-record">{{ selectedRecord.responseBody?.length || 0 }} 字符</span>
                      <a-button 
                        v-if="interfaceData?.valuePath && recordExtractedValue"
                        type="text" 
                        size="small" 
                        class="collapse-btn-record"
                        :icon="recordResponseBodyCollapsed ? h(DownOutlined) : h(UpOutlined)"
                      >
                        {{ recordResponseBodyCollapsed ? '展开' : '收起' }}
                      </a-button>
                    </div>
                  </div>
                  <div v-show="!interfaceData?.valuePath || !recordExtractedValue || !recordResponseBodyCollapsed" class="response-body-content-record">
                    <CodeEditor
                      v-model="recordResponseBodyContent"
                      :readonly="recordResponseBodyReadonly"
                      :height="getResponseEditorHeight(recordResponseBodyContent)"
                      :language="detectResponseLanguage(selectedRecord.responseBody)"
                      :options="{
                        fontSize: 12,
                        lineHeight: 18,
                        minimap: { enabled: true },
                        readOnly: recordResponseBodyReadonly
                      }"
                    />
                  </div>
                </div>
              </div>
              <div v-if="selectedRecord.responseHeaders" class="param-section">
                <h4>响应头</h4>
                <CodeEditor
                  :model-value="formatJson(selectedRecord.responseHeaders)"
                  :readonly="true"
                  :height="200"
                  language="json"
                  :options="{
                    fontSize: 12,
                    lineHeight: 18
                  }"
                />
              </div>
              <div v-if="!selectedRecord.responseHeaders && !selectedRecord.responseBody" class="no-content">
                <a-empty description="无响应内容" />
              </div>
            </div>
          </a-tab-pane>
        </a-tabs>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { BarChartOutlined, CloseOutlined, CopyOutlined, DownOutlined, EditOutlined, EyeOutlined, FileZipOutlined, HistoryOutlined, LockOutlined, PlayCircleOutlined, ProfileOutlined, QuestionCircleOutlined, ReloadOutlined, RocketOutlined, SlidersOutlined, UpOutlined } from '@ant-design/icons-vue'
import { interfaceApi, executionRecordApi, POST_TYPES, TAGS, type ApiInterface, type ApiParam, type ApiExecuteRequest, type ApiExecuteResponse, type ApiInterfaceExecutionRecord, type ApiInterfaceExecutionRecordQuery } from '@/api/interface'
import ThemeButton from '@/components/ThemeButton.vue'
import CodeEditor from '@/components/CodeEditor.vue'
import CodeEditorModal from '@/components/CodeEditorModal.vue'
import { showConfirm } from '@/composables/useConfirm'

const route = useRoute()
const router = useRouter()

// 响应式数据
const formRef = ref()
const loading = ref(false)
const executing = ref(false)
const interfaceData = ref<ApiInterface | null>(null)
const executeResult = ref<ApiExecuteResponse | null>(null)
const activeTab = ref('response')
const mainActiveTab = ref('execute')
const responseBodyCollapsed = ref(true) // 响应体默认收起
const extractedValueReadonly = ref(true) // 提取值编辑器默认只读
const responseBodyReadonly = ref(true) // 响应体编辑器默认只读
const extractedValueContent = ref('') // 提取值编辑器内容
const responseBodyContent = ref('') // 响应体编辑器内容

// 超时倒计时相关
const timeoutCountdown = ref(0)
const countdownTimer = ref<NodeJS.Timeout | null>(null)
const totalTimeout = ref(0)
const warningShown = ref(false)

// 执行记录相关
const recordsLoading = ref(false)
const executionRecords = ref<ApiInterfaceExecutionRecord[]>([])
const recordRemark = ref('')
const recordDetailVisible = ref(false)
const selectedRecord = ref<ApiInterfaceExecutionRecord | null>(null)
const detailActiveTab = ref('request')
const recordResponseBodyCollapsed = ref(true) // 执行记录响应体默认收起
const recordExtractedValueReadonly = ref(true) // 执行记录提取值编辑器默认只读
const recordResponseBodyReadonly = ref(true) // 执行记录响应体编辑器默认只读
const recordExtractedValueContent = ref('') // 执行记录提取值编辑器内容
const recordResponseBodyContent = ref('') // 执行记录响应体编辑器内容

// 代码编辑器弹窗相关
const codeEditorVisible = ref(false)
const tempCodeValue = ref('')
const currentCodeParam = ref<{ param: ApiParam, type: 'params' | 'headers' | 'bodyParams' } | null>(null)

const executeForm = reactive({
  params: {} as Record<string, any>,
  headers: {} as Record<string, any>,
  bodyParams: {} as Record<string, any>,
  remark: '' as string
})

// 执行记录表格配置
const recordColumns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 80,
    sorter: true
  },
  {
    title: '执行人',
    dataIndex: 'executorName',
    key: 'executorName',
    width: 120
  },
  {
    title: '状态',
    dataIndex: 'success',
    key: 'success',
    width: 80
  },
  {
    title: '响应状态',
    dataIndex: 'responseStatus',
    key: 'responseStatus',
    width: 100
  },
  {
    title: '执行耗时',
    dataIndex: 'executionTime',
    key: 'executionTime',
    width: 100,
    sorter: true
  },
  {
    title: '执行时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 160,
    sorter: true
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 150,
    ellipsis: true
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'right'
  }
]

// 分页配置
const recordPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number, range: [number, number]) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
  showSizeChange: true,
  size: 'small',
  locale: {
    items_per_page: '条/页',
    jump_to: '跳至',
    jump_to_confirm: '确定',
    page: '页',
    prev_page: '上一页',
    next_page: '下一页',
    prev_5: '向前 5 页',
    next_5: '向后 5 页',
    prev_3: '向前 3 页',
    next_3: '向后 3 页',
  }
})

// 获取接口ID
const interfaceId = route.params.id as string

// 计算属性
const urlParams = computed(() => interfaceData.value?.urlParams || [])
const headerParams = computed(() => interfaceData.value?.headerParams || [])
const bodyParams = computed(() => interfaceData.value?.bodyParams || [])

// 初始化数据
onMounted(async () => {
  if (interfaceId) {
    await loadInterfaceData()
    await loadExecutionRecords()
    await restoreParamsFromExecutionRecord()
  } else {
    message.error('接口ID不存在')
    router.back()
  }
})

// 组件卸载时清理定时器
onUnmounted(() => {
  stopCountdown()
})

// 加载接口数据
const loadInterfaceData = async () => {
  try {
    loading.value = true
    const response = await interfaceApi.getById(Number(interfaceId))
    interfaceData.value = response.data
    
    // 初始化表单数据
    initializeFormData()
  } catch (error) {
    console.error('加载接口数据失败:', error)
    message.error('加载接口数据失败')
    router.back()
  } finally {
    loading.value = false
  }
}

// 初始化表单数据
const initializeFormData = () => {
  if (!interfaceData.value) return
  
  // 初始化URL参数
  interfaceData.value.urlParams?.forEach(param => {
    if (param.defaultValue !== undefined) {
      // 多选下拉框的默认值应该是数组
      if (param.inputType === 'MULTI_SELECT') {
        executeForm.params[param.name] = Array.isArray(param.defaultValue) ? param.defaultValue : []
      } else {
        executeForm.params[param.name] = param.defaultValue
      }
    }
  })
  
  // 初始化Header参数
  interfaceData.value.headerParams?.forEach(param => {
    if (param.defaultValue !== undefined) {
      // 多选下拉框的默认值应该是数组
      if (param.inputType === 'MULTI_SELECT') {
        executeForm.headers[param.name] = Array.isArray(param.defaultValue) ? param.defaultValue : []
      } else {
        executeForm.headers[param.name] = param.defaultValue
      }
    }
  })
  
  // 初始化Body参数
  interfaceData.value.bodyParams?.forEach(param => {
    if (param.defaultValue !== undefined) {
      // 多选下拉框的默认值应该是数组
      if (param.inputType === 'MULTI_SELECT') {
        executeForm.bodyParams[param.name] = Array.isArray(param.defaultValue) ? param.defaultValue : []
      } else {
        executeForm.bodyParams[param.name] = param.defaultValue
      }
    }
  })
  
}

const restoreParamsFromExecutionRecord = async () => {
  const recordId = Number(route.query.executionRecordId)
  if (!Number.isInteger(recordId) || recordId <= 0) return

  try {
    const response = await executionRecordApi.getById(recordId)
    const record = response.data
    if (!record || record.interfaceId !== Number(interfaceId)) {
      message.warning('执行记录与当前接口不匹配，未恢复参数')
      return
    }

    fillExecuteFormFromRecord(record)
    message.success('已恢复该条执行日志的请求参数')
  } catch (error) {
    console.error('恢复执行日志参数失败:', error)
    message.error('执行日志参数恢复失败')
  }
}

// 返回上一页
const handleBack = () => {
  router.back()
}

// 跳转到编辑页
const handleEdit = () => {
  if (interfaceId) {
    router.push(`/tools/interface/${interfaceId}/edit`)
  } else {
    message.error('接口ID不存在')
  }
}

// 显示生产环境确认弹窗
const showProductionConfirm = (): Promise<boolean> => showConfirm({
  title: '执行生产环境接口？',
  description: `接口：${interfaceData.value?.name || '未知'}\n${interfaceData.value?.method || '未知'} ${interfaceData.value?.url || '未知'}\n该操作可能影响生产环境，请确认后继续。`,
  subject: interfaceData.value?.name || '生产环境接口',
  confirmText: '确认执行',
  kind: 'warning'
})

// 开始倒计时
const startCountdown = (timeout: number) => {
  timeoutCountdown.value = timeout
  totalTimeout.value = timeout
  warningShown.value = false
  
  countdownTimer.value = setInterval(() => {
    timeoutCountdown.value--
    
    // 检查是否需要显示警告（剩余时间少于10秒或少于总时间的20%）
    const shouldShowWarning = timeoutCountdown.value <= 10 || 
                             timeoutCountdown.value <= Math.ceil(totalTimeout.value * 0.2)
    
    if (shouldShowWarning && !warningShown.value) {
      warningShown.value = true
      message.warning({
        content: `接口执行即将超时，剩余时间：${timeoutCountdown.value}秒`,
        duration: 3
      })
    }
    
    if (timeoutCountdown.value <= 0) {
      clearInterval(countdownTimer.value!)
      countdownTimer.value = null
    }
  }, 1000)
}

// 停止倒计时
const stopCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
  timeoutCountdown.value = 0
  totalTimeout.value = 0
  warningShown.value = false
}

// 获取倒计时警告类型
const getCountdownAlertType = () => {
  if (timeoutCountdown.value <= 5) {
    return 'error'
  } else if (timeoutCountdown.value <= 10 || timeoutCountdown.value <= Math.ceil(totalTimeout.value * 0.2)) {
    return 'warning'
  } else {
    return 'info'
  }
}

// 切换响应体展开/收起状态
const toggleResponseBody = () => {
  responseBodyCollapsed.value = !responseBodyCollapsed.value
}

// 执行接口
const handleExecute = async () => {
  if (!interfaceData.value) return
  
  // 检查接口状态
  if (interfaceData.value.status !== 1) {
    message.error('接口已禁用，无法执行')
    return
  }
  
  // 检查是否为生产环境接口，如果是则显示确认弹窗
  if (interfaceData.value.environment === 'PRODUCTION') {
    const confirmed = await showProductionConfirm()
    if (!confirmed) {
      return
    }
  }
  
  try {
    executing.value = true
    executeResult.value = null
    // 重置只读状态
    extractedValueReadonly.value = true
    responseBodyReadonly.value = true
    
    // 启动倒计时
    const timeout = interfaceData.value.timeout || 60
    startCountdown(timeout)
    
    // 处理参数值：JSON_OBJECT 类型需要解析为对象
    const processedUrlParams = processParams(
      executeForm.params,
      interfaceData.value.urlParams || []
    )
    const processedHeaders = processParams(
      executeForm.headers,
      interfaceData.value.headerParams || []
    )
    const processedBodyParams = processParams(
      executeForm.bodyParams,
      interfaceData.value.bodyParams || []
    )
    
    const request: ApiExecuteRequest = {
      interfaceId: interfaceData.value.id!,
      headers: processedHeaders,
      urlParams: processedUrlParams,
      bodyParams: processedBodyParams,
      timeout: interfaceData.value.timeout,
      remark: executeForm.remark || undefined
    }
    
    const response = await interfaceApi.execute(request)
    
    // 检查响应是否成功
    if (response.data.success === false) {
      // 接口执行失败，显示错误信息
      executeResult.value = response.data
      activeTab.value = 'error'
      message.error(response.data.error || '接口执行失败')
    } else {
      // 接口执行成功
      executeResult.value = response.data
      activeTab.value = 'response'
      message.success('接口执行成功')
      // 初始化编辑器内容
      if (response.data.extractedValue) {
        extractedValueContent.value = formatResponseBody(response.data.extractedValue)
      }
      if (response.data.body) {
        responseBodyContent.value = formatResponseBody(response.data.body)
      }
    }
  } catch (error: any) {
    console.error('接口执行失败:', error)
    
    // 检查是否为超时错误
    const isTimeoutError = error.code === 'ECONNABORTED' || 
                          error.message?.includes('timeout') || 
                          error.message?.includes('请求超时')
    
    if (isTimeoutError) {
      // 超时错误处理
      const timeout = interfaceData.value?.timeout || 60
      message.error({
        content: `接口执行超时（${timeout}秒），请检查网络连接或增加超时时间`,
        duration: 6
      })
      
      // 创建超时错误结果
      executeResult.value = {
        status: 0,
        headers: {},
        body: '',
        responseTime: timeout * 1000,
        success: false,
        error: `请求超时，超过${timeout}秒未响应`
      }
      activeTab.value = 'error'
    } else {
      // 其他错误处理
      let errorMessage = '接口执行失败'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.data) {
        errorMessage = error.response.data.data
      } else if (error.message) {
        errorMessage = error.message
      }
      
      message.error(errorMessage)
      
      // 创建错误结果
      executeResult.value = {
        status: error.response?.status || 0,
        headers: error.response?.headers || {},
        body: error.response?.data || '',
        responseTime: 0,
        success: false,
        error: errorMessage
      }
      activeTab.value = 'error'
      // 初始化编辑器内容（即使失败也要初始化）
      if (error.response?.data) {
        responseBodyContent.value = formatResponseBody(error.response.data)
      } else {
        responseBodyContent.value = ''
      }
    }
  } finally {
    executing.value = false
    stopCountdown()
  }
}

// 获取输入组件
const getInputComponent = (param: ApiParam) => {
  switch (param.inputType) {
    case 'SELECT':
      return 'a-select'
    case 'MULTI_SELECT':
      return 'a-select'
    case 'TEXTAREA':
      return 'a-textarea'
    case 'CODE':
      return 'a-textarea'
    case 'NUMBER':
      return 'a-input-number'
    case 'DATE':
      return 'a-date-picker'
    case 'DATETIME':
      return 'a-date-picker'
    default:
      return 'a-input'
  }
}

// 获取输入组件绑定属性
const getInputBindings = (param: ApiParam, type: 'params' | 'headers' | 'bodyParams') => {
  const baseProps = {
    ...getDatePickerProps(param),
    ...getCodeEditorProps(param)
  }
  
  // 为SELECT和MULTI_SELECT类型添加属性
  let selectProps = {}
  if (param.inputType === 'SELECT' && !param.required) {
    selectProps = { allowClear: true }
  } else if (param.inputType === 'MULTI_SELECT') {
    // 多选下拉框：非必填且有值时才显示清空按钮
    const hasValue = executeForm[type][param.name] && 
      Array.isArray(executeForm[type][param.name]) && 
      executeForm[type][param.name].length > 0
    selectProps = { 
      mode: 'multiple',
      allowClear: !param.required && hasValue
    }
  }
  
  // 根据组件类型选择不同的 v-model 绑定方式
  if (param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')) {
    return {
      ...baseProps,
      ...selectProps,
      modelValue: executeForm[type][param.name] || '',
      'onUpdate:modelValue': (value: string) => {
        executeForm[type][param.name] = value
      }
    }
  } else {
    return {
      ...baseProps,
      ...selectProps,
      value: executeForm[type][param.name],
      'onUpdate:value': (value: any) => {
        executeForm[type][param.name] = value
      }
    }
  }
}

// 获取日期选择器属性
const getDatePickerProps = (param: ApiParam) => {
  if (param.inputType === 'DATE') {
    return {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD'
    }
  } else if (param.inputType === 'DATETIME') {
    return {
      showTime: true,
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss'
    }
  }
  return {}
}

// 获取代码编辑器属性
const getCodeEditorProps = (param: ApiParam) => {
  if (param.inputType === 'CODE' || (param.inputType === 'TEXTAREA' && param.dataType === 'JSON')) {
    return {
      height: 200,
      options: {
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        wordWrap: 'on' as const,
        lineNumbers: 'on' as const,
        folding: true,
        fontSize: 13,
        lineHeight: 21,
        readOnly: false
      }
    }
  }
  return {}
}

// 格式化响应体
const formatResponseBody = (body: string) => {
  try {
    const parsed = JSON.parse(body)
    return JSON.stringify(parsed, null, 2)
  } catch {
    return body
  }
}

// 格式化响应头
const formatHeaders = (headers: Record<string, string>) => {
  return Object.entries(headers)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')
}

const getHeaderEntries = (headers?: Record<string, unknown>) => {
  return Object.entries(headers || {}).map(([name, value]) => ({
    name,
    value: String(value ?? '')
  }))
}

// 检测响应语言
const detectResponseLanguage = (body: string): string => {
  if (!body || body.trim() === '') {
    return 'text'
  }

  const trimmedBody = body.trim()
  
  // JSON检测
  if (trimmedBody.startsWith('{') && trimmedBody.endsWith('}') ||
      trimmedBody.startsWith('[') && trimmedBody.endsWith(']')) {
    try {
      JSON.parse(trimmedBody)
      return 'json'
    } catch {
      // 不是有效的JSON，继续检测其他格式
    }
  }
  
  // XML检测
  if (trimmedBody.startsWith('<') && trimmedBody.endsWith('>')) {
    return 'xml'
  }
  
  // HTML检测
  if (trimmedBody.includes('<html') || trimmedBody.includes('<div') || trimmedBody.includes('<p')) {
    return 'html'
  }
  
  // CSS检测
  if (trimmedBody.includes('{') && trimmedBody.includes('}') && trimmedBody.includes(':')) {
    return 'css'
  }
  
  // JavaScript检测
  if (trimmedBody.includes('function') || trimmedBody.includes('=>') || trimmedBody.includes('const ')) {
    return 'javascript'
  }
  
  // SQL检测
  if (trimmedBody.toUpperCase().includes('SELECT') || trimmedBody.toUpperCase().includes('INSERT') || 
      trimmedBody.toUpperCase().includes('UPDATE') || trimmedBody.toUpperCase().includes('DELETE')) {
    return 'sql'
  }
  
  // YAML检测
  if (trimmedBody.includes(':') && trimmedBody.includes('\n') && !trimmedBody.includes('{')) {
    return 'yaml'
  }
  
  // 默认返回文本
  return 'text'
}

// 代码编辑器相关方法
const getCodePreview = (value: string | undefined): string => {
  if (!value || value.trim() === '') {
    return ''
  }
  
  // 如果内容太长，显示前50个字符
  if (value.length > 50) {
    return value.substring(0, 50) + '...'
  }
  
  return value
}

// 获取参数显示名称
const getParamDisplayName = (param: ApiParam): string => {
  if (param.chineseName) {
    return `${param.chineseName}（${param.name}）`
  }
  return param.name
}

// 获取下拉选项
const getSelectOptions = (param: ApiParam) => {
  if ((param.inputType === 'SELECT' || param.inputType === 'MULTI_SELECT') && param.options) {
    return param.options.map(option => ({
      label: option.label || option.value,
      value: option.value
    }))
  }
  return []
}

// 数据类型到代码编辑器语言的映射
const getDataTypeToLanguageMapping = (): Record<string, string> => {
  return {
    // 传统数据类型
    'STRING': 'text',
    'INTEGER': 'text',
    'LONG': 'text', 
    'DOUBLE': 'text',
    'BOOLEAN': 'text',
    'DATE': 'text',
    'DATETIME': 'text',
    'JSON': 'json',
    'JSON_OBJECT': 'json',
    'ARRAY': 'json',
    // 编程语言类型
    'TEXT': 'text',
    'XML': 'xml',
    'HTML': 'html',
    'CSS': 'css',
    'JAVASCRIPT': 'javascript',
    'TYPESCRIPT': 'typescript',
    'JAVA': 'java',
    'KOTLIN': 'kotlin',
    'SQL': 'sql',
    'YAML': 'yaml'
  }
}

// 处理参数值：根据数据类型转换
const processParamValue = (value: any, param: ApiParam): any => {
  if (value === null || value === undefined || value === '') {
    return value
  }
  
  // 如果数据类型是 JSON_OBJECT，且值是字符串，则解析为对象
  if (param.dataType === 'JSON_OBJECT' && typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch (error) {
      console.warn(`参数 ${param.name} 的 JSON_OBJECT 值解析失败，将作为字符串传递:`, error)
      return value
    }
  }
  
  // JSON 类型保持为字符串
  return value
}

// 处理参数对象：根据参数配置转换值
const processParams = (params: Record<string, any>, paramConfigs: ApiParam[]): Record<string, any> => {
  const processed: Record<string, any> = {}
  
  Object.keys(params).forEach(key => {
    const param = paramConfigs.find(p => p.name === key)
    if (param) {
      processed[key] = processParamValue(params[key], param)
    } else {
      processed[key] = params[key]
    }
  })
  
  return processed
}

const getCodeLanguage = (): string => {
  if (!currentCodeParam.value?.param.dataType) {
    return 'json' // 默认使用JSON
  }
  
  const dataType = currentCodeParam.value.param.dataType
  const languageMapping = getDataTypeToLanguageMapping()
  const language = languageMapping[dataType] || 'json'
  
  return language
}

const getCodePlaceholder = (): string => {
  if (currentCodeParam.value) {
    return `请输入${getParamDisplayName(currentCodeParam.value.param)}...`
  }
  return '请输入代码...'
}

const openCodeEditor = (param: ApiParam, type: 'params' | 'headers' | 'bodyParams') => {
  currentCodeParam.value = { param, type }
  tempCodeValue.value = executeForm[type][param.name] || ''
  codeEditorVisible.value = true
}

const handleCodeConfirm = (value: string) => {
  if (currentCodeParam.value) {
    executeForm[currentCodeParam.value.type][currentCodeParam.value.param.name] = value
  }
  codeEditorVisible.value = false
  currentCodeParam.value = null
}

const handleCodeCancel = () => {
  codeEditorVisible.value = false
  currentCodeParam.value = null
}

// 获取请求方法颜色
const getMethodColor = (method: string) => {
  const colors: Record<string, string> = {
    GET: 'blue',
    POST: 'green',
    PUT: 'orange',
    DELETE: 'red',
    PATCH: 'purple',
    HEAD: 'cyan',
    OPTIONS: 'geekblue'
  }
  return colors[method] || 'default'
}

// 获取POST类型标签
const getPostTypeLabel = (postType: string) => {
  const type = POST_TYPES.find(t => t.value === postType)
  return type ? type.label : postType
}

// 获取标签标签
const getTagLabel = (tag: string) => {
  const tagInfo = TAGS.find(t => t.value === tag)
  return tagInfo ? tagInfo.label : tag
}

// 是否为正式环境
const isProductionEnv = computed(() => interfaceData.value?.environment === 'PRODUCTION')

// 获取标签颜色
const getTagColor = (tag: string) => {
  return tag === 'PRODUCTION' ? 'red' : 'blue'
}

// 格式化日期时间
const formatDateTime = (dateTime: string | Date | undefined): string => {
  if (!dateTime) return '暂无'
  
  // 如果后端返回的是格式化的字符串，直接返回
  if (typeof dateTime === 'string' && dateTime.includes('-') && dateTime.includes(':')) {
    return dateTime
  }
  
  // 如果是 Date 对象或其他格式，进行转换
  const date = new Date(dateTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 格式化超时时间
const formatTimeout = (timeout: number): string => {
  if (timeout < 60) {
    return `${timeout}秒`
  } else if (timeout < 3600) {
    const minutes = Math.floor(timeout / 60)
    const seconds = timeout % 60
    if (seconds === 0) {
      return `${minutes}分钟`
    } else {
      return `${minutes}分${seconds}秒`
    }
  } else {
    const hours = Math.floor(timeout / 3600)
    const minutes = Math.floor((timeout % 3600) / 60)
    const seconds = timeout % 60
    if (minutes === 0 && seconds === 0) {
      return `${hours}小时`
    } else if (seconds === 0) {
      return `${hours}小时${minutes}分钟`
    } else {
      return `${hours}小时${minutes}分${seconds}秒`
    }
  }
}


// 执行记录相关方法
const loadExecutionRecords = async () => {
  if (!interfaceId) return
  
  try {
    recordsLoading.value = true
    const query: ApiInterfaceExecutionRecordQuery = {
      interfaceId: Number(interfaceId),
      remark: recordRemark.value.trim() || undefined,
      page: recordPagination.current,
      size: recordPagination.pageSize
    }
    
    const response = await executionRecordApi.getList(query)
    executionRecords.value = response.data?.records || []
    
    // 使用API返回的分页信息更新total
    recordPagination.total = response.data?.total || 0
  } catch (error) {
    console.error('加载执行记录失败:', error)
    message.error('加载执行记录失败')
  } finally {
    recordsLoading.value = false
  }
}

// 按备注筛选执行记录
const handleRecordRemarkSearch = () => {
  recordPagination.current = 1
  loadExecutionRecords()
}

// 表格变化处理
const handleRecordTableChange = (pagination: any) => {
  recordPagination.current = pagination.current
  recordPagination.pageSize = pagination.pageSize
  loadExecutionRecords()
}

// 查看执行记录详情
const viewRecordDetail = (record: ApiInterfaceExecutionRecord) => {
  selectedRecord.value = record
  recordDetailVisible.value = true
  detailActiveTab.value = 'request'
  recordResponseBodyCollapsed.value = true // 重置为默认收起状态
  recordExtractedValueReadonly.value = true // 重置为默认只读状态
  recordResponseBodyReadonly.value = true // 重置为默认只读状态
  
  // 初始化编辑器内容
  const extractedValue = extractValueFromResponse(record.responseBody)
  if (extractedValue) {
    recordExtractedValueContent.value = extractedValue
  }
  if (record.responseBody) {
    recordResponseBodyContent.value = formatJson(record.responseBody)
  }
}

// 切换执行记录响应体展开/收起状态
const toggleRecordResponseBody = () => {
  recordResponseBodyCollapsed.value = !recordResponseBodyCollapsed.value
}

// 从响应体中提取值（根据valuePath）
const extractValueFromResponse = (responseBody: string | undefined): string => {
  if (!responseBody || !interfaceData.value?.valuePath) {
    return ''
  }
  
  try {
    const jsonData = JSON.parse(responseBody)
    let valuePath = interfaceData.value.valuePath.trim()
    
    if (!valuePath) {
      return ''
    }
    
    // 处理JSONPath格式，去掉开头的 $ 或 $.
    if (valuePath.startsWith('$.')) {
      valuePath = valuePath.substring(2)
    } else if (valuePath.startsWith('$')) {
      valuePath = valuePath.substring(1)
      if (valuePath.startsWith('.')) {
        valuePath = valuePath.substring(1)
      }
    }
    
    // 手动解析路径，支持点号和方括号
    let result: any = jsonData
    let currentPath = valuePath
    
    // 处理路径，支持 data.result、data[0]、data.items[0].name 等格式
    while (currentPath.length > 0) {
      // 尝试匹配 [数字]
      const arrayIndexMatch = currentPath.match(/^\[(\d+)\](.*)/)
      if (arrayIndexMatch) {
        const index = parseInt(arrayIndexMatch[1])
        result = result[index]
        currentPath = arrayIndexMatch[2]
        if (currentPath.startsWith('.')) {
          currentPath = currentPath.substring(1)
        }
        continue
      }
      
      // 尝试匹配 .属性 或 属性[数字]
      const propertyMatch = currentPath.match(/^([^.[]+)(\[(\d+)\])?(.*)/)
      if (propertyMatch) {
        const property = propertyMatch[1]
        const arrayIndex = propertyMatch[3]
        
        // 访问属性
        if (result === undefined || result === null) {
          return ''
        }
        result = result[property]
        
        // 如果有数组索引，继续访问
        if (arrayIndex !== undefined) {
          const index = parseInt(arrayIndex)
          result = result[index]
        }
        
        currentPath = propertyMatch[4]
        if (currentPath.startsWith('.')) {
          currentPath = currentPath.substring(1)
        }
        continue
      }
      
      // 如果没有匹配到任何模式，退出
      break
    }
    
    if (result === undefined || result === null) {
      return ''
    }
    
    // 如果提取的值是对象或数组，格式化为JSON
    if (typeof result === 'object') {
      return JSON.stringify(result, null, 2)
    }
    
    // 如果是字符串，尝试解析为JSON并格式化
    if (typeof result === 'string') {
      try {
        const parsed = JSON.parse(result)
        return JSON.stringify(parsed, null, 2)
      } catch {
        // 不是有效的JSON，返回原始字符串
        return result
      }
    }
    
    return String(result)
  } catch (error) {
    console.error('提取值失败:', error)
    return ''
  }
}

// 计算属性：执行记录的提取值
const recordExtractedValue = computed(() => {
  if (!selectedRecord.value?.responseBody) {
    return ''
  }
  return extractValueFromResponse(selectedRecord.value.responseBody)
})

// 格式化JSON
const formatJson = (jsonString: string | undefined): string => {
  if (!jsonString) return ''
  
  try {
    const parsed = JSON.parse(jsonString)
    return JSON.stringify(parsed, null, 2)
  } catch {
    return jsonString
  }
}

const getResponseEditorHeight = (content?: string) => {
  const lineCount = Math.max(1, content?.split('\n').length || 1)
  return Math.min(400, Math.max(96, lineCount * 16 + 24))
}

// 获取状态码颜色
const getStatusColor = (status: number): string => {
  if (status >= 200 && status < 300) return 'green'
  if (status >= 300 && status < 400) return 'blue'
  if (status >= 400 && status < 500) return 'orange'
  if (status >= 500) return 'red'
  return 'default'
}

// 从JSON字符串中获取参数值
const getRecordParamValue = (jsonString: string | undefined, paramName: string): string => {
  if (!jsonString) return ''
  
  try {
    const params = JSON.parse(jsonString)
    const value = params[paramName]
    
    if (value === undefined || value === null) {
      return ''
    }
    
    // 如果是对象或数组,格式化为JSON字符串
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2)
    }
    
    return String(value)
  } catch (error) {
    console.error('解析参数JSON失败:', error)
    return ''
  }
}

// 获取参数的显示值(用于只读输入框)
const getRecordParamDisplayValue = (jsonString: string | undefined, param: ApiParam): string => {
  if (!jsonString) return ''
  
  try {
    const params = JSON.parse(jsonString)
    const value = params[param.name]
    
    if (value === undefined || value === null) {
      return ''
    }
    
    // 多选下拉框显示
    if (param.inputType === 'MULTI_SELECT' && Array.isArray(value)) {
      // 尝试从选项中获取标签
      if (param.options && param.options.length > 0) {
        const labels = value.map(v => {
          const option = param.options?.find(opt => opt.value === v)
          return option?.label || v
        })
        return labels.join(', ')
      }
      return value.join(', ')
    }
    
    // 单选下拉框显示
    if (param.inputType === 'SELECT' && param.options && param.options.length > 0) {
      const option = param.options.find(opt => opt.value === value)
      return option?.label || String(value)
    }
    
    // 对象或数组显示为JSON字符串
    if (typeof value === 'object') {
      return JSON.stringify(value)
    }
    
    return String(value)
  } catch (error) {
    console.error('解析参数JSON失败:', error)
    return ''
  }
}

// 根据参数的dataType获取代码编辑器的语言
const getCodeLanguageForParam = (param: ApiParam): string => {
  const languageMapping = getDataTypeToLanguageMapping()
  return languageMapping[param.dataType] || 'text'
}

// 拷贝到剪贴板
const copyToClipboard = async (text: string, label: string = '内容') => {
  try {
    await navigator.clipboard.writeText(text)
    message.success(`${label}已复制到剪贴板`)
  } catch (error) {
    console.error('复制失败:', error)
    message.error('复制失败，请重试')
  }
}

// 压缩JSON（去掉换行和缩进）
const compressJson = (jsonString: string | undefined): string => {
  if (!jsonString) return ''
  
  try {
    const parsed = JSON.parse(jsonString)
    return JSON.stringify(parsed)
  } catch {
    // 如果不是有效的JSON，直接返回去掉换行的字符串
    return jsonString.replace(/\s+/g, ' ').trim()
  }
}

// 使用记录配置填充参数
const handleFillParamsFromRecord = () => {
  if (!selectedRecord.value) {
    message.warning('无可填充的记录')
    return
  }
  
  try {
    fillExecuteFormFromRecord(selectedRecord.value)
    
    // 切换到执行标签页
    mainActiveTab.value = 'execute'
    
    // 提示成功
    message.success('参数已填充到执行页，可直接执行接口')
  } catch (error) {
    console.error('填充参数失败:', error)
    message.error('参数填充失败，请检查记录数据格式')
  }
}

const fillExecuteFormFromRecord = (record: ApiInterfaceExecutionRecord) => {
  const assignPayload = (payload: string | undefined, target: Record<string, any>) => {
    if (!payload) return
    const values = JSON.parse(payload)
    if (!values || typeof values !== 'object' || Array.isArray(values)) return
    Object.assign(target, values)
  }

  assignPayload(record.requestParams, executeForm.params)
  assignPayload(record.requestHeaders, executeForm.headers)
  assignPayload(record.requestBody, executeForm.bodyParams)
  executeForm.remark = record.remark || ''
}
</script>

<style scoped>
.interface-execute-page {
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
  padding: 14px 18px;
  box-shadow: var(--im-shadow-sm);
  border: 1px solid var(--im-border);
}

.header-icon {
  width: 38px;
  height: 38px;
  background: var(--im-ink-solid);
  border-radius: var(--im-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14px;
  box-shadow: none;
}

.header-icon :deep(.anticon) {
  font-size: 17px;
  color: #ffffff;
}

.header-text {
  flex: 1;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-title {
  margin: 0 0 2px 0;
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.2;
}

.header-subtitle {
  margin: 0;
  font-size: 11px;
  color: #666;
  line-height: 1.2;
}

.form-content {
  padding: 0 12px 16px;
}

.form-card {
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}

/* 表单区域样式 */
.form-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid #f0f0f0;
}

.section-icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--primary-color) 12%, white);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  box-shadow: none;
}

.section-icon :deep(.anticon) {
  font-size: 14px;
  color: var(--primary-color);
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  margin-right: 6px;
}

/* 操作按钮样式 */
.form-actions {
  padding: 12px 0 0 0;
  margin-top: 16px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

.interface-tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  margin-right: 8px;
}

.submit-btn {
  min-width: 112px;
  min-height: 34px !important;
  padding: 5px 14px !important;
  border: 1px solid var(--im-ink-solid) !important;
  border-radius: var(--im-radius-pill) !important;
  background: var(--im-ink-solid) !important;
  color: #ffffff !important;
  box-shadow: none !important;
  font-size: 13px !important;
  font-weight: 600 !important;
}

.submit-btn:hover {
  opacity: 0.9;
  border-color: var(--im-ink-solid) !important;
  background: var(--im-ink-solid) !important;
  box-shadow: none !important;
}

.cancel-btn {
  min-width: 84px;
  min-height: 34px !important;
  padding: 5px 14px !important;
  border: 1px solid var(--im-border-strong) !important;
  border-radius: var(--im-radius-pill) !important;
  background: var(--im-bg-surface) !important;
  box-shadow: none !important;
  color: var(--im-text-secondary) !important;
  font-size: 13px !important;
  font-weight: 600 !important;
}

.cancel-btn:hover {
  border-color: var(--im-accent) !important;
  background: var(--im-bg-hover) !important;
  box-shadow: none !important;
  color: var(--im-accent) !important;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.no-result {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 220px;
  padding: 20px 0;
}

.result-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: none;
  padding: 24px 22px 20px;
  border: 1px solid #dce7f3;
  border-radius: 10px;
  background: #f8fbff;
}

.result-empty-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #eaf2ff;
  color: var(--primary-color, #397ed7);
}

.result-empty-icon :deep(.anticon) {
  font-size: 18px;
}

.result-empty-title {
  margin-top: 12px;
  color: #263950;
  font-size: 14px;
  font-weight: 700;
}

.result-empty-description {
  margin-top: 5px;
  color: #75869b;
  font-size: 12px;
}

.result-empty-action {
  margin-top: 16px;
  min-height: 30px;
  padding: 4px 12px;
  border-radius: 7px;
  font-size: 12px;
}

.executing-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 220px;
  padding: 22px 20px;
  border: 1px dashed #cfdaea;
  border-radius: 10px;
  background: #fbfcfe;
}

.executing-container :deep(.ant-spin-dot-item) {
  background-color: var(--primary-color, #397ed7);
}

.executing-text {
  margin-top: 12px;
  color: #34445a;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

.timeout-countdown {
  margin-top: 10px;
  width: 100%;
  max-width: 260px;
}

.countdown-alert {
  border-radius: 6px;
  box-shadow: none;
}

.countdown-alert.ant-alert-info,
.countdown-alert.ant-alert-warning,
.countdown-alert.ant-alert-error {
  border: 1px solid #dce4ef;
  background: #f5f9ff;
  animation: none;
}

.countdown-alert.ant-alert-warning {
  border-color: #f1d7aa;
  background: #fffaf1;
}

.countdown-alert.ant-alert-error {
  border-color: #efc6c6;
  background: #fff7f7;
}

.countdown-alert {
  border-radius: var(--im-radius-sm);
  transition: all 0.2s ease;
}

.countdown-alert.ant-alert-info {
  border: 1px solid color-mix(in srgb, var(--im-info) 30%, transparent);
  background: var(--im-info-soft);
}

.countdown-alert.ant-alert-info .ant-alert-message {
  font-weight: 600;
  color: var(--im-info);
}

.countdown-alert.ant-alert-warning {
  border: 1px solid color-mix(in srgb, var(--im-warn) 30%, transparent);
  background: var(--im-warn-soft);
}

.countdown-alert.ant-alert-warning .ant-alert-message {
  font-weight: 600;
  color: var(--im-warn);
}

.countdown-alert.ant-alert-error {
  border: 1px solid color-mix(in srgb, var(--im-danger) 35%, transparent);
  background: var(--im-danger-soft);
}

.countdown-alert.ant-alert-error .ant-alert-message {
  font-weight: 600;
  color: var(--im-danger);
}

.param-group {
  margin-bottom: 14px;
}

.param-group h4 {
  margin-bottom: 8px;
  color: var(--im-text-primary);
  font-family: var(--im-font-display);
  font-weight: 700;
  font-size: 12.5px;
}

.param-row {
  align-items: center;
  margin-bottom: 8px;
}

.param-row :deep(.ant-form-item) {
  margin-bottom: 0;
}

.param-label {
  min-height: 36px;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 0;
  font-weight: 500;
  font-size: 12px;
  color: #333;
}

.required {
  color: #ff4d4f;
  margin-left: 4px;
}

.help-icon {
  color: #8c8c8c;
  font-size: 12px;
  cursor: help;
  transition: color 0.2s ease;
}

.help-icon:hover {
  color: var(--im-accent);
}

.no-params {
  text-align: center;
  padding: 40px 0;
}

.response-container {
  height: 100%;
}

.extracted-value-section {
  margin-bottom: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%);
  border: 2px solid #52c41a;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.15);
  overflow: hidden;
  position: relative;
}

.extracted-value-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #52c41a 0%, #73d13d 50%, #52c41a 100%);
}

.extracted-value-header {
  padding: 16px 16px 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.extracted-value-header h4 {
  margin: 0;
  color: #389e0d;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.extracted-value-header h4::before {
  content: '✨';
  font-size: 16px;
}

.extracted-value-content {
  background: #fff;
  margin: 0 12px 12px 12px;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

.response-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.response-time {
  font-size: 12px;
  color: #666;
}

.response-body {
  margin-top: 16px;
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  box-shadow: none;
  overflow: hidden;
  position: relative;
}

.response-body::before {
  content: none;
}

.response-body-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: transparent;
  border-bottom: 1px solid var(--im-border);
  transition: background-color 0.2s ease;
}

.response-body-header.clickable {
  cursor: pointer;
}

.response-body-header.clickable:hover {
  background: var(--im-bg-hover);
}

.response-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.copy-buttons {
  display: flex;
  align-items: center;
  gap: 6px;
}

.copy-btn {
  border-radius: 4px !important;
  font-size: 11px !important;
  padding: 2px 8px !important;
  height: 24px !important;
  min-width: 60px !important;
  transition: all 0.2s ease !important;
}

.copy-btn:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12) !important;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.readonly-toggle-btn {
  border-radius: 4px !important;
  font-size: 11px !important;
  padding: 2px 8px !important;
  height: 24px !important;
  min-width: 60px !important;
  transition: all 0.2s ease !important;
}

.readonly-toggle-btn.readonly-active {
  background: var(--im-accent-soft) !important;
  border-color: var(--im-border) !important;
  color: var(--im-accent-ink) !important;
}

.readonly-toggle-btn:not(.readonly-active) {
  background: var(--im-warn-soft) !important;
  border-color: var(--im-border) !important;
  color: var(--im-warn) !important;
}

.readonly-toggle-btn:hover {
  opacity: 0.9 !important;
  box-shadow: none !important;
}

.response-body-header h4 {
  margin: 0;
  color: var(--im-text-primary);
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.response-body-header h4::before {
  content: '';
  width: 3px;
  height: 13px;
  background: var(--im-accent);
  border-radius: 1px;
}

.response-size {
  font-size: 11.5px;
  font-family: var(--im-font-mono);
  color: var(--im-text-secondary);
  background: var(--im-bg-surface);
  padding: 2px 10px;
  border-radius: var(--im-radius-pill);
  border: 1px solid var(--im-border);
  font-weight: 500;
}

.response-body-content {
  background: var(--im-bg-surface);
  margin: 12px;
  border-radius: var(--im-radius-sm);
  border: 1px solid var(--im-border);
  box-shadow: none;
}

.collapse-btn {
  color: var(--im-text-secondary) !important;
  border: none !important;
  box-shadow: none !important;
  padding: 4px !important;
  min-width: 24px !important;
  height: 24px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: all 0.2s ease !important;
}

.collapse-btn:hover {
  background: rgba(24, 144, 255, 0.1) !important;
  color: #0050b3 !important;
}

.headers-container,
.error-container {
  overflow: hidden;
  padding: 0;
  border: 1px solid #dce4ef;
  border-radius: 8px;
  background: #ffffff;
  max-height: 300px;
  overflow-y: auto;
}

.headers-container pre,
.error-container pre {
  margin: 0;
  padding: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.response-headers-table {
  width: 100%;
  border-spacing: 0;
  border-collapse: collapse;
  table-layout: fixed;
  color: #53657d;
  font-family: var(--im-font-mono);
  font-size: 12px;
}

.response-headers-table th,
.response-headers-table td {
  padding: 8px 10px;
  border-bottom: 1px solid #edf1f6;
  text-align: left;
  vertical-align: top;
  line-height: 1.5;
  word-break: break-word;
}

.response-headers-table tr:last-child th,
.response-headers-table tr:last-child td {
  border-bottom: 0;
}

.response-headers-table th {
  width: 34%;
  background: #f8faff;
  color: #718198;
  font-weight: 600;
}

/* 代码编辑器输入样式 */
.code-editor-input {
  width: 100%;
}

.code-editor-input :deep(.ant-input) {
  font-family: var(--im-font-mono);
}

.code-preview-input {
  height: 36px;
  min-height: 36px;
  display: flex;
  align-items: center;
  padding: 0 6px 0 10px;
  border: 1px solid #dce4ef;
  border-radius: 6px;
  background: #ffffff;
  box-shadow: none;
  cursor: pointer;
}

.code-preview-input :deep(.ant-input) {
  height: 34px;
  min-height: 0;
  padding: 0 7px;
  margin: 0;
  border: 0;
  border-radius: 0;
  background-color: transparent;
  color: #666;
  font-family: var(--im-font-mono);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.code-preview-input :deep(.ant-input):hover {
  border-color: transparent;
}

.code-preview-input :deep(.ant-input):focus {
  border-color: transparent;
  box-shadow: none;
  outline: none;
}

.code-preview-input :deep(.ant-input-suffix) {
  height: 100%;
  display: flex;
  align-items: center;
  padding-right: 0;
}

.code-preview-input :deep(.theme-button) {
  min-height: 28px;
  padding: 3px 9px;
  border-radius: 5px;
  font-size: 11px;
  line-height: 1;
}

/* 基本信息样式 */
.info-card {
  margin: 0 0 24px 0;
  margin-right: 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.content-row {
  margin: 0;
}

/* 主标签页样式 */
.main-tabs {
  margin-top: 16px;
}

.main-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 12px;
  background: #fff;
  border-radius: 6px;
  padding: 0 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f0f0;
}

.main-tabs :deep(.ant-tabs-nav::before) {
  border-bottom: 1px solid #f0f0f0;
}

.main-tabs :deep(.ant-tabs-tab) {
  padding: 8px 8px;
  font-weight: 500;
  font-size: 13px;
  color: #666;
  border: none;
  background: transparent;
  border-radius: 4px;
  margin-right: 0px;
  transition: all 0.2s ease;
}

.main-tabs :deep(.ant-tabs-tab:hover) {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.06);
}

.main-tabs :deep(.ant-tabs-tab-active) {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.1);
  font-weight: 600;
}

.main-tabs :deep(.ant-tabs-ink-bar) {
  background: var(--primary-color, #1890ff);
  height: 2px;
}

.main-tabs :deep(.ant-tabs-content-holder) {
  padding: 0;
}

.main-tabs :deep(.ant-tabs-tabpane) {
  padding: 0;
}

/* 标签页内容样式 */
.tab-content {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
}

.tab-icon {
  font-size: 13px;
  opacity: 0.8;
}

.main-tabs :deep(.ant-tabs-tab-active .tab-icon) {
  opacity: 1;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1890ff;
}

.title-icon {
  font-size: 16px;
}

.interface-info {
  padding: 8px 0;
}

.interface-info-table {
  width: 100%;
  table-layout: fixed;
  border: 1px solid #e1e8f2;
  border-radius: 8px;
  border-spacing: 0;
  border-collapse: separate;
  overflow: hidden;
  background: #ffffff;
  color: #34445a;
  font-size: 13px;
}

.interface-info-table th,
.interface-info-table td {
  height: 40px;
  padding: 8px 12px;
  border-bottom: 1px solid #edf1f6;
  text-align: left;
  vertical-align: middle;
}

.interface-info-table tr:last-child th,
.interface-info-table tr:last-child td {
  border-bottom: 0;
}

.interface-info-table th {
  width: 12%;
  background: #f8faff;
  color: #8491a2;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.interface-info-table td {
  width: 38%;
  font-weight: 500;
  word-break: break-word;
}

.interface-info-table th:not(:first-child) {
  border-left: 1px solid #edf1f6;
}

.interface-info-table :deep(.ant-tag) {
  margin: 0;
}

.interface-info-table .url-text {
  display: inline-block;
  max-width: 100%;
  padding: 3px 6px;
  border: 1px solid #dce8f7;
  border-radius: 4px;
  background: #f7fbff;
  color: #397ed7;
  font-size: 12px;
}

.interface-info-table .value-path-text {
  padding: 2px 5px;
  border-color: #f1d7aa;
  border-radius: 4px;
  background: #fffaf1;
}

.info-value {
  font-weight: 500;
  color: #333;
}

.url-text {
  background: linear-gradient(135deg, #e6f7ff 0%, #f0f9ff 100%);
  padding: 6px 12px;
  border-radius: 6px;
  font-family: var(--im-font-mono);
  font-size: 13px;
  color: #1890ff;
  word-break: break-all;
  border: 1px solid #d6e4ff;
}

.description-text {
  color: #666;
  line-height: 1.5;
}

.method-tag,
.post-type-tag,
.status-tag {
  font-weight: 500;
  border-radius: 6px;
  padding: 2px 8px;
}

.post-type-tag,
.value-path-text,
.value-path-badge {
  font-family: var(--im-font-mono);
}

.time-text {
  color: #999;
  font-size: 13px;
}

.timeout-text {
  color: #1890ff;
  font-size: 13px;
  font-weight: 500;
}

.value-path-text {
  background: linear-gradient(135deg, #fff7e6 0%, #fffbe6 100%);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: var(--im-font-mono);
  font-size: 11px;
  color: #fa8c16;
  word-break: break-all;
  border: 1px solid #ffd591;
  font-weight: 500;
}


:deep(.ant-descriptions-item-label) {
  font-weight: 500;
  color: #666;
  background: #fafafa;
  padding: 8px 12px;
  border-radius: 6px;
  margin-right: 12px;
  min-width: 80px;
}

:deep(.ant-descriptions-item-content) {
  color: #333;
  padding: 8px 0;
}

:deep(.ant-descriptions-item) {
  margin-bottom: 8px;
  padding: 4px 0;
}

/* 执行记录相关样式 */
.section-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}

.section-actions :deep(.ant-input-search) {
  width: 200px;
}

.execution-records-container {
  margin-top: 16px;
}

.execution-records-table {
  margin-top: 16px;
}

.execution-records-table :deep(.ant-table-thead > tr > th) {
  background: #fafafa;
  font-weight: 600;
  font-size: 12px;
  padding: 7px 10px;
  line-height: 18px;
}

.execution-records-table :deep(.ant-table-tbody > tr > td) {
  font-size: 12px;
  padding: 6px 10px;
  line-height: 18px;
}

.text-muted {
  color: #999;
}

.no-records {
  text-align: center;
  padding: 40px 0;
}

/* 执行记录详情弹窗样式 */
.record-detail-modal :deep(.ant-modal-header) {
  min-height: 62px;
  padding: 0 22px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e7edf5;
  background: #ffffff;
}

.record-detail-modal :deep(.ant-modal-content) {
  overflow: hidden;
  border: 1px solid #e1e8f2;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 20px 54px rgba(32, 58, 95, 0.18);
}

.record-detail-modal :deep(.ant-modal-close) {
  top: 20px;
  color: #8b98a8;
}

.record-detail-modal :deep(.ant-modal-body) {
  padding: 20px 22px 0;
}

.record-detail-modal :deep(.ant-modal-footer) {
  margin-top: 0;
  padding: 16px 22px 20px;
  border-top: 1px solid #edf1f6;
}

.record-modal-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #34445a;
  font-size: 16px;
  font-weight: 650;
}

.record-modal-title :deep(.anticon) {
  color: var(--primary-color);
  font-size: 16px;
}

.modal-footer-content {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.record-detail-content {
  max-height: calc(80vh - 150px);
  overflow-y: auto;
  padding-right: 2px;
}

.record-summary {
  padding: 8px 12px 2px;
  border: 1px solid color-mix(in srgb, var(--primary-color) 16%, #dfe7f2);
  border-radius: 8px;
  background: color-mix(in srgb, var(--primary-color) 4%, white);
}

.record-summary :deep(.ant-descriptions-row > th),
.record-summary :deep(.ant-descriptions-row > td) {
  padding-bottom: 7px;
}

.record-summary :deep(.ant-descriptions-item-container) {
  align-items: center;
}

.record-summary :deep(.ant-descriptions-item-label) {
  color: #8491a2;
  font-size: 12px;
  font-weight: 600;
  min-width: 72px;
  margin-inline-end: 10px;
}

.record-summary :deep(.ant-descriptions-item-content) {
  color: #34445a;
  font-size: 13px;
  font-weight: 500;
}

.record-summary :deep(.ant-tag) {
  margin: 0;
  border-radius: 4px;
  font-weight: 600;
}

.record-summary-table {
  width: 100%;
  border: 1px solid #e1e8f2;
  border-radius: 8px;
  border-spacing: 0;
  border-collapse: separate;
  overflow: hidden;
  background: #ffffff;
  color: #34445a;
  font-size: 13px;
}

.record-summary-table th,
.record-summary-table td {
  height: 38px;
  padding: 7px 10px;
  border-bottom: 1px solid #edf1f6;
  text-align: left;
  vertical-align: middle;
}

.record-summary-table tr:last-child th,
.record-summary-table tr:last-child td {
  border-bottom: 0;
}

.record-summary-table th {
  width: 13%;
  background: #f8faff;
  color: #8491a2;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.record-summary-table td {
  width: 37%;
  font-weight: 500;
  word-break: break-word;
}

.record-summary-table th:not(:first-child) {
  border-left: 1px solid #edf1f6;
}

.record-summary-table :deep(.ant-tag) {
  margin: 0;
  border-radius: 4px;
  font-weight: 600;
}

.detail-tabs {
  margin-top: 18px;
}

.detail-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 0;
}

.detail-tabs :deep(.ant-tabs-tab) {
  padding: 9px 2px;
  color: #718198;
  font-size: 13px;
}

.detail-tabs :deep(.ant-tabs-tab + .ant-tabs-tab) {
  margin-left: 28px;
}

.detail-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: var(--primary-color);
  font-weight: 650;
}

.detail-tabs :deep(.ant-tabs-ink-bar) {
  height: 2px;
  border-radius: 2px;
  background: var(--primary-color);
}

.detail-content {
  padding: 18px 0 2px;
}

.param-section {
  margin-bottom: 16px;
}

.param-section h4 {
  margin-bottom: 8px;
  color: var(--primary-color);
  font-weight: 600;
  font-size: 13px;
}

.no-content {
  text-align: center;
  padding: 40px 0;
}

.error-message {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  padding: 12px;
  color: #ff4d4f;
  font-size: 13px;
  line-height: 1.5;
  word-break: break-word;
}

/* 查看详情按钮样式 */
.detail-btn {
  border-radius: 4px;
  transition: all 0.2s ease;
  font-size: 12px;
  padding: 4px 8px;
  height: auto;
  min-width: 80px;
}

.detail-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.detail-btn :deep(.anticon) {
  font-size: 12px;
  margin-right: 4px;
}

/* 编辑按钮样式 */
.edit-btn.theme-button.theme-button--secondary {
  border-radius: 5px !important;
  transition: all 0.2s ease !important;
  width: 28px !important;
  min-width: 28px !important;
  height: 28px !important;
  padding: 0 !important;
  background: #ffffff !important;
  border: 1px solid #dce4ef !important;
  color: #60738b !important;
  backdrop-filter: none !important;
}

.edit-btn.theme-button.theme-button--secondary:hover:not(.theme-button--disabled) {
  transform: none !important;
  box-shadow: none !important;
  background: #f5f9ff !important;
  border-color: #b8d5f5 !important;
  color: var(--primary-color, #397ed7) !important;
}

.edit-btn.theme-button.theme-button--secondary:active,
.edit-btn.theme-button.theme-button--secondary:focus,
.edit-btn.theme-button.theme-button--secondary:focus-visible {
  transform: translateY(0) !important;
  box-shadow: 0 0 0 2px rgba(3, 105, 161, 0.2) !important;
  background: #f5f9ff !important;
  border-color: #b8d5f5 !important;
  color: var(--primary-color, #397ed7) !important;
  outline: none !important;
}

.edit-btn :deep(.theme-button__icon) {
  font-size: 13px !important;
  margin: 0 !important;
}

/* 执行记录参数显示样式 */
.record-params-container {
  padding: 14px;
  border: 1px solid #e5ebf3;
  border-radius: 8px;
  background: #fafcff;
}

.record-param-row {
  margin-bottom: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #edf1f6;
}

.record-param-row:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.record-param-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
  font-size: 12px;
  color: #53657d;
  padding-top: 4px;
}

.record-param-value {
  width: 100%;
}

.readonly-input {
  background: #ffffff !important;
  border: 1px solid #dce4ef !important;
  border-radius: 6px;
  color: #53657d !important;
  font-size: 13px;
  cursor: default;
}

.readonly-input:hover,
.readonly-input:focus {
  border-color: #d9d9d9 !important;
  box-shadow: none !important;
}

.readonly-input :deep(.ant-input) {
  background: #fff !important;
  color: #595959 !important;
  cursor: default;
}

.code-value-display {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  overflow: hidden;
}

/* 执行记录响应体样式 */
.extracted-value-section-record {
  margin-bottom: 16px;
  background: linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%);
  border: 2px solid #52c41a;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.15);
  overflow: hidden;
  position: relative;
}

.extracted-value-section-record::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #52c41a 0%, #73d13d 50%, #52c41a 100%);
}

.extracted-value-header-record {
  padding: 16px 16px 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.extracted-value-header-record h4 {
  margin: 0;
  color: #389e0d;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.value-path-badge {
  background: rgba(255, 255, 255, 0.9);
  color: #52c41a;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #b7eb8f;
  font-family: var(--im-font-mono);
  letter-spacing: 0.5px;
}

.extracted-value-header-record h4::before {
  content: '✨';
  font-size: 15px;
}

.extracted-value-content-record {
  background: #fff;
  margin: 0 12px 12px 12px;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

.response-body-record {
  margin-top: 16px;
  background: var(--im-bg-subtle);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  box-shadow: none;
  overflow: hidden;
  position: relative;
}

.response-body-record::before {
  content: none;
}

.response-body-header-record {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: transparent;
  border-bottom: 1px solid var(--im-border);
  transition: background-color 0.2s ease;
}

.response-body-header-record.clickable {
  cursor: pointer;
}

.response-body-header-record.clickable:hover {
  background: var(--im-bg-hover);
}

.response-header-right-record {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.response-body-header-record h4 {
  margin: 0;
  color: var(--im-text-primary);
  font-size: 13.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.response-body-header-record h4::before {
  content: '';
  width: 3px;
  height: 13px;
  background: var(--im-accent);
  border-radius: 1px;
}

.response-size-record {
  font-size: 11.5px;
  font-family: var(--im-font-mono);
  color: var(--im-text-secondary);
  background: var(--im-bg-surface);
  padding: 2px 10px;
  border-radius: var(--im-radius-pill);
  border: 1px solid var(--im-border);
  font-weight: 500;
}

.response-body-content-record {
  background: var(--im-bg-surface);
  margin: 12px;
  border-radius: var(--im-radius-sm);
  border: 1px solid var(--im-border);
  box-shadow: none;
}

.collapse-btn-record {
  color: #1890ff !important;
  border: 1px solid #91d5ff !important;
  background: rgba(255, 255, 255, 0.8) !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  padding: 4px 12px !important;
  min-width: 60px !important;
  height: 28px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 4px !important;
  border-radius: 4px !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  transition: all 0.2s ease !important;
}

.collapse-btn-record:hover {
  background: rgba(24, 144, 255, 0.1) !important;
  color: #0050b3 !important;
  border-color: #40a9ff !important;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.2) !important;
}

/* 弹窗底部按钮样式 */
.modal-footer-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 8px 0;
}

.fill-params-btn {
  min-width: 160px;
  height: 36px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.fill-params-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--shadow-color, rgba(24, 144, 255, 0.3));
}

.close-btn {
  min-width: 100px;
  height: 36px;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.close-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 执行结果响应区：采用单层双主题代码面板 */
.extracted-value-section,
.response-body,
.record-detail-modal .extracted-value-section-record,
.record-detail-modal .response-body-record {
  position: static;
  overflow: hidden;
  margin: 12px 0 0;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  background: var(--im-bg-surface);
  box-shadow: none;
}

.extracted-value-section,
.record-detail-modal .extracted-value-section-record {
  margin-bottom: 12px;
}

.extracted-value-section::before,
.response-body::before,
.record-detail-modal .extracted-value-section-record::before,
.record-detail-modal .response-body-record::before {
  display: none;
}

.extracted-value-header,
.response-body-header,
.record-detail-modal .extracted-value-header-record,
.record-detail-modal .response-body-header-record {
  min-height: 40px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-subtle);
}

.response-body-header.clickable:hover,
.record-detail-modal .response-body-header-record.clickable:hover {
  background: var(--im-bg-hover);
}

.extracted-value-header h4,
.response-body-header h4,
.record-detail-modal .extracted-value-header-record h4,
.record-detail-modal .response-body-header-record h4 {
  color: var(--im-text-primary);
  font-family: var(--im-font-display);
  font-size: 13px;
  font-weight: 700;
}

.extracted-value-header h4::before,
.response-body-header h4::before,
.record-detail-modal .extracted-value-header-record h4::before,
.record-detail-modal .response-body-header-record h4::before {
  display: none;
}

.response-header-right,
.record-detail-modal .response-header-right-record {
  gap: 8px;
  flex-wrap: wrap;
}

.response-size,
.record-detail-modal .value-path-badge,
.record-detail-modal .response-size-record {
  padding: 2px 8px;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-xs);
  background: var(--im-bg-surface);
  color: var(--im-text-secondary);
  font-family: var(--im-font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0;
}

.response-body-content,
.extracted-value-content,
.record-detail-modal .extracted-value-content-record,
.record-detail-modal .response-body-content-record {
  margin: 0;
  border: 0;
  border-radius: 0;
  background: var(--im-bg-surface);
  box-shadow: none;
}

.response-body-content :deep(.code-editor-container),
.extracted-value-content :deep(.code-editor-container),
.record-detail-modal .extracted-value-content-record :deep(.code-editor-container),
.record-detail-modal .response-body-content-record :deep(.code-editor-container) {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.response-body .action-buttons,
.extracted-value-section .action-buttons,
.record-detail-modal .action-buttons {
  gap: 6px;
}

.response-body .readonly-toggle-btn,
.response-body .copy-btn,
.extracted-value-section .readonly-toggle-btn,
.extracted-value-section .copy-btn,
.record-detail-modal .readonly-toggle-btn,
.record-detail-modal .copy-btn {
  min-width: auto !important;
  height: 26px !important;
  padding: 2px 9px !important;
  border-radius: var(--im-radius-xs) !important;
  font-size: 11.5px !important;
  line-height: 1 !important;
  box-shadow: none !important;
  transform: none !important;
}

.response-body .readonly-toggle-btn.readonly-active,
.extracted-value-section .readonly-toggle-btn.readonly-active,
.record-detail-modal .readonly-toggle-btn.readonly-active {
  border-color: var(--im-accent) !important;
  background: var(--im-accent-soft) !important;
  color: var(--im-accent) !important;
}

.response-body .readonly-toggle-btn:not(.readonly-active),
.extracted-value-section .readonly-toggle-btn:not(.readonly-active),
.response-body .copy-btn,
.extracted-value-section .copy-btn,
.record-detail-modal .readonly-toggle-btn:not(.readonly-active),
.record-detail-modal .copy-btn {
  border-color: var(--im-border) !important;
  background: var(--im-bg-surface) !important;
  color: var(--im-text-secondary) !important;
}

.response-body .copy-btn:hover,
.extracted-value-section .copy-btn:hover,
.response-body .readonly-toggle-btn:hover,
.extracted-value-section .readonly-toggle-btn:hover,
.record-detail-modal .copy-btn:hover,
.record-detail-modal .readonly-toggle-btn:hover {
  border-color: var(--im-accent) !important;
  background: var(--im-accent-soft) !important;
  color: var(--im-accent) !important;
}
</style>

<style scoped>
/* 双主题统一覆盖层（Swiss / Google Material 3） */
:root[data-theme='google'] .header-content {
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--im-border);
  border-radius: 0;
  box-shadow: none;
  padding: 4px 2px 16px;
}

:root[data-theme='google'] .header-icon {
  width: 40px;
  height: 40px;
  background: #E8F0FE;
  border-radius: 50%;
}

:root[data-theme='google'] .header-icon :deep(.anticon) {
  color: #0B57D0;
  font-size: 18px;
}

:root[data-theme='google'] .info-card {
  background: #FFFFFF;
  border: 1px solid #E1E3E1;
  border-radius: 16px;
  box-shadow: none;
}

:root[data-theme='google'] .info-card :deep(.ant-card-head) {
  border-bottom: none;
  padding: 6px 20px 0;
}

:root[data-theme='google'] .info-card :deep(.ant-card-body) {
  padding: 8px 20px 18px;
}

.header-title {
  font-family: var(--im-font-display);
  color: var(--im-text-primary);
}

.header-subtitle {
  color: var(--im-text-secondary);
}

.info-card {
  margin: 0 0 16px 0;
  background: var(--im-bg-surface);
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-lg);
  box-shadow: var(--im-shadow-sm);
}

.card-title {
  color: var(--im-text-primary);
  font-family: var(--im-font-display);
}

.main-tabs :deep(.ant-tabs-nav) {
  background: var(--im-bg-surface);
  border-radius: var(--im-radius-md);
  border: 1px solid var(--im-border);
  box-shadow: none;
}

.main-tabs :deep(.ant-tabs-tab) {
  color: var(--im-text-secondary);
}

.main-tabs :deep(.ant-tabs-tab:hover),
.main-tabs :deep(.ant-tabs-tab-active) {
  color: var(--im-accent);
  background: var(--im-accent-soft);
}

.main-tabs :deep(.ant-tabs-ink-bar) {
  background: var(--im-accent);
}

.interface-info {
  padding: 4px 0 0;
}

.interface-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  background: var(--im-bg-surface);
}

.interface-info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 46px;
  padding: 7px 14px;
  border-right: 1px solid var(--im-border);
  border-bottom: 1px solid var(--im-border);
  background: var(--im-bg-surface);
  box-shadow: none;
}

.interface-info-item--wide {
  grid-column: 1 / -1;
  min-height: 44px;
}

.interface-info-item dt {
  flex: 0 0 84px;
  margin: 0;
  color: var(--im-text-muted);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.interface-info-item dd {
  flex: 1;
  min-width: 0;
  margin: 0;
  color: var(--im-text-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}

.interface-info-item .info-value {
  color: var(--im-text-primary);
  font-size: 14px;
}

.interface-info-grid :deep(.ant-tag) {
  margin: 0;
  padding: 2px 8px;
  border-radius: var(--im-radius-pill);
  font-weight: 600;
}

.interface-info-grid .url-text {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  padding: 5px 10px;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-xs);
  background: var(--im-bg-subtle);
  color: var(--im-info);
  font-family: var(--im-font-sans);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  white-space: nowrap;
}

.interface-info-grid .description-text,
.interface-info-grid .time-text {
  color: var(--im-text-secondary);
  font-weight: 500;
}

.interface-info-grid .value-path-text {
  display: inline-block;
  padding: 2px 8px;
  border: 1px solid color-mix(in srgb, var(--im-warn) 28%, transparent);
  border-radius: var(--im-radius-xs);
  background: var(--im-warn-soft);
  color: var(--im-warn);
  font-family: var(--im-font-sans);
  font-size: 12.5px;
  font-weight: 500;
}

.timeout-text {
  color: var(--im-accent);
  font-family: var(--im-font-sans);
  font-variant-numeric: tabular-nums;
}

.remark-control :deep(textarea.ant-input),
:deep(textarea.remark-textarea),
.remark-textarea :deep(textarea.ant-input) {
  display: block;
  min-height: 58px !important;
  padding: 8px 0 28px !important;
  border: 1px solid var(--im-border) !important;
  border-radius: var(--im-radius-sm) !important;
  background: var(--im-bg-surface) !important;
  box-shadow: none !important;
  color: var(--im-text-primary);
  line-height: 1.5;
}

.remark-control :deep(.ant-input-textarea),
.remark-control :deep(.ant-input-textarea-show-count),
.remark-control :deep(.ant-input-textarea-affix-wrapper) {
  display: block;
  overflow: hidden;
  border: 1px solid var(--im-border) !important;
  border-radius: var(--im-radius-sm) !important;
  background: var(--im-bg-surface) !important;
  box-shadow: none !important;
}

.remark-control :deep(.ant-input-textarea textarea.ant-input) {
  border: 0 !important;
  border-radius: 0 !important;
  min-height: 66px !important;
  padding: 10px 12px 28px !important;
  background: var(--im-bg-surface) !important;
  box-shadow: none !important;
}

.remark-control :deep(textarea) {
  padding-top: 6px !important;
  padding-left: 0 !important;
  text-indent: 6px !important;
}

.remark-control :deep(.ant-input-textarea-show-count::after) {
  right: 12px;
  bottom: 7px;
  color: var(--im-text-muted);
  font-size: 12px;
}

.remark-control :deep(.ant-input-textarea:hover),
.remark-control :deep(.ant-input-textarea-show-count:hover),
.remark-control :deep(.ant-input-textarea-affix-wrapper:hover),
.remark-control :deep(textarea.ant-input:hover) {
  border-color: var(--im-border-strong) !important;
}

.remark-control :deep(.ant-input-textarea:focus-within),
.remark-control :deep(.ant-input-textarea-show-count:focus-within),
.remark-control :deep(.ant-input-textarea-affix-wrapper:focus-within),
.remark-control :deep(textarea.ant-input:focus) {
  border-color: var(--im-accent) !important;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--im-accent) 14%, transparent) !important;
}

.execution-records-table :deep(.ant-table-container) {
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  overflow: hidden;
}

.execution-records-table :deep(.ant-table-thead > tr > th) {
  padding: 7px 10px;
  color: var(--im-text-secondary);
  background: var(--im-bg-subtle);
  font-size: 11.5px;
  line-height: 16px;
}

.execution-records-table :deep(.ant-table-tbody > tr > td) {
  padding: 6px 10px;
  color: var(--im-text-primary);
  font-size: 12.5px;
  line-height: 18px;
}

.execution-records-table :deep(.ant-table-tbody > tr .ant-tag) {
  min-height: 18px;
  padding: 0 7px;
  border-radius: var(--im-radius-pill);
  font-size: 11px;
  line-height: 16px;
}

.execution-records-table :deep(.ant-pagination) {
  margin: 12px 0 0;
}

.response-headers-table {
  font-family: var(--im-font-sans);
  font-variant-numeric: tabular-nums;
  color: var(--im-text-secondary);
}

.response-headers-table th,
.response-headers-table td,
.record-summary-table th,
.record-summary-table td {
  padding: 6px 8px;
  font-size: 12px;
  line-height: 18px;
}

.record-detail-modal .record-modal-title {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--im-text-primary);
  font-family: var(--im-font-display);
  font-size: 16px;
  font-weight: 700;
}

.record-detail-modal .record-modal-title :deep(.anticon) {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: var(--im-radius-sm);
  background: var(--im-accent-soft);
  color: var(--im-accent);
  font-size: 14px;
}

.record-detail-modal .record-summary-table {
  overflow: hidden;
  border: 1px solid var(--im-border);
  border-radius: var(--im-radius-md);
  background: var(--im-bg-surface);
  color: var(--im-text-primary);
}

.record-detail-modal .record-summary-table th,
.record-detail-modal .record-summary-table td {
  height: 42px;
  padding: 9px 13px;
  border-bottom: 1px solid var(--im-border);
  font-size: 12.5px;
}

.record-detail-modal .record-summary-table th {
  width: 14%;
  background: var(--im-bg-subtle);
  color: var(--im-text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.record-detail-modal .record-summary-table td {
  color: var(--im-text-primary);
  font-weight: 600;
}

.record-detail-modal .record-summary-table th:not(:first-child) {
  border-left: 1px solid var(--im-border);
}

.record-detail-modal .record-summary-table :deep(.ant-tag) {
  min-width: 48px;
  margin: 0;
  padding-inline: 8px;
  border-radius: var(--im-radius-pill);
  text-align: center;
}

.record-detail-modal .modal-footer-content {
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.header-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 2px;
}

.header-title-row .header-title {
  margin: 0;
}

.env-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 11px;
  border-radius: var(--im-radius-pill);
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.02em;
  white-space: nowrap;
  vertical-align: middle;
}

.env-badge--header {
  padding: 3px 12px;
  font-size: 12.5px;
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 0 4px;
  margin-top: 20px;
  border-top: 1px solid var(--im-border);
}

.execution-actions {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

.execution-action-divider {
  width: 1px;
  height: 18px;
  margin: 0 2px;
  background: var(--im-border-strong);
  flex-shrink: 0;
}

.env-badge.is-prod {
  background: #D93025;
  color: #FFFFFF;
  box-shadow: 0 2px 8px rgba(217, 48, 37, 0.28);
}

.env-badge.is-test {
  background: #1A73E8;
  color: #FFFFFF;
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.22);
}

.env-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #FFFFFF;
  flex-shrink: 0;
}

.env-badge.is-prod .env-badge-dot {
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.32);
  animation: env-prod-pulse 1.8s ease-in-out infinite;
}

.env-badge.env-badge--action {
  height: 30px;
  padding: 0 12px;
  font-size: 12.5px;
  box-shadow: none;
}

.env-badge.env-badge--action.is-prod {
  background: #FCE8E6;
  color: #B3261E;
  border: 1px solid #F2B8B5;
  box-shadow: none;
}

.env-badge.env-badge--action.is-prod .env-badge-dot {
  background: #D93025;
  box-shadow: 0 0 0 3px rgba(217, 48, 37, 0.18);
}

.env-badge.env-badge--action.is-test {
  background: #E8F0FE;
  color: #0B57D0;
  border: 1px solid #A8C7FA;
  box-shadow: none;
}

.env-badge.env-badge--action.is-test .env-badge-dot {
  background: #1A73E8;
}

@keyframes env-prod-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.22);
    opacity: 0.78;
  }
}

.interface-info-item--env.is-prod {
  background: #FEF2F2;
  box-shadow: inset 3px 0 0 #D93025;
}

.interface-info-item--env.is-prod dt {
  color: #B91C1C;
}

.interface-info-item--env.is-test {
  background: #EFF6FF;
  box-shadow: inset 3px 0 0 #1A73E8;
}

.interface-info-item--env.is-test dt {
  color: #1D4ED8;
}

@media (max-width: 720px) {
  .interface-info-grid { grid-template-columns: 1fr; }
  .interface-info-item--wide { grid-column: auto; }
}
</style>
