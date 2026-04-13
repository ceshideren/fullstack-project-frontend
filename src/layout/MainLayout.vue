<template>
  <el-container class="main-layout">
    <el-aside :width="menuStore.collapsed ? '64px' : '240px'" class="sidebar">
      <div class="logo">
        <transition name="fade" mode="out-in">
          <span v-if="!menuStore.collapsed" key="full">Vue3 Admin</span>
          <span v-else key="short">V3</span>
        </transition>
      </div>

      <el-menu
        :default-active="activeKey"
        :collapse="menuStore.collapsed"
        :collapse-transition="false"
        @select="handleMenuSelect"
      >
        <template v-for="item in menuOptions" :key="item.key">
          <el-sub-menu
            v-if="item.children && item.children.length > 0"
            :index="item.key"
          >
            <template #title>
              <el-icon :size="18" class="menu-icon">
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.label }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.key"
              :index="child.key"
            >
              <el-icon :size="18" class="menu-icon">
                <component :is="child.icon" />
              </el-icon>
              <template #title>{{ child.label }}</template>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.key">
            <el-icon :size="18" class="menu-icon">
              <component :is="item.icon" />
            </el-icon>
            <template #title>{{ item.label }}</template>
          </el-menu-item>
        </template>
      </el-menu>

      <div class="collapse-trigger" @click="menuStore.toggleCollapsed">
        <el-icon>
          <Fold v-if="!menuStore.collapsed" />
          <Expand v-else />
        </el-icon>
      </div>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-dropdown @command="handleUserAction">
            <div class="user-info">
              <el-avatar :size="32" :src="userStore.userInfo.avatar" />
              <span class="username">{{ userStore.userInfo.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <!-- <el-dropdown-item command="closeAllTabs">
                  <el-icon><Close /></el-icon>
                  关闭全部菜单
                </el-dropdown-item> -->
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 标签页栏 -->
      <div class="tabs-wrapper">
        <el-tabs
          ref="tabsRef"
          v-model="tabsStore.activeTab"
          type="card"
          class="tabs-container"
          closable
          @tab-click="handleTabClick"
          @tab-remove="handleTabClose"
        >
          <el-tab-pane
            v-for="tab in tabsStore.tabs"
            :key="tab.path"
            :label="tab.title"
            :name="tab.path"
            :closable="tab.closable"
          >
            <template #label>
              <div
                class="tab-item-label"
                @contextmenu.prevent="handleTabRightClick($event, tab)"
              >
                {{ tab.title }}
              </div>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 右键菜单 -->
      <el-dropdown
        ref="contextMenuRef"
        trigger="contextmenu"
        class="context-menu-dropdown"
        @command="handleContextMenuCommand"
      >
        <span class="context-menu-trigger" :style="contextMenuStyle"></span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              command="closeLeft"
              :disabled="!contextMenuState.canCloseLeft"
            >
              <el-icon><DArrowLeft /></el-icon>
              <span>关闭左侧</span>
            </el-dropdown-item>
            <el-dropdown-item
              command="closeRight"
              :disabled="!contextMenuState.canCloseRight"
            >
              <el-icon><DArrowRight /></el-icon>
              <span>关闭右侧</span>
            </el-dropdown-item>
            <el-dropdown-item
              divided
              command="closeOthers"
              :disabled="!contextMenuState.canCloseOthers"
            >
              <el-icon><Close /></el-icon>
              <span>关闭其他</span>
            </el-dropdown-item>
            <el-dropdown-item
              command="closeAll"
              :disabled="!contextMenuState.canCloseAll"
            >
              <el-icon><Delete /></el-icon>
              <span>全部关闭</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, h, computed, onMounted, watch, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Grid,
  User as UserIcon,
  Lock,
  Menu as MenuIcon,
  Setting,
  Fold,
  Expand,
  ArrowDown,
  UserFilled as personOutline,
  SwitchButton,
  Close,
  DArrowLeft,
  DArrowRight,
  Delete,
} from "@element-plus/icons-vue";
import { useUserStore } from "@/stores/user";
import { useMenuStore } from "@/stores/menu";
import { useTabsStore } from "@/stores/tabs";

/**
 * Tab 对象类型定义
 */
interface Tab {
  path: string;
  title: string;
  closable: boolean;
}

/**
 * 右键菜单状态类型定义
 */
interface ContextMenuState {
  currentTab: Tab | null;
  canCloseLeft: boolean;
  canCloseRight: boolean;
  canCloseOthers: boolean;
  canCloseAll: boolean;
  x: number;
  y: number;
}

/**
 * 菜单选项类型定义
 */
interface MenuOption {
  label: string;
  key: string;
  icon: any;
  children: MenuOption[] | null;
}

/**
 * 标签页点击处理器
 * @param {Tab} tab - 被点击的标签页对象
 */
const handleTabClick = (pane: any) => {
  tabsStore.setActiveTab(pane.props.name);
  router.push(pane.props.name);
};

/**
 * 关闭标签页处理器
 * @param {string} path - 要关闭的标签页路径
 */
const handleTabClose = (path: string) => {
  const nextPath = tabsStore.removeTab(path);
  if (nextPath) {
    router.push(nextPath);
  } else if (
    tabsStore.tabs.length === 0 ||
    !tabsStore.tabs.find((t) => t.path === tabsStore.activeTab)
  ) {
    // 如果没有剩余标签或当前激活的被关闭且没有返回新路径，跳转到首页
    router.push("/dashboard");
  }
};

/**
 * 用户下拉菜单操作处理器
 * @param {string} command - 命令标识符
 */
const handleUserAction = (command: string) => {
  if (command === "logout") {
    ElMessageBox.confirm("确定要退出登录吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        userStore.logout();
        router.push("/login");
        ElMessage.success("已退出登录");
      })
      .catch(() => {});
  } else if (command === "profile") {
    router.push("/profile");
  }
};

