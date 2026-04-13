<template>
  <div class="login-container">
    <!-- 背景装饰层 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <!-- 登录卡片 -->
    <el-card class="login-card" shadow="always">
      <div class="login-content">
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
              <span>基于 Vue 3 + Element Plus</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>完善的权限管理系统</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>响应式布局设计</span>
            </div>
            <div class="feature-item">
              <el-icon color="#67C23A"><Check /></el-icon>
              <span>丰富的组件库支持</span>
            </div>
          </div>
        </div>

        <!-- 右侧表单区 -->
        <div class="form-section">
          <div class="form-header">
            <h2>欢迎登录</h2>
            <p>请输入您的账号信息</p>
          </div>

          <el-form
            ref="formRef"
            :model="formData"
            :rules="rules"
            size="large"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="formData.username"
                placeholder="请输入用户名"
                clearable
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="formData.password"
                type="password"
                placeholder="请输入密码"
                show-password
                clearable
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item>
              <div class="form-options">
                <el-checkbox v-model="remember">记住我</el-checkbox>
                <el-link type="primary" :underline="false" @click="goToForgotPassword">忘记密码？</el-link>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="login-button"
                :loading="loading"
                @click="handleLogin"
              >
                <span v-if="!loading">立即登录</span>
                <span v-else>登录中...</span>
              </el-button>
            </el-form-item>
          </el-form>

          <el-divider>
            <el-text type="info" size="small">其他登录方式</el-text>
          </el-divider>

          <div class="other-login">
            <el-button circle>
              <el-icon><Message /></el-icon>
            </el-button>
            <el-button circle>
              <el-icon><ChatDotRound /></el-icon>
            </el-button>
            <el-button circle>
              <el-icon><Iphone /></el-icon>
            </el-button>
          </div>

          <el-alert
            title="测试账号：admin / 123456"
            type="info"
            :closable="false"
            show-icon
            class="login-tips"
          />
        </div>
      </div>
    </el-card>

    <!-- 页脚 -->
    <div class="login-footer">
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
import { useUserStore } from '@/stores/user'
import { login } from '@/api/auth'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const remember = ref(true)

const formData = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  try {
    await formRef.value?.validate()
    loading.value = true

    const { token, user } = await login(formData)

    userStore.setToken(token)
    userStore.setUserInfo(user)
    userStore.setPermissions(['*'])

    ElMessage.success('登录成功！')
    router.push('/dashboard')
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

const goToForgotPassword = () => {
  router.push('/forgot-password')
}
</script>

<style scoped lang="scss">
.login-container {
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

.login-card {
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

.login-content {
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

  @media (max-width: 768px) {
    padding: 40px 30px;
  }
}

.form-header {
  margin-bottom: 40px;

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

.form-options {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
}

.other-login {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 24px;
}

.login-tips {
  margin-top: 20px;
}

.login-footer {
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
</style>
