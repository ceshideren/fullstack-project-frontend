# HTTP 请求封装模块说明

## 1. 模块介绍

本模块 (`src/utils/request.ts`) 提供了一个基于 `axios` 的统一 HTTP 请求封装，旨在简化前端与后端 API 的交互，并提供统一的错误处理机制。

**主要功能：**
- 统一处理请求头，自动添加认证 Token。
- 统一处理响应数据，当 HTTP 状态码为 200 时，直接返回后端 `ApiResponse` 中的 `data` 字段。
- 统一处理非 200 状态码或网络异常，提取后端返回的 `message` 字段，并使用 `Element Plus` 的 `ElMessage` 弹出错误提示。
- 支持请求取消。
- 提供 TypeScript 类型声明，增强代码可维护性。
- 封装了 `get`, `post`, `put`, `del` 等常用方法，保持原有调用签名不变，方便现有代码平滑迁移。

## 2. 接入方式

### 2.1 全局错误处理注册 (已完成)

在 `src/main.js` (或 `src/main.ts`) 中，需要注册 `Element Plus` 的 `ElMessage` 到 Vue 的全局属性中，以便 `request.ts` 能够调用 `ElMessage.error` 进行错误提示。

```javascript
// src/main.js
import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import App from "./App.vue";
// ... 其他导入

const app = createApp(App);

app.use(ElementPlus);
app.config.globalProperties.$message = ElMessage; // 注册 ElMessage
// ... 其他 app.use()

app.mount("#app");
```

### 2.2 使用封装的请求方法

在您的 Vue 组件或服务文件中，可以直接导入并使用封装好的 `get`, `post`, `put`, `del` 方法。

```typescript
// 示例：src/api/user.ts
import request, { get, post, put, del, ApiResponse } from '@/utils/request';

interface User {
  id: number;
  name: string;
  email: string;
}

interface UserListResponse {
  total: number;
  list: User[];
}

// 获取用户列表
export function getUserList(): Promise<UserListResponse> {
  return get<UserListResponse>('/users');
}

// 创建用户
export function createUser(data: { name: string; email: string }): Promise<User> {
  return post<User>('/users', data);
}

// 更新用户
export function updateUser(id: number, data: { name?: string; email?: string }): Promise<User> {
  return put<User>(`/users/${id}`, data);
}

// 删除用户
export function deleteUser(id: number): Promise<void> {
  return del<void>(`/users/${id}`);
}

// 如果需要更灵活的请求，可以直接使用导出的 axios 实例
export function customRequest<T>(config: AxiosRequestConfig): Promise<T> {
  return request(config);
}
```

### 2.3 禁用错误消息提示

如果您在某些特定请求中不希望显示 `ElMessage` 错误提示，可以在请求配置中设置 `_showErrorMessage: false`。

```typescript
import { get } from '@/utils/request';

// 这个请求即使失败也不会弹出 ElMessage 提示
get('/some-api-without-error-message', { _showErrorMessage: false })
  .then(res => {
    console.log('成功响应:', res);
  })
  .catch(error => {
    console.error('错误响应 (无提示):', error);
  });
```

## 3. 错误码规范

后端 API 应该遵循统一的响应格式，特别是错误响应。

### 3.1 成功响应格式

当请求成功时，后端应返回 HTTP 状态码 `200`，并且响应体应包含 `code` 为 `200` 的 `ApiResponse` 结构。

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "name": "示例数据"
  }
}
```

### 3.2 错误响应格式

当请求失败时，后端应返回非 `200` 的 HTTP 状态码（例如 `400`, `401`, `403`, `404`, `500` 等），并且响应体应包含 `ErrorResponse` 结构。

```json
{
  "code": 400,
  "message": "请求参数无效",
  "data": null
}
```

**常见错误码及处理：**

| HTTP 状态码 | 后端 `code` | `message` 示例 | 封装层处理 |
| :---------- | :---------- | :------------- | :--------- |
| `401`       | `401`       | `未认证` / `登录已过期` | 自动登出并重定向到登录页，并提示 `登录已过期，请重新登录` |
| `400`       | `400`       | `请求参数无效` | 弹出 `ElMessage.error(message)` |
| `403`       | `403`       | `无权限访问`   | 弹出 `ElMessage.error(message)` |
| `404`       | `404`       | `资源不存在`   | 弹出 `ElMessage.error(message)` |
| `500`       | `500`       | `服务器内部错误` | 弹出 `ElMessage.error(message)` |
| (无响应)    | `-1`        | `网络连接失败` | 弹出 `ElMessage.error('网络连接失败，请检查您的网络')` |
| (取消请求)  | `-2`        | `请求已取消`   | 不弹出 `ElMessage`，仅在控制台输出 `console.warn` |
| (其他)      | (其他)      | `未知错误`     | 弹出 `ElMessage.error('未知错误')` |

## 4. TypeScript 类型声明

模块导出了 `ApiResponse` 和 `ErrorResponse` 接口，方便在业务代码中进行类型约束。

```typescript
// src/utils/request.ts
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface ErrorResponse extends ApiResponse {
  code: number;
  message: string;
  data?: any;
}
```