const contextMenuRef = ref();
const contextMenuState = ref<ContextMenuState>({
  currentTab: null,
  canCloseLeft: false,
  canCloseRight: false,
  canCloseOthers: false,
  canCloseAll: false,
  x: 0,
  y: 0,
});

const contextMenuStyle = computed(() => ({
  left: `${contextMenuState.value.x}px`,
  top: `${contextMenuState.value.y}px`,
}));

/**
 * 标签页右键点击处理器
 * @param {MouseEvent} event - 鼠标事件对象
 * @param {Tab} tab - 被右键点击的标签页对象
 */
const handleTabRightClick = (event: MouseEvent, tab: Tab) => {
  const tabs = tabsStore.tabs;
  const index = tabs.findIndex((t: Tab) => t.path === tab.path);

  contextMenuState.value = {
    currentTab: tab,
    x: event.clientX,
    y: event.clientY,
    canCloseLeft: tabs.slice(0, index).some((t: Tab) => t.closable),
    canCloseRight: tabs.slice(index + 1).some((t: Tab) => t.closable),
    canCloseOthers: tabs.some((t: Tab) => t.closable && t.path !== tab.path),
    canCloseAll: tabs.some((t: Tab) => t.closable),
  };

  nextTick(() => {
    if (contextMenuRef.value) {
      contextMenuRef.value.handleOpen();
    }
  });
};

/**
 * 右键菜单命令处理器
 */
const handleContextMenuCommand = (command: string) => {
  const path = contextMenuState.value.currentTab?.path;
  if (!path) return;

  if (command === "closeLeft") {
    tabsStore.closeLeftTabs(path);
    // 如果当前激活的标签页在被关闭的范围内，则激活当前右键选中的标签页
    const isActiveTabClosed = !tabsStore.tabs.some(
      (t) => t.path === tabsStore.activeTab,
    );
    if (isActiveTabClosed) {
      tabsStore.setActiveTab(path);
      router.push(path);
    }
  } else if (command === "closeRight") {
    tabsStore.closeRightTabs(path);
    // 如果当前激活的标签页在被关闭的范围内，则激活当前右键选中的标签页
    const isActiveTabClosed = !tabsStore.tabs.some(
      (t) => t.path === tabsStore.activeTab,
    );
    if (isActiveTabClosed) {
      tabsStore.setActiveTab(path);
      router.push(path);
    }
  } else if (command === "closeOthers") {
    tabsStore.closeOtherTabs(path);
    if (tabsStore.activeTab !== path) {
      tabsStore.setActiveTab(path);
      router.push(path);
    }
  } else if (command === "closeAll") {
    tabsStore.closeAllTabs();
    router.push("/dashboard");
  }
};

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const menuStore = useMenuStore();
const tabsStore = useTabsStore();
const tabsRef = ref<any>(null);

