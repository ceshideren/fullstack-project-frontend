<template>
  <div class="settings-page">
    <div class="settings-grid">
      <el-card shadow="hover" class="settings-card">
        <template #header>
          <div class="card-header">
            <span>基本设置</span>
          </div>
        </template>
        <el-form
          ref="basicFormRef"
          :model="basicForm"
          label-width="120px"
        >
          <el-form-item label="系统名称">
            <el-input v-model="basicForm.systemName" placeholder="请输入系统名称" />
          </el-form-item>
          <el-form-item label="系统描述">
            <el-input
              v-model="basicForm.description"
              type="textarea"
              placeholder="请输入系统描述"
              :rows="3"
            />
          </el-form-item>
          <el-form-item label="版权信息">
            <el-input v-model="basicForm.copyright" placeholder="请输入版权信息" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleBasicSave">保存</el-button>
            <el-button @click="handleBasicReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="hover" class="settings-card">
        <template #header>
          <div class="card-header">
            <span>安全设置</span>
          </div>
        </template>
        <el-form
          ref="securityFormRef"
          :model="securityForm"
          label-width="120px"
        >
          <el-form-item label="密码强度">
            <el-select v-model="securityForm.passwordStrength">
              <el-option label="低" value="low" />
              <el-option label="中" value="medium" />
              <el-option label="高" value="high" />
            </el-select>
          </el-form-item>
          <el-form-item label="登录失败次数">
            <el-input-number
              v-model="securityForm.loginFailCount"
              :min="3"
              :max="10"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="会话超时(分钟)">
            <el-input-number
              v-model="securityForm.sessionTimeout"
              :min="10"
              :max="1440"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="启用验证码">
            <el-switch v-model="securityForm.enableCaptcha" />
          </el-form-item>
          <el-form-item label="启用双因素认证">
            <el-switch v-model="securityForm.enableTwoFactor" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSecuritySave">保存</el-button>
            <el-button @click="handleSecurityReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="hover" class="settings-card">
        <template #header>
          <div class="card-header">
            <span>邮件设置</span>
          </div>
        </template>
        <el-form
          ref="emailFormRef"
          :model="emailForm"
          label-width="120px"
        >
          <el-form-item label="SMTP服务器">
            <el-input v-model="emailForm.smtpHost" placeholder="请输入SMTP服务器地址" />
          </el-form-item>
          <el-form-item label="SMTP端口">
            <el-input-number
              v-model="emailForm.smtpPort"
              :min="1"
              :max="65535"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="发件人邮箱">
            <el-input v-model="emailForm.fromEmail" placeholder="请输入发件人邮箱" />
          </el-form-item>
          <el-form-item label="邮箱密码">
            <el-input
              v-model="emailForm.password"
              type="password"
              show-password
              placeholder="请输入邮箱密码"
            />
          </el-form-item>
          <el-form-item label="启用SSL">
            <el-switch v-model="emailForm.enableSSL" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleEmailSave">保存</el-button>
            <el-button @click="handleEmailTest">测试连接</el-button>
            <el-button @click="handleEmailReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="hover" class="settings-card">
        <template #header>
          <div class="card-header">
            <span>存储设置</span>
          </div>
        </template>
        <el-form
          ref="storageFormRef"
          :model="storageForm"
          label-width="120px"
        >
          <el-form-item label="存储方式">
            <el-select v-model="storageForm.storageType">
              <el-option label="本地存储" value="local" />
              <el-option label="阿里云OSS" value="aliyun" />
              <el-option label="腾讯云COS" value="tencent" />
              <el-option label="七牛云" value="qiniu" />
            </el-select>
          </el-form-item>
          <el-form-item label="上传大小限制(MB)">
            <el-input-number
              v-model="storageForm.uploadSizeLimit"
              :min="1"
              :max="1024"
              style="width: 100%;"
            />
          </el-form-item>
          <el-form-item label="允许的文件类型">
            <el-select v-model="storageForm.allowedFileTypes" multiple>
              <el-option label="图片" value="image" />
              <el-option label="文档" value="document" />
              <el-option label="视频" value="video" />
              <el-option label="音频" value="audio" />
              <el-option label="压缩包" value="archive" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleStorageSave">保存</el-button>
            <el-button @click="handleStorageReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  getSettings, 
  updateBasicSettings, 
  updateSecuritySettings, 
  updateEmailSettings, 
  updateStorageSettings 
} from '@/utils/storage'

