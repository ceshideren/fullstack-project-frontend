<template>
  <div class="forgot-password-container">
    <!-- 背景装饰层 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <!-- 忘记密码卡片 -->
    <el-card class="forgot-password-card" shadow="always">
      <div class="forgot-password-content">
        <!-- 左侧品牌区 -->
        <div class="brand-section">
          <div class="brand-logo">
            <el-icon :size="48" color="#409EFF">
              <Platform />
            </el-icon>
          </div>
          <h1 class="brand-title">Vue3 Admin System</h1>
          <p class="brand-subtitle">现代化的后台管理系统解决方案</p>
          
          <div class="feature-list">
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>安全的密码重置流程</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>邮箱验证确认身份</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>快速恢复账户访问</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>完善的安全保护机制</span>
            </div>
          </div>
        </div>

        <!-- 右侧表单区 -->
        <div class="form-section">
          <div class="form-header">
            <el-button
              type="text"
              class="back-button"
              @click="goBack"
            >
              <el-icon><ArrowLeft /></el-icon>
              返回登录
            </el-button>
            <h2>忘记密码</h2>
            <p>请按照步骤重置您的密码</p>
          </div>

          <!-- 步骤指示器 -->
          <el-steps :active="currentStep" finish-status="success" align-center class="reset-steps">
            <el-step title="验证身份" />
            <el-step title="重置密码" />
            <el-step title="完成" />
          </el-steps>

          <!-- 第一步：验证身份 -->
          <div v-if="currentStep === 0" class="step-content">
            <el-form
              ref="verifyFormRef"
              :model="verifyForm"
              :rules="verifyRules"
              size="large"
              @keyup.enter="handleVerify"
            >
              <el-form-item prop="email">
                <el-input
                  v-model="verifyForm.email"
                  placeholder="请输入注册邮箱"
                  clearable
                >
                  <template #prefix>
                    <el-icon><Message /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item prop="username">
                <el-input
                  v-model="verifyForm.username"
                  placeholder="请输入用户名"
                  clearable
                >
                  <template #prefix>
                    <el-icon><User /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  class="action-button"
                  :loading="loading"
                  @click="handleVerify"
                >
                  <span v-if="!loading">发送验证码</span>
                  <span v-else>发送中...</span>
                </el-button>
              </el-form-item>
            </el-form>

            <el-alert
              title="提示：输入用户名 admin 和邮箱 admin@example.com 进行测试"
              type="info"
              :closable="false"
              show-icon
              class="form-tips"
            />
          </div>

          <!-- 第二步：验证码和重置密码 -->
          <div v-if="currentStep === 1" class="step-content">
            <el-form
              ref="resetFormRef"
              :model="resetForm"
              :rules="resetRules"
              size="large"
              @keyup.enter="handleReset"
            >
              <el-form-item prop="code">
                <el-input
                  v-model="resetForm.code"
                  placeholder="请输入验证码"
                  clearable
                  maxlength="6"
                >
                  <template #prefix>
                    <el-icon><Key /></el-icon>
                  </template>
                  <template #suffix>
                    <el-button
                      type="text"
                      :disabled="countdown > 0"
                      @click="handleResendCode"
                    >
                      {{ countdown > 0 ? `${countdown}s 后重新发送` : '重新发送' }}
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item prop="newPassword">
                <el-input
                  v-model="resetForm.newPassword"
                  type="password"
                  placeholder="请输入新密码"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item prop="confirmPassword">
                <el-input
                  v-model="resetForm.confirmPassword"
                  type="password"
                  placeholder="请确认新密码"
                  show-password
                  clearable
                >
                  <template #prefix>
                    <el-icon><Lock /></el-icon>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  class="action-button"
                  :loading="loading"
                  @click="handleReset"
                >
                  <span v-if="!loading">重置密码</span>
                  <span v-else>重置中...</span>
                </el-button>
              </el-form-item>
            </el-form>

            <el-alert
              title="提示：验证码为 123456"
              type="info"
              :closable="false"
              show-icon
              class="form-tips"
            />
          </div>

          <!-- 第三步：完成 -->
          <div v-if="currentStep === 2" class="step-content success-content">
            <div class="success-icon">
              <el-icon :size="80" color="#67C23A">
                <SuccessFilled />
              </el-icon>
            </div>
            <h3>密码重置成功！</h3>
            <p>您的密码已成功重置，请使用新密码登录</p>
            <el-button
              type="primary"
              size="large"
              class="action-button"
              @click="goToLogin"
            >
              返回登录
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 页脚 -->
    <div class="forgot-password-footer">
      <el-text type="info" size="small">
        © 2024 Vue3 Admin System. All rights reserved.
      </el-text>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const currentStep = ref(0)
