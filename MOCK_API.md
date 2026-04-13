# Mock API 文档

本项目使用 `mockjs` 库来模拟后端 API 接口，便于前端开发和测试。

## 安装

```bash
npm install mockjs
# 或
pnpm install mockjs
```

## Mock 数据开关

项目支持 Mock 模式和真实后端模式，通过以下方式控制：

### 主要开关 - `src/main.js`（第9-10行）

```javascript
// 移除 mock，使用真实后端
// import './mock'
```

- **启用 Mock**: 取消注释第 10 行 `import './mock'`
- **使用真实后端**: 保持注释状态（当前默认）

### Mock 数据定义 - `src/mock/index.js`

所有 Mock 接口拦截规则在此文件中定义，包括用户管理、菜单管理、设置等接口。

### API 代理配置 - `vite.config.js`（第38-46行）

当 Mock 被禁用时，Vite 会将 `/api` 请求转发到真实后端：

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true
    }
  }
}
```

### 环境变量 - `.env`（第1行）

```bash
VITE_API_BASE_URL=/api
```

## 切换模式

### 启用 Mock 模式

1. 在 `src/main.js` 中取消注释：
```javascript
import './mock'
```

2. 确保 `vite.config.js` 中的代理配置已启用

### 启用真实后端模式（当前默认）

1. 在 `src/main.js` 中保持注释：
```javascript
// import './mock'
```

2. 启动后端服务：
```bash
cd ../backend
pnpm dev
```

3. 测试账号：`admin / 123456`

## 当前状态

| 配置项 | 文件路径 | 位置 | 当前状态 |
|--------|---------|------|---------|
| **主要开关** | `src/main.js` | 第9-10行 | ❌ 已注释禁用 |
| **Mock 数据** | `src/mock/index.js` | 全文 | ✅ 已定义但未启用 |
| **代理转发** | `vite.config.js` | 第38-46行 | ✅ 启用 |
| **环境变量** | `.env` | 第1行 | ✅ 配置正确 |
| **依赖包** | `package.json` | 第16行 | ✅ MockJS 已安装 |

**结论**: 项目当前已配置为使用真实后端，Mock 数据已被禁用。

## API 端点

### 用户管理

#### 获取用户列表
- **URL**: `/api/user/list`
- **Method**: GET
- **Response**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "nickname": "张三",
        "email": "zhangsan@example.com",
        "phone": "13800138000",
        "role": "超级管理员",
        "roleId": 1,
        "status": 1,
        "createTime": "2024-01-01 10:00:00",
        "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=1"
      }
    ],
    "total": 3
  }
}
```

#### 获取用户详情
- **URL**: `/api/user/:id`
- **Method**: GET
- **Response**: 返回单个用户信息

#### 新增用户
- **URL**: `/api/user/add`
- **Method**: POST
- **Body**: 用户信息对象
- **Response**: `{ "code": 200, "message": "新增成功", "data": { "id": 4 } }`

#### 编辑用户
- **URL**: `/api/user/edit`
- **Method**: POST
- **Body**: 用户信息对象
- **Response**: `{ "code": 200, "message": "编辑成功" }`

#### 删除用户
- **URL**: `/api/user/delete`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "删除成功" }`

#### 获取当前用户信息
- **URL**: `/api/user/info`
- **Method**: GET
- **Response**: 返回当前登录用户的详细信息

#### 更新用户信息
- **URL**: `/api/user/update`
- **Method**: POST
- **Body**: 用户信息对象
- **Response**: `{ "code": 200, "message": "更新成功" }`

#### 上传头像
- **URL**: `/api/user/avatar`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "上传成功", "data": { "url": "..." } }`

#### 修改密码
- **URL**: `/api/user/password`
- **Method**: POST
- **Body**: `{ "oldPassword": "...", "newPassword": "..." }`
- **Response**: `{ "code": 200, "message": "修改成功" }`

### 角色管理

#### 获取角色列表
- **URL**: `/api/role/list`
- **Method**: GET
- **Response**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "超级管理员",
        "code": "super_admin",
        "description": "拥有系统所有权限",
        "permissionCount": 10,
        "permissions": ["system", "system:user", ...],
        "status": 1,
        "createTime": "2024-01-01 10:00:00"
      }
    ],
    "total": 3
  }
}
```

#### 新增角色
- **URL**: `/api/role/add`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "新增成功", "data": { "id": 4 } }`

#### 编辑角色
- **URL**: `/api/role/edit`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "编辑成功" }`

#### 删除角色
- **URL**: `/api/role/delete`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "删除成功" }`

### 菜单管理

#### 获取菜单列表
- **URL**: `/api/menu/list`
- **Method**: GET
- **Response**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "Dashboard",
        "path": "/dashboard",
        "icon": "grid-outline",
        "component": "Dashboard",
        "sort": 1,
        "status": 1,
        "createTime": "2024-01-01 10:00:00"
      }
    ],
    "total": 6
  }
}
```

#### 新增菜单
- **URL**: `/api/menu/add`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "新增成功", "data": { "id": 7 } }`

#### 编辑菜单
- **URL**: `/api/menu/edit`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "编辑成功" }`

#### 删除菜单
- **URL**: `/api/menu/delete`
- **Method**: POST
- **Response**: `{ "code": 200, "message": "删除成功" }`

### 登录

#### 登录
- **URL**: `/api/auth/login`
- **Method**: POST
- **Body**: `{ "username": "...", "password": "..." }`
- **Mock 测试账号**: `admin / 123456`
- **Response**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "guid-token",
    "user": {
      "id": "uuid",
      "username": "admin",
      "nickname": "管理员",
      "email": "admin@example.com",
      "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
      "role": "超级管理员",
      "roleId": 1,
      "status": 1
    }
  }
}
```

## 使用示例

### Vue 组件中使用

```javascript
import axios from 'axios'

// 获取用户列表
const loadUsers = async () => {
  try {
    const response = await axios.get('/api/user/list')
    if (response.data.code === 200) {
      const users = response.data.data.list
      // 处理用户数据
    }
  } catch (error) {
    console.error('加载失败', error)
  }
}

// 新增用户
const addUser = async (userData) => {
  try {
    const response = await axios.post('/api/user/add', userData)
    if (response.data.code === 200) {
      console.log('新增成功')
    }
  } catch (error) {
    console.error('新增失败', error)
  }
}
```

## 扩展 Mock 数据

在 `src/mock/index.js` 中添加新的 Mock 接口：

```javascript
Mock.mock('/api/new-endpoint', 'get', {
  code: 200,
  message: '获取成功',
  data: {
    // 数据结构
  }
})
```

## 注意事项

1. Mock 数据仅用于开发和测试，生产环境应使用真实 API
2. Mock 拦截所有匹配的请求，确保不会发送到真实服务器
3. 可以使用正则表达式来匹配动态路由，如 `/api/user/\d+`
4. 当前项目已对接真实后端，Mock 模式仅在开发调试时启用
