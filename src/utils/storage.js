/**
 * localStorage 数据管理工具
 * 集中管理所有本地数据的存储和读取
 */

// 生成 UUID
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// 存储键定义
const STORAGE_KEYS = {
  USERS: 'vue3_admin_users',           // 用户列表
  MENUS: 'vue3_admin_menus',           // 菜单列表
  USER_INFO: 'vue3_admin_user_info',   // 当前用户信息
  SETTINGS: 'vue3_admin_settings'      // 系统设置
}

/**
 * 获取数据
 */
const getItem = (key) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch (error) {
    console.error(`读取 ${key} 失败:`, error)
    return null
  }
}

/**
 * 设置数据
 */
const setItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`保存 ${key} 失败:`, error)
    return false
  }
}

/**
 * 删除数据
 */
const removeItem = (key) => {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error(`删除 ${key} 失败:`, error)
    return false
  }
}

// ==================== 用户管理 ====================

/**
 * 初始化用户数据
 */
const initUsers = () => {
  const users = getItem(STORAGE_KEYS.USERS)
  if (!users) {
    const defaultUsers = [
      {
        id: generateUUID(),
        username: 'admin',
        nickname: '管理员',
        email: 'admin@example.com',
        phone: '13800138000',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        role: '超级管理员',
        roleId: 1,
        status: 1,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        username: 'editor',
        nickname: '编辑',
        email: 'editor@example.com',
        phone: '13800138001',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=editor',
        role: '编辑员',
        roleId: 2,
        status: 1,
        createTime: '2024-01-02 10:00:00'
      },
      {
        id: generateUUID(),
        username: 'viewer',
        nickname: '王五',
        email: 'wangwu@example.com',
        phone: '13800138002',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=viewer',
        role: '普通用户',
        roleId: 3,
        status: 1,
        createTime: '2024-01-03 10:00:00'
      }
    ]
    setItem(STORAGE_KEYS.USERS, defaultUsers)
    return defaultUsers
  }
  return users
}

/**
 * 获取用户列表
 */
export const getUsers = () => {
  return initUsers()
}

/**
 * 添加用户
 */
