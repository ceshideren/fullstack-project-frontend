import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";

const STORAGE_KEY = "vue3_admin_tabs";

/**
 * 标签页管理 Store
 * 用于管理多标签页的打开、关闭、切换等操作
 * 支持 localStorage 持久化
 */
export const useTabsStore = defineStore("tabs", () => {
  const tabs = ref([]);
  const activeTab = ref("/");
  let _isRestoring = false;

  const loadFromStorage = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data && Array.isArray(data.tabs)) {
          _isRestoring = true;
          tabs.value = data.tabs;
          activeTab.value = data.activeTab || "/";
          _isRestoring = false;
          return true;
        }
      }
    } catch (error) {
      console.error("恢复标签页数据失败:", error);
    }
    return false;
  };

  const saveToStorage = () => {
    if (_isRestoring) return;
    try {
      const data = {
        tabs: tabs.value,
        activeTab: activeTab.value,
        timestamp: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("保存标签页数据失败:", error);
    }
  };

  watch(
    [tabs, activeTab],
    () => {
      saveToStorage();
    },
    { deep: true },
  );

  const isInitialized = loadFromStorage();

  if (!isInitialized) {
    tabs.value = [
      {
        path: "/dashboard",
        title: "首页",
        closable: false,
      },
    ];
    activeTab.value = "/dashboard";
  }

  /**
   * 添加标签页
   * @param {Object} tab - 标签页对象 { path, title, closable }
   */
  const addTab = (tab) => {
    if (tab.path === "/cockpit") return;
    const exists = tabs.value.find((t) => t.path === tab.path);
    if (!exists) {
      tabs.value.push({
        path: tab.path,
        title: tab.title,
        closable: tab.closable !== false,
      });
    }
    activeTab.value = tab.path;
  };

  /**
   * 移除标签页
   * @param {String} path - 要移除的标签页路径
   */
  const removeTab = (path) => {
    const index = tabs.value.findIndex((t) => t.path === path);
    if (index === -1) return;

    const tab = tabs.value[index];
    if (!tab.closable) return;

    tabs.value.splice(index, 1);

    // 如果关闭的是当前激活的标签页，则激活相邻的标签页
    if (activeTab.value === path) {
      if (tabs.value.length > 0) {
        // 优先激活右侧标签页，如果没有则激活左侧
        const nextTab = tabs.value[index] || tabs.value[index - 1];
        activeTab.value = nextTab.path;
        return nextTab.path;
      }
    }
    return null;
  };

  /**
   * 关闭左侧标签页
   * @param {String} path - 基准标签页路径
   */
  const closeLeftTabs = (path) => {
    const index = tabs.value.findIndex((t) => t.path === path);
    if (index <= 0) return;

    tabs.value = tabs.value.filter((tab, i) => {
      return i >= index || !tab.closable;
    });
  };

  /**
   * 关闭右侧标签页
   * @param {String} path - 基准标签页路径
   */
  const closeRightTabs = (path) => {
    const index = tabs.value.findIndex((t) => t.path === path);
    if (index === -1) return;

    tabs.value = tabs.value.filter((tab, i) => {
      return i <= index || !tab.closable;
    });
  };

  /**
   * 关闭其他标签页
   * @param {String} path - 要保留的标签页路径
   */
  const closeOtherTabs = (path) => {
    tabs.value = tabs.value.filter((tab) => {
      return tab.path === path || !tab.closable;
    });
  };

  /**
   * 关闭所有标签页（除了不可关闭的）
   */
  const closeAllTabs = () => {
    tabs.value = tabs.value.filter((tab) => !tab.closable);
    if (tabs.value.length > 0) {
      activeTab.value = tabs.value[0].path;
    } else {
      activeTab.value = "/dashboard";
      tabs.value = [
        {
          path: "/dashboard",
          title: "首页",
          closable: false,
        },
      ];
    }
  };

  /**
   * 设置当前激活的标签页
   * @param {String} path - 标签页路径
   */
  const setActiveTab = (path) => {
    activeTab.value = path;
  };

  return {
    tabs,
    activeTab,
    isInitialized,
    addTab,
    removeTab,
    closeLeftTabs,
    closeRightTabs,
    closeOtherTabs,
    closeAllTabs,
    setActiveTab,
  };
});
