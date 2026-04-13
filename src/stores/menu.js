import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getMenus } from '@/utils/storage'

export const useMenuStore = defineStore('menu', () => {
  // 主菜单列表
  const menuList = ref([])

  const collapsed = ref(false)

  // 从 localStorage 加载菜单数据
  const loadMenuList = async () => {
    try {
      const list = getMenus()
      if (list && list.length > 0) {
        // 将平铺数据转换为树形结构
        menuList.value = buildMenuTree(list)
      }
    } catch (error) {
      console.error('加载菜单失败:', error)
    }
  }

  // 将平铺的菜单列表转换为树形结构
  const buildMenuTree = (list) => {
    const map = {}
    const tree = []
    
    // 创建映射
    list.forEach(item => {
      map[item.id] = { ...item, children: [] }
    })
    
    // 构建树形结构
    list.forEach(item => {
      if (item.parentId === null || item.parentId === undefined) {
        tree.push(map[item.id])
      } else {
        if (map[item.parentId]) {
          map[item.parentId].children.push(map[item.id])
        }
      }
    })
    
    return tree
  }

  // 过滤启用的菜单
  const filterEnabledMenus = (menus) => {
    return menus.filter(menu => {
      if (menu.status === 0) return false
      if (menu.children && menu.children.length > 0) {
        menu.children = filterEnabledMenus(menu.children)
      }
      return true
    })
  }

  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
  }

  const sortedMenuList = computed(() => {
    const sorted = [...menuList.value].sort((a, b) => a.sort - b.sort)
    // 只显示启用的菜单
    return filterEnabledMenus(sorted)
  })

  return {
    menuList,
    collapsed,
    toggleCollapsed,
    sortedMenuList,
    loadMenuList,
    buildMenuTree
  }
})
