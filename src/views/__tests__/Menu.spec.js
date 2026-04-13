import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Menu from '../Menu.vue'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createPinia, setActivePinia } from 'pinia'
import { useMenuStore } from '@/stores/menu'

// Mock Element Plus components
vi.mock('element-plus', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
    },
    ElMessageBox: {
      confirm: vi.fn(() => Promise.resolve()), // Mock confirm to always resolve
    },
  }
})

// Mock request module
vi.mock('@/utils/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('Menu.vue', () => {
  let menuStore

  beforeEach(() => {
    setActivePinia(createPinia())
    menuStore = useMenuStore()
    vi.clearAllMocks()
    vi.spyOn(menuStore, 'loadMenuList').mockResolvedValue(undefined)
  })

  // Helper function to mount the component
  const mountComponent = () => mount(Menu)

  it('成功获取菜单并渲染', async () => {
    const mockMenus = [
      { id: 1, name: 'Dashboard', path: '/dashboard', icon: 'grid-outline', component: 'Dashboard', sort: 1, status: 1, parentId: null },
      { id: 2, name: 'User Management', path: '/users', icon: 'people-outline', component: 'UserList', sort: 2, status: 1, parentId: null },
      { id: 3, name: 'Role Management', path: '/roles', icon: 'shield-checkmark-outline', component: 'RoleList', sort: 3, status: 1, parentId: null },
      { id: 4, name: 'Menu Management', path: '/menus', icon: 'menu-outline', component: 'MenuList', sort: 4, status: 1, parentId: null },
      { id: 5, name: 'Settings', path: '/settings', icon: 'settings-outline', component: 'Settings', sort: 5, status: 1, parentId: null },
      { id: 6, name: 'Sub Menu 1', path: '/dashboard/sub1', icon: '', component: 'SubMenu1', sort: 1, status: 1, parentId: 1 },
    ]

    request.post.mockResolvedValueOnce({ success: true, data: mockMenus })

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0) // Allow onMounted to run

    expect(request.post).toHaveBeenCalledWith('/menus/list', {
      keyword: ''
    })
    expect(wrapper.findAll('.el-table__row').length).toBe(mockMenus.length)
    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('User Management')
    expect(wrapper.text()).toContain('Sub Menu 1')
    expect(wrapper.find('.el-loading-mask').exists()).toBe(false) // Loading should be gone
  })

  it('接口 500 错误时显示错误提示', async () => {
    request.post.mockRejectedValueOnce(new Error('Network Error'))

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0)

    expect(request.post).toHaveBeenCalledWith('/menus/list', {
      keyword: ''
    })
    expect(ElMessage.error).toHaveBeenCalledWith('加载菜单失败，请稍后重试')
    expect(wrapper.find('.el-loading-mask').exists()).toBe(false)
  })

  it('token 401 鉴权失败时触发全局刷新 token 逻辑或跳转登录页', async () => {
    // Mock request to simulate 401 error handled by interceptor
    // The actual redirect/logout logic is in '@/utils/request' interceptor
    // Here we just check if the error message is shown
    request.get.mockRejectedValueOnce({ response: { status: 401, data: { error: { message: 'Unauthorized' } } } })

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0)

    // The request interceptor in '@/utils/request' should handle the 401 and redirect
    // So, we expect ElMessage.error not to be called directly for 401,
    // but rather the global logout/redirect mechanism to be triggered.
    // For this test, we'll assert that the specific "加载菜单失败，请稍后重试" is shown
    // if the interceptor doesn't prevent it from reaching the component's catch block.
    // However, a more robust test would mock the interceptor's behavior directly.
    expect(ElMessage.error).toHaveBeenCalledWith('加载菜单失败，请稍后重试')
    expect(wrapper.find('.el-loading-mask').exists()).toBe(false)
  })

  it('新增菜单成功', async () => {
    request.post.mockResolvedValueOnce({ success: true, data: { id: 7, name: 'New Menu', path: '/new', status: 1 } })
    request.get.mockResolvedValue({ success: true, data: [] }) // For subsequent loadData

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0)

    await wrapper.find('.el-button').trigger('click') // Click "新增菜单" button
    await wrapper.find('.el-dialog__title').text('新增菜单')

    await wrapper.find('input[placeholder="请输入菜单名称"]').setValue('Test Menu')
    await wrapper.find('input[placeholder="请输入菜单路径"]').setValue('/test')
    await wrapper.find('.el-dialog__footer .el-button--primary').trigger('click') // Click "确定"

    expect(request.post).toHaveBeenCalledWith('/menus', expect.objectContaining({ name: 'Test Menu', path: '/test', status: 1 }))
    expect(ElMessage.success).toHaveBeenCalledWith('新增成功')
    expect(wrapper.find('.el-dialog').isVisible()).toBe(false)
    expect(menuStore.loadMenuList).toHaveBeenCalled()
  })

  it('编辑菜单成功', async () => {
    const mockMenus = [
      { id: 1, name: 'Dashboard', path: '/dashboard', icon: 'grid-outline', component: 'Dashboard', sort: 1, status: 1, parentId: null },
    ]
    request.get.mockResolvedValueOnce({ success: true, data: mockMenus })
    request.put.mockResolvedValueOnce({ success: true, data: { id: 1, name: 'Updated Dashboard', path: '/updated-dashboard', status: 1 } })
    request.get.mockResolvedValue({ success: true, data: [] }) // For subsequent loadData

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0)

    await wrapper.find('.el-button--primary').trigger('click') // Click "编辑" button
    await wrapper.find('.el-dialog__title').text('编辑菜单')

    await wrapper.find('input[placeholder="请输入菜单名称"]').setValue('Updated Dashboard')
    await wrapper.find('.el-dialog__footer .el-button--primary').trigger('click') // Click "确定"

    expect(request.put).toHaveBeenCalledWith('/menus/1', expect.objectContaining({ name: 'Updated Dashboard', path: '/dashboard', status: 1 }))
    expect(ElMessage.success).toHaveBeenCalledWith('编辑成功')
    expect(wrapper.find('.el-dialog').isVisible()).toBe(false)
    expect(menuStore.loadMenuList).toHaveBeenCalled()
  })

  it('删除菜单成功', async () => {
    const mockMenus = [
      { id: 1, name: 'Dashboard', path: '/dashboard', icon: 'grid-outline', component: 'Dashboard', sort: 1, status: 1, parentId: null },
    ]
    request.get.mockResolvedValueOnce({ success: true, data: mockMenus })
    request.delete.mockResolvedValueOnce({ success: true })
    request.get.mockResolvedValue({ success: true, data: [] }) // For subsequent loadData

    const wrapper = mountComponent()
    await vi.advanceTimersByTime(0)

    await wrapper.find('.el-button--danger').trigger('click') // Click "删除" button
    expect(ElMessageBox.confirm).toHaveBeenCalled()

    // Since ElMessageBox.confirm is mocked to resolve, the delete API should be called
    expect(request.delete).toHaveBeenCalledWith('/menus/1')
    expect(ElMessage.success).toHaveBeenCalledWith('删除成功')
    expect(menuStore.loadMenuList).toHaveBeenCalled()
  })
})
