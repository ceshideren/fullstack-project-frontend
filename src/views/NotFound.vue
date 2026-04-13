<template>
  <div class="not-found-container">
    <div class="content">
      <div class="error-code">404</div>
      <h1 class="error-title">页面未找到</h1>
      <p class="error-desc">抱歉，您访问的页面不存在或已被删除</p>
      <div class="actions">
        <el-button type="primary" @click="goHome">返回首页</el-button>
        <el-button @click="goBack">返回上一页</el-button>
      </div>
    </div>
    <div class="illustration">
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="80" fill="#f0f2f5"/>
        <text x="100" y="120" text-anchor="middle" font-size="80" fill="#409eff" font-weight="bold">?</text>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

// 返回首页
const goHome = () => {
  router.push('/cockpit')
}

// 返回上一页
const goBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
.not-found-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;

  .content {
    text-align: center;
    color: white;
    z-index: 1;

    .error-code {
      font-size: 120px;
      font-weight: bold;
      line-height: 1;
      margin-bottom: 20px;
      text-shadow: 4px 4px 8px rgba(0, 0, 0, 0.2);
    }

    .error-title {
      font-size: 32px;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .error-desc {
      font-size: 16px;
      opacity: 0.9;
      margin-bottom: 32px;
    }

    .actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
  }

  .illustration {
    position: absolute;
    bottom: 50px;
    right: 50px;
    width: 300px;
    height: 300px;
    opacity: 0.1;

    svg {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