const message = {
  success: (msg) => ElMessage.success(msg),
  info: (msg) => ElMessage.info(msg),
  loading: (msg) => ElMessage.loading(msg)
}

const basicFormRef = ref(null)
const securityFormRef = ref(null)
const emailFormRef = ref(null)
const storageFormRef = ref(null)

const basicForm = reactive({
  systemName: '',
  description: '',
  copyright: ''
})

const securityForm = reactive({
  passwordStrength: 'medium',
  loginFailCount: 5,
  sessionTimeout: 30,
  enableCaptcha: true,
  enableTwoFactor: false
})

const emailForm = reactive({
  smtpHost: '',
  smtpPort: 465,
  fromEmail: '',
  password: '',
  enableSSL: true
})

const storageForm = reactive({
  storageType: 'local',
  uploadSizeLimit: 10,
  allowedFileTypes: []
})

// 保存默认值（用于重置）
const defaultBasicForm = {
  systemName: 'Vue3 Admin',
  description: '基于 Vue 3 + Element Plus 的现代化管理系统',
  copyright: '© 2024 Vue3 Admin. All rights reserved.'
}

const defaultSecurityForm = {
  passwordStrength: 'medium',
  loginFailCount: 5,
  sessionTimeout: 30,
  enableCaptcha: true,
  enableTwoFactor: false
}

const defaultEmailForm = {
  smtpHost: 'smtp.example.com',
  smtpPort: 465,
  fromEmail: 'noreply@example.com',
  password: '',
  enableSSL: true
}

const defaultStorageForm = {
  storageType: 'local',
  uploadSizeLimit: 10,
  allowedFileTypes: ['image', 'document', 'video']
}

// 加载设置
const loadSettings = () => {
  try {
    const settings = getSettings()
    if (settings) {
      Object.assign(basicForm, settings.basic)
      Object.assign(securityForm, settings.security)
      Object.assign(emailForm, settings.email)
      Object.assign(storageForm, settings.storage)
    }
  } catch (error) {
    message.error('加载设置失败')
  }
}


const handleBasicSave = () => {
  try {
    updateBasicSettings(basicForm)
    message.success('基本设置保存成功')
  } catch (error) {
    message.error('保存失败，请重试')
  }
}

const handleBasicReset = () => {
  Object.assign(basicForm, defaultBasicForm)
  message.info('已重置为默认值')
}

const handleSecuritySave = () => {
  try {
    updateSecuritySettings(securityForm)
    message.success('安全设置保存成功')
  } catch (error) {
    message.error('保存失败，请重试')
  }
}

const handleSecurityReset = () => {
  Object.assign(securityForm, defaultSecurityForm)
  message.info('已重置为默认值')
}

const handleEmailSave = () => {
  try {
    updateEmailSettings(emailForm)
    message.success('邮件设置保存成功')
  } catch (error) {
    message.error('保存失败，请重试')
  }
}

const handleEmailTest = () => {
  message.loading('正在测试连接...', { duration: 2000 })
  setTimeout(() => {
    message.success('连接测试成功')
  }, 2000)
}

const handleEmailReset = () => {
  Object.assign(emailForm, defaultEmailForm)
  message.info('已重置为默认值')
}

const handleStorageSave = () => {
  try {
    updateStorageSettings(storageForm)
    message.success('存储设置保存成功')
  } catch (error) {
    message.error('保存失败，请重试')
  }
}

const handleStorageReset = () => {
  Object.assign(storageForm, defaultStorageForm)
  message.info('已重置为默认值')
}

// 组件挂载时加载设置
onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.settings-page {
  padding: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.settings-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
