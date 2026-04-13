import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig
} from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

// 定义后端返回的标准响应格式
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 定义错误响应格式，继承 ApiResponse
export interface ErrorResponse extends ApiResponse {
  code: number
  message: string
  data?: any
}

// 扩展 AxiosRequestConfig 以包含自定义属性，例如是否显示错误消息
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  _showErrorMessage?: boolean // 控制是否显示错误消息，默认为 true
}

const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000 // 请求超时时间
})

// 请求拦截器
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error: AxiosError) => {
    // 对请求错误做些什么
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // HTTP 状态码为 2xx 时进入此函数
    // 根据任务要求，当 HTTP 状态码为 200 时，直接透传响应数据
    // 这里的 response.data 已经是 ApiResponse 类型
    return response.data.data // 直接返回 data 字段
  },
  (error: AxiosError<ErrorResponse>) => {
    // HTTP 状态码超出 2xx 范围时进入此函数
    const customConfig = error.config as CustomAxiosRequestConfig
    const showErrorMessage = customConfig._showErrorMessage !== false // 默认为 true

    if (error.response) {
      // 服务器返回了错误状态码
      const { status, data } = error.response
      const errorMessage = data?.message || '服务器错误'

      if (showErrorMessage) {
        if (status === 401) {
          // 登录过期或未认证
          const userStore = useUserStore()
          userStore.logout()
          ElMessage.error('登录已过期，请重新登录')
          window.location.href = '/login' // 重定向到登录页
        } else {
          // 其他业务错误
          ElMessage.error(errorMessage)
        }
      }
      return Promise.reject(data || error.response.data) // 返回后端定义的错误结构
    } else if (error.request) {
      // 请求已发出但没有收到响应 (例如：网络断开，请求超时)
      if (showErrorMessage) {
        ElMessage.error('网络连接失败，请检查您的网络')
      }
      return Promise.reject({ code: -1, message: '网络连接失败', data: null })
    } else {
      // 在设置请求时发生了一些事情，触发了错误 (例如：取消请求)
      if (axios.isCancel(error)) {
        console.warn('请求已取消:', error.message)
        return Promise.reject(new Error('请求已取消'))
      }
      if (showErrorMessage) {
        ElMessage.error(error.message || '未知错误')
      }
      return Promise.reject({ code: -2, message: error.message || '未知错误', data: null })
    }
  }
)

export default request

// 封装常用方法，保持原有调用签名不变
export const get = <T = any>(
  url: string,
  config?: CustomAxiosRequestConfig
): Promise<T> => {
  return request.get(url, config)
}

export const post = <T = any>(
  url: string,
  data?: object,
  config?: CustomAxiosRequestConfig
): Promise<T> => {
  return request.post(url, data, config)
}

export const put = <T = any>(
  url: string,
  data?: object,
  config?: CustomAxiosRequestConfig
): Promise<T> => {
  return request.put(url, data, config)
}

export const del = <T = any>(
  url: string,
  config?: CustomAxiosRequestConfig
): Promise<T> => {
  return request.delete(url, config)
}