const iconMap = {
  "grid-outline": Grid,
  "people-outline": UserIcon,
  "shield-checkmark-outline": Lock,
  "menu-outline": MenuIcon,
  "settings-outline": Setting,
  "person-outline": personOutline,
  "rocket-outline": personOutline,
  "bar-chart-outline": Grid,
  "document-text-outline": Grid,
};

const menuOptions = computed(() => {
  return menuStore.sortedMenuList.map((item) => ({
    label: item.name,
    key: item.path,
    icon: iconMap[item.icon],
    children:
      item.children && item.children.length > 0
        ? item.children.map((child) => ({
            label: child.name,
            key: child.path,
            icon: iconMap[child.icon],
          }))
        : null,
  }));
});

const activeKey = computed(() => {
  return route.path;
});

const breadcrumbs = computed(() => {
  const matched = route.matched.filter((item) => item.meta?.title);
  return matched.map((item) => ({
    title: item.meta.title,
    path: item.path,
  }));
});

const handleMenuSelect = (key) => {
  router.push(key);
};

// 监听路由变化，自动添加标签页
watch(
  () => route.path,
  (newPath) => {
    if (route.meta?.title && newPath !== "/dashboard") {
      tabsStore.addTab({
        path: newPath,
        title: route.meta.title,
        closable: newPath !== "/dashboard",
      });
    }
  },
  { immediate: true },
);

// 初始化时加载菜单数据
onMounted(() => {
  menuStore.loadMenuList();
});
</script>

<style scoped lang="scss">
.main-layout {
  height: 100vh;
}

.sidebar {
  background: #fff;
  border-right: 1px solid #e4e7ed;
  transition: width 0.3s;
  position: relative;

  .el-menu {
    border-right: none;
    height: calc(100vh - 64px - 50px);
    overflow-y: auto;
  }

  :deep(.el-menu-item) {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.menu-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: #606266;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  border-bottom: 1px solid #e4e7ed;
}

.collapse-trigger {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #e4e7ed;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background-color: #f5f7fa;
  }
}

.header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.tabs-container {
  height: 40px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: flex-start;
  padding: 0 12px;
  overflow-x: auto;
  overflow-y: hidden;
  justify-content: flex-start; /* 确保内容从左侧开始 */
}

.tabs-container :deep(.el-tabs__header) {
  margin: 0;
  flex-grow: 1; /* 确保标签页占据可用空间 */
}

.tabs-container :deep(.el-tabs__nav-wrap) {
  display: flex;
  align-items: center;
  justify-content: flex-start; /* 确保标签页导航从左侧开始 */
}

.tabs-container :deep(.el-tabs__nav) {
  border: none;
  display: flex;
  flex-shrink: 0; /* 防止标签页收缩 */
}

.tabs-container :deep(.el-tabs__item) {
  border: none;
  background: #f5f7fa;
  margin-right: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.tabs-container :deep(.el-tabs__item.is-active) {
  background: #409eff;
  color: #fff;
}

.tabs-container :deep(.el-tabs__item.is-active .el-icon-close) {
  color: #fff;
}

.tabs-container :deep(.el-tabs__item:hover) {
  background: #e4e7ed;
}

.tabs-container :deep(.el-tabs__nav-next),
.tabs-container :deep(.el-tabs__nav-prev) {
  line-height: 40px;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 12px;
  border-radius: 8px;
  transition: background-color 0.3s;

  &:hover {
    background-color: #f5f7fa;
  }
}

.username {
  font-size: 14px;
  color: #303133;
}

.content {
  background: #f5f7fa;
  padding: 24px;
  overflow: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.tabs-wrapper {
  position: relative;
}

.tab-item-label {
  display: inline-block;
  padding: 0 4px;
}

.context-menu-dropdown {
  position: fixed;
  z-index: 9999;
}

.context-menu-trigger {
  position: fixed;
  width: 0;
  height: 0;
  visibility: hidden;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
