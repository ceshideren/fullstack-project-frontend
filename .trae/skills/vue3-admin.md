---
trigger: always_on
---

# 技能：Vue 3 管理系统开发

## 目的
提供 Vue 3 管理系统项目中的常用模式与规范指导

## 适用范围
Vue 3 + Element Plus + Pinia + Vue Router 的后台管理系统开发

## 关键模式

### 1. 组件开发模式
使用 `<script setup>` 语法糖，简化组件编写：
```vue
<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['update', 'delete'])
</script>

<template>
  <el-card>
    <h3>{{ title }}</h3>
  </el-card>
</template>
```

### 2. 状态管理（Pinia）
```javascript
// stores/user.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref(null)

  const setToken = (newToken) => {
    token.value = newToken
  }

  const fetchUserInfo = async () => {
    // API call
  }

  return { token, userInfo, setToken, fetchUserInfo }
})
```

### 3. 路由配置
```javascript
// router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '首页' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
```

### 4. Axios 封装
```javascript
// utils/request.js
import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
})

request.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  response => response.data,
  error => {
    ElMessage.error(error.message || '请求失败')
    return Promise.reject(error)
  }
)

export default request
```

### 5. Mock 数据
```javascript
// mock/index.js
import Mock from 'mockjs'

Mock.mock('/api/user/info', 'get', {
  code: 200,
  data: {
    name: 'Admin',
    role: 'admin'
  }
})
```

## 示例项目结构
```
src/
├── components/           # 公共组件
│   ├── AnnouncementCard.vue
│   ├── CockpitCard.vue
│   ├── MetricsCard.vue
│   └── PhotoWall.vue
├── layout/              # 布局组件
│   └── MainLayout.vue
├── router/              # 路由配置
│   ├── index.js
│   └── cockpit.js
├── stores/              # 状态管理
│   ├── menu.js
│   ├── tabs.js
│   └── user.js
├── utils/               # 工具函数
│   ├── request.js
│   └── storage.js
└── views/               # 页面
    ├── Dashboard.vue
    ├── Login.vue
    ├── Cockpit.vue
    └── ...
```

## 进阶技能
- Element Plus 组件深度定制
- Pinia 持久化存储
- 路由权限控制
- 大屏可视化开发
- ECharts 图表封装
- MockJS 接口模拟