const loading = ref(false)
const countdown = ref(0)

const verifyFormRef = ref(null)
const resetFormRef = ref(null)

const verifyForm = reactive({
  email: '',
  username: ''
})

const resetForm = reactive({
  code: '',
  newPassword: '',
  confirmPassword: ''
})

const verifyRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ]
}

const resetRules = {
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码为 6 位数字', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== resetForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleVerify = async () => {
  try {
    await verifyFormRef.value?.validate()
    loading.value = true

    // 模拟发送验证码请求
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (verifyForm.username === 'admin' && verifyForm.email === 'admin@example.com') {
      ElMessage.success('验证码已发送到您的邮箱')
      currentStep.value = 1
      startCountdown()
    } else {
      ElMessage.error('用户名或邮箱不匹配')
    }
  } catch (error) {
    console.error('验证失败:', error)
  } finally {
    loading.value = false
  }
}

const handleReset = async () => {
  try {
    await resetFormRef.value?.validate()
    loading.value = true

    // 模拟重置密码请求
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (resetForm.code === '123456') {
      ElMessage.success('密码重置成功！')
      currentStep.value = 2
    } else {
      ElMessage.error('验证码错误')
    }
  } catch (error) {
    console.error('重置失败:', error)
  } finally {
    loading.value = false
  }
}

const handleResendCode = async () => {
  try {
    loading.value = true
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('验证码已重新发送')
    startCountdown()
  } finally {
    loading.value = false
  }
}

const startCountdown = () => {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const goBack = () => {
  router.push('/login')
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped lang="scss">
.forgot-password-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.bg-decoration {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;

  .circle {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    animation: float 20s infinite ease-in-out;
  }

  .circle-1 {
    width: 300px;
    height: 300px;
    top: -100px;
    left: -100px;
    animation-delay: 0s;
  }

  .circle-2 {
    width: 400px;
    height: 400px;
    bottom: -150px;
    right: -150px;
    animation-delay: -7s;
  }

  .circle-3 {
    width: 200px;
    height: 200px;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation-delay: -14s;
  }
}

.forgot-password-card {
  width: 100%;
  max-width: 1000px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  z-index: 1;

  :deep(.el-card__body) {
    padding: 0;
  }
}

.forgot-password-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 600px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.brand-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;

  @media (max-width: 768px) {
    padding: 40px 30px;
  }
}

.brand-logo {
  margin-bottom: 24px;
  animation: pulse 2s infinite;
}

.brand-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 12px;
  line-height: 1.2;
}

.brand-subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 40px;
}

.feature-list {
  width: 100%;
  max-width: 300px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  font-size: 14px;
  opacity: 0.95;

  span {
    text-align: left;
  }
}

.form-section {
  padding: 60px 50px;
  background: white;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    padding: 40px 30px;
  }
}

.form-header {
  margin-bottom: 40px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;

  .back-button {
    padding: 0;
    color: #909399;

    &:hover {
      color: #409EFF;
    }
  }

  h2 {
    font-size: 28px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  p {
    font-size: 14px;
    color: #909399;
  }
}

.reset-steps {
  margin-bottom: 40px;

  :deep(.el-steps) {
    background: transparent;
  }
}

.step-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.success-content {
  justify-content: center;
  align-items: center;
  text-align: center;

  .success-icon {
    margin-bottom: 24px;
    animation: scaleIn 0.5s ease-out;
  }

  h3 {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 12px;
  }

  p {
    font-size: 14px;
    color: #909399;
    margin-bottom: 32px;
  }
}

.action-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
}

.form-tips {
  margin-top: 20px;
}

.forgot-password-footer {
  position: absolute;
  bottom: 20px;
  text-align: center;
  color: white;
  z-index: 1;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(30px, -30px);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
