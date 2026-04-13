import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { ApiResponse } from '@/utils/request' // 导入 ApiResponse 类型

// Mock axios.create to return a mock AxiosInstance
const mockCreate = vi.fn();
const mockIsCancel = vi.fn();

vi.mock('axios', () => ({
  default: {
    create: mockCreate,
    isCancel: mockIsCancel, // Mock isCancel as well
  },
}));

// Mock Element Plus's ElMessage
vi.mock('element-plus', () => ({
  ElMessage: {
    error: vi.fn()
  }
}));

// Mock Pinia store
const mockUserStore = {
  token: 'mock-token',
  logout: vi.fn()
};
vi.mock('@/stores/user', () => ({
  useUserStore: vi.fn(() => mockUserStore) // 返回同一个 mock 实例
}));

describe('request.ts', () => {
  let mockAxiosInstance: AxiosInstance;
  let mockRequestInterceptor: any;
  let mockResponseInterceptor: any;
  let mockErrorResponseInterceptor: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    // Create a fresh mock AxiosInstance for each test
    mockAxiosInstance = {
      interceptors: {
        request: { use: vi.fn(), eject: vi.fn() },
        response: { use: vi.fn(), eject: vi.fn() }
      },
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      defaults: {},
      head: vi.fn(),
      options: vi.fn(),
      patch: vi.fn(),
      request: vi.fn(),
      // @ts-ignore
      _is: true,
    } as any;

    mockCreate.mockReturnValue(mockAxiosInstance); // Make axios.create return our mock instance

    vi.resetModules(); // Clear module cache
    // Import the module AFTER setting up the mock for axios.create
    // This ensures that when request.ts calls axios.create, it gets our mock instance.
    const module = await import('@/utils/request'); 

    // Capture the interceptor functions that were passed to mockAxiosInstance.interceptors.request.use
    mockRequestInterceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
    mockResponseInterceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][0];
    mockErrorResponseInterceptor = mockAxiosInstance.interceptors.response.use.mock.calls[0][1];
  });

  afterEach(() => {
    vi.resetModules();
  });

  it('请求拦截器应该添加 Authorization 头', async () => {
    const config = { headers: {} } as any
    const newConfig = mockRequestInterceptor(config)
    expect(newConfig.headers.Authorization).toBe(`Bearer ${mockUserStore.token}`)
  })

  it('200 状态码的响应应该直接返回 data 字段', async () => {
    const mockResponse: AxiosResponse<ApiResponse> = {
      status: 200,
      data: {
        code: 200,
        message: '成功',
        data: { id: 1, name: 'test' }
      },
      statusText: 'OK',
      headers: {},
      config: {} as any,
      request: {}
    }
    const result = mockResponseInterceptor(mockResponse)
    expect(result).toEqual({ id: 1, name: 'test' })
  })

  it('非 200 状态码的响应应该调用 ElMessage.error 并抛出错误', async () => {
    const mockErrorResponse = {
      response: {
        status: 400,
        data: {
          code: 400,
          message: '参数错误',
          data: null
        },
        statusText: 'Bad Request',
        headers: {},
        config: {} as any,
        request: {}
      },
      config: {}
    } as AxiosError
    await expect(mockErrorResponseInterceptor(mockErrorResponse)).rejects.toEqual(
      mockErrorResponse.response?.data
    )
    expect(ElMessage.error).toHaveBeenCalledWith('参数错误')
  })

  it('401 状态码的响应应该调用 logout 并重定向到登录页', async () => {
    const mockErrorResponse = {
      response: {
        status: 401,
        data: {
          code: 401,
          message: '未认证',
          data: null
        },
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any,
        request: {}
      },
      config: {}
    } as AxiosError
    // 模拟 window.location
    const assignMock = vi.fn()
    Object.defineProperty(window, 'location', {
      value: { href: '', assign: assignMock },
      writable: true
    })

    await expect(mockErrorResponseInterceptor(mockErrorResponse)).rejects.toEqual(
      mockErrorResponse.response?.data
    )
    expect(mockUserStore.logout).toHaveBeenCalled() // 使用 mockUserStore
    expect(ElMessage.error).toHaveBeenCalledWith('登录已过期，请重新登录')
    expect(window.location.href).toBe('/login')
  })

  it('网络错误（无响应）应该调用 ElMessage.error 并抛出错误', async () => {
    const mockNetworkError = {
      request: true, // 表示请求已发出但无响应
      message: 'Network Error',
      config: {}
    } as AxiosError
    await expect(mockErrorResponseInterceptor(mockNetworkError)).rejects.toEqual({
      code: -1,
      message: '网络连接失败',
      data: null
    })
    expect(ElMessage.error).toHaveBeenCalledWith('网络连接失败，请检查您的网络')
  })

  it('取消请求应该抛出错误且不显示 ElMessage', async () => {
    const cancelMessage = '请求已取消'
    const mockCancelError = {
      message: cancelMessage,
      __CANCEL__: true, // Axios 取消错误的标志
      config: {}
    } as AxiosError
    mockIsCancel.mockReturnValue(true) // Use the mocked isCancel
    const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(mockErrorResponseInterceptor(mockCancelError)).rejects.toEqual(
      new Error(cancelMessage)
    )
    expect(consoleWarnSpy).toHaveBeenCalledWith('请求已取消:', cancelMessage)
    expect(ElMessage.error).not.toHaveBeenCalled()
    consoleWarnSpy.mockRestore()
    mockIsCancel.mockRestore() // Restore the mocked isCancel
  })

  it('当 _showErrorMessage 为 false 时，不应该显示 ElMessage', async () => {
    const mockErrorResponse = {
      response: {
        status: 400,
        data: {
          code: 400,
          message: '参数错误',
          data: null
        },
        statusText: 'Bad Request',
        headers: {},
        config: {} as any,
        request: {}
      },
      config: { _showErrorMessage: false } // 不显示错误消息
    } as AxiosError
    await expect(mockErrorResponseInterceptor(mockErrorResponse)).rejects.toEqual(
      mockErrorResponse.response?.data
    )
    expect(ElMessage.error).not.toHaveBeenCalled()
  })

  it('get 方法应该调用 axios.get 并返回 data.data', async () => {
    const expectedData = { id: 1, name: 'get data' };
    mockAxiosInstance.get.mockResolvedValueOnce(expectedData); // 直接返回 expectedData
    const { get } = await import('@/utils/request') // Re-import to get the functions
    const result = await get('/test')
    expect(mockAxiosInstance.get).toHaveBeenCalledWith('/test', undefined)
    expect(result).toBe(expectedData)
  })

  it('post 方法应该调用 axios.post 并返回 data.data', async () => {
    const expectedData = { id: 2, name: 'post data' };
    mockAxiosInstance.post.mockResolvedValueOnce(expectedData); // 直接返回 expectedData
    const { post } = await import('@/utils/request') // Re-import to get the functions
    const result = await post('/test', { key: 'value' })
    expect(mockAxiosInstance.post).toHaveBeenCalledWith('/test', { key: 'value' }, undefined)
    expect(result).toBe(expectedData)
  })

  it('put 方法应该调用 axios.put 并返回 data.data', async () => {
    const expectedData = { id: 3, name: 'put data' };
    mockAxiosInstance.put.mockResolvedValueOnce(expectedData); // 直接返回 expectedData
    const { put } = await import('@/utils/request') // Re-import to get the functions
    const result = await put('/test', { key: 'value' })
    expect(mockAxiosInstance.put).toHaveBeenCalledWith('/test', { key: 'value' }, undefined)
    expect(result).toBe(expectedData)
  })

  it('del 方法应该调用 axios.delete 并返回 data.data', async () => {
    const expectedData = { id: 4, name: 'delete data' };
    mockAxiosInstance.delete.mockResolvedValueOnce(expectedData); // 直接返回 expectedData
    const { del } = await import('@/utils/request') // Re-import to get the functions
    const result = await del('/test')
    expect(mockAxiosInstance.delete).toHaveBeenCalledWith('/test', undefined)
    expect(result).toBe(expectedData)
  })
})