export const addUser = (user) => {
  const users = getUsers()
  const newUser = {
    ...user,
    id: generateUUID(),
    status: user.status ? 1 : 0,
    createTime: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-'),
    avatar: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`
  }
  
  // 根据 roleId 设置 role 名称
  const roleMap = { 1: '超级管理员', 2: '管理员', 3: '普通用户' }
  newUser.role = roleMap[user.roleId] || '普通用户'
  
  users.push(newUser)
  setItem(STORAGE_KEYS.USERS, users)
  return newUser
}

/**
 * 更新用户
 */
export const updateUser = (user) => {
  const users = getUsers()
  const index = users.findIndex(u => u.id === user.id)
  if (index !== -1) {
    // 根据 roleId 设置 role 名称
    const roleMap = { 1: '超级管理员', 2: '管理员', 3: '普通用户' }
    users[index] = {
      ...users[index],
      ...user,
      status: user.status ? 1 : 0,
      role: roleMap[user.roleId] || users[index].role
    }
    setItem(STORAGE_KEYS.USERS, users)
    return users[index]
  }
  return null
}

/**
 * 删除用户
 */
export const deleteUser = (id) => {
  const users = getUsers()
  const filteredUsers = users.filter(u => u.id !== id)
  setItem(STORAGE_KEYS.USERS, filteredUsers)
  return true
}

/**
 * 搜索用户
 */
export const searchUsers = (keyword, status) => {
  let users = getUsers()
  
  if (keyword) {
    const kw = keyword.toLowerCase()
    users = users.filter(u => 
      u.username.toLowerCase().includes(kw) ||
      u.nickname.toLowerCase().includes(kw) ||
      u.email.toLowerCase().includes(kw)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    users = users.filter(u => u.status === status)
  }
  
  return users
}

// ==================== 菜单管理 ====================

/**
 * 初始化菜单数据
 */
const initMenus = () => {
  let menus = getItem(STORAGE_KEYS.MENUS)
  // 检查菜单数量，如果不足9个则重新初始化（处理旧数据）
  if (!menus || menus.length < 9) {
    const systemId = generateUUID()
    const defaultMenus = [
      {
        id: generateUUID(),
        name: '驾驶舱',
        path: '/cockpit',
        icon: 'rocket-outline',
        component: 'Cockpit',
        sort: 1,
        status: 1,
        parentId: null,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '数据分析',
        path: '/analysis',
        icon: 'bar-chart-outline',
        component: 'Analysis',
        sort: 2,
        status: 1,
        parentId: null,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '报表中心',
        path: '/report',
        icon: 'document-text-outline',
        component: 'Report',
        sort: 3,
        status: 1,
        parentId: null,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: systemId,
        name: '系统管理',
        path: '/system',
        icon: 'shield-checkmark-outline',
        component: '',
        sort: 4,
        status: 1,
        parentId: null,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '用户管理',
        path: '/user',
        icon: 'people-outline',
        component: 'User',
        sort: 1,
        status: 1,
        parentId: systemId,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '角色管理',
        path: '/role',
        icon: 'shield-checkmark-outline',
        component: 'Role',
        sort: 2,
        status: 1,
        parentId: systemId,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '菜单管理',
        path: '/menu',
        icon: 'menu-outline',
        component: 'Menu',
        sort: 3,
        status: 1,
        parentId: systemId,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '系统设置',
        path: '/settings',
        icon: 'settings-outline',
        component: 'Settings',
        sort: 4,
        status: 1,
        parentId: systemId,
        createTime: '2024-01-01 10:00:00'
      },
      {
        id: generateUUID(),
        name: '个人中心',
        path: '/profile',
        icon: 'person-outline',
        component: 'Profile',
        sort: 5,
        status: 1,
        parentId: systemId,
        createTime: '2024-01-01 10:00:00'
      }
    ]
    setItem(STORAGE_KEYS.MENUS, defaultMenus)
    return defaultMenus
  }
  return menus
}

/**
 * 获取菜单列表
 */
export const getMenus = () => {
  return initMenus()
}

/**
 * 添加菜单
 */
export const addMenu = (menu) => {
  const menus = getMenus()
  const newMenu = {
    ...menu,
    id: generateUUID(),
    status: menu.status ? 1 : 0,
    createTime: new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-')
  }
  menus.push(newMenu)
  setItem(STORAGE_KEYS.MENUS, menus)
  return newMenu
}

/**
 * 更新菜单
 */
export const updateMenu = (menu) => {
  const menus = getMenus()
  const index = menus.findIndex(m => m.id === menu.id)
  if (index !== -1) {
    menus[index] = {
      ...menus[index],
      ...menu,
      status: menu.status ? 1 : 0
    }
    setItem(STORAGE_KEYS.MENUS, menus)
    return menus[index]
  }
  return null
}

/**
 * 删除菜单
 */
export const deleteMenu = (id) => {
  const menus = getMenus()
  // 删除菜单及其子菜单
  const filteredMenus = menus.filter(m => m.id !== id && m.parentId !== id)
  setItem(STORAGE_KEYS.MENUS, filteredMenus)
  return true
}

/**
 * 搜索菜单
 */
export const searchMenus = (keyword) => {
  let menus = getMenus()
  
  if (keyword) {
    const kw = keyword.toLowerCase()
    menus = menus.filter(m => 
      m.name.toLowerCase().includes(kw) ||
      m.path.toLowerCase().includes(kw)
    )
  }
  
  return menus
}

// ==================== 个人信息管理 ====================

/**
 * 初始化当前用户信息
 */
const initUserInfo = () => {
  const userInfo = getItem(STORAGE_KEYS.USER_INFO)
  if (!userInfo) {
    const defaultUserInfo = {
      id: generateUUID(),
      nickname: '管理员',
      email: 'admin@example.com',
      phone: '13800138000',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      department: '技术部',
      position: '系统管理员',
      bio: '系统管理员，负责系统维护和管理工作',
      status: 1
    }
    setItem(STORAGE_KEYS.USER_INFO, defaultUserInfo)
    return defaultUserInfo
  }
  return userInfo
}

/**
 * 获取当前用户信息
 */
export const getUserInfo = () => {
  return initUserInfo()
}

/**
 * 更新当前用户信息
 */
export const updateUserInfo = (info) => {
  const userInfo = getUserInfo()
  const updatedInfo = {
    ...userInfo,
    ...info
  }
  setItem(STORAGE_KEYS.USER_INFO, updatedInfo)
  return updatedInfo
}

/**
 * 修改密码
 */
export const changePassword = (oldPassword, newPassword) => {
  // 实际应用中应该验证旧密码
  // 这里只是模拟，直接返回成功
  return { success: true, message: '密码修改成功' }
}

// ==================== 系统设置管理 ====================

/**
 * 初始化系统设置
 */
const initSettings = () => {
  const settings = getItem(STORAGE_KEYS.SETTINGS)
  if (!settings) {
    const defaultSettings = {
      basic: {
        systemName: 'Vue3 Admin',
        description: '基于 Vue 3 + Element Plus 的现代化管理系统',
        copyright: '© 2024 Vue3 Admin. All rights reserved.'
      },
      security: {
        passwordStrength: 'medium',
        loginFailCount: 5,
        sessionTimeout: 30,
        enableCaptcha: true,
        enableTwoFactor: false
      },
      email: {
        smtpHost: 'smtp.example.com',
        smtpPort: 465,
        fromEmail: 'noreply@example.com',
        password: '',
        enableSSL: true
      },
      storage: {
        storageType: 'local',
        uploadSizeLimit: 10,
        allowedFileTypes: ['image', 'document', 'video']
      }
    }
    setItem(STORAGE_KEYS.SETTINGS, defaultSettings)
    return defaultSettings
  }
  return settings
}

/**
 * 获取系统设置
 */
export const getSettings = () => {
  return initSettings()
}

/**
 * 更新基本设置
 */
export const updateBasicSettings = (basic) => {
  const settings = getSettings()
  settings.basic = { ...settings.basic, ...basic }
  setItem(STORAGE_KEYS.SETTINGS, settings)
  return settings.basic
}

/**
 * 更新安全设置
 */
export const updateSecuritySettings = (security) => {
  const settings = getSettings()
  settings.security = { ...settings.security, ...security }
  setItem(STORAGE_KEYS.SETTINGS, settings)
  return settings.security
}

/**
 * 更新邮件设置
 */
export const updateEmailSettings = (email) => {
  const settings = getSettings()
  settings.email = { ...settings.email, ...email }
  setItem(STORAGE_KEYS.SETTINGS, settings)
  return settings.email
}

/**
 * 更新存储设置
 */
export const updateStorageSettings = (storage) => {
  const settings = getSettings()
  settings.storage = { ...settings.storage, ...storage }
  setItem(STORAGE_KEYS.SETTINGS, settings)
  return settings.storage
}

/**
 * 清空所有数据（重置）
 */
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => removeItem(key))
  return true
}
