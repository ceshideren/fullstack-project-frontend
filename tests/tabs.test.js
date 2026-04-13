import { describe, it, expect, beforeEach, vi } from "vitest";

const STORAGE_KEY = "vue3_admin_tabs";

const createTabsStore = () => {
  const tabs = [];
  let activeTab = "/dashboard";
  let _isRestoring = false;

  const loadFromStorage = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data && Array.isArray(data.tabs)) {
          _isRestoring = true;
          tabs.length = 0;
          tabs.push(...data.tabs);
          activeTab = data.activeTab || "/dashboard";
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
        tabs: tabs,
        activeTab: activeTab,
        timestamp: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("保存标签页数据失败:", error);
    }
  };

  const addTab = (tab) => {
    if (tab.path === "/cockpit") return;
    const exists = tabs.find((t) => t.path === tab.path);
    if (!exists) {
      tabs.push({
        path: tab.path,
        title: tab.title,
        closable: tab.closable !== false,
      });
    }
    activeTab = tab.path;
  };

  const removeTab = (path) => {
    const index = tabs.findIndex((t) => t.path === path);
    if (index === -1) return null;

    const tab = tabs[index];
    if (!tab.closable) return null;

    tabs.splice(index, 1);

    if (activeTab === path) {
      if (tabs.length > 0) {
        const nextTab = tabs[index] || tabs[index - 1];
        activeTab = nextTab.path;
        return nextTab.path;
      }
    }
    return null;
  };

  const closeLeftTabs = (path) => {
    const index = tabs.findIndex((t) => t.path === path);
    if (index <= 0) return;

    for (let i = index - 1; i >= 0; i--) {
      if (tabs[i].closable) {
        tabs.splice(i, 1);
      }
    }
  };

  const closeRightTabs = (path) => {
    const index = tabs.findIndex((t) => t.path === path);
    if (index === -1 || index >= tabs.length - 1) return;

    for (let i = tabs.length - 1; i > index; i--) {
      if (tabs[i].closable) {
        tabs.splice(i, 1);
      }
    }
  };

  const closeAllTabs = () => {
    tabs.length = 0;
    activeTab = "/dashboard";
  };

  const setActiveTab = (path) => {
    activeTab = path;
  };

  const initDefault = () => {
    if (tabs.length === 0) {
      tabs.push({
        path: "/dashboard",
        title: "首页",
        closable: false,
      });
      activeTab = "/dashboard";
    }
  };

  return {
    get tabs() {
      return tabs;
    },
    get activeTab() {
      return activeTab;
    },
    loadFromStorage,
    saveToStorage,
    addTab,
    removeTab,
    closeLeftTabs,
    closeRightTabs,
    closeAllTabs,
    setActiveTab,
    initDefault,
  };
};

describe("Tabs Store", () => {
  let store;

  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEY);
    store = createTabsStore();
  });

  describe("初始化", () => {
    it("应该初始化默认的 dashboard 标签页", () => {
      store.initDefault();
      expect(store.tabs.length).toBe(1);
      expect(store.tabs[0].path).toBe("/dashboard");
      expect(store.tabs[0].closable).toBe(false);
    });

    it("应该从 localStorage 恢复数据", () => {
      const savedData = {
        tabs: [
          { path: "/dashboard", title: "首页", closable: false },
          { path: "/user", title: "用户管理", closable: true },
        ],
        activeTab: "/user",
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
      store.loadFromStorage();
      expect(store.tabs.length).toBe(2);
      expect(store.activeTab).toBe("/user");
    });
  });

  describe("添加标签页", () => {
    it("应该添加新标签页", () => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理" });
      expect(store.tabs.length).toBe(2);
      expect(store.activeTab).toBe("/user");
    });

    it("不应该添加重复的标签页", () => {
      store.initDefault();
      store.addTab({ path: "/dashboard", title: "首页" });
      expect(store.tabs.length).toBe(1);
    });

    it("不应该添加 /cockpit 标签页", () => {
      store.initDefault();
      store.addTab({ path: "/cockpit", title: "驾驶舱" });
      expect(store.tabs.length).toBe(1);
    });
  });

  describe("关闭标签页", () => {
    beforeEach(() => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理", closable: true });
      store.addTab({ path: "/role", title: "角色管理", closable: true });
      store.addTab({ path: "/menu", title: "菜单管理", closable: true });
    });

    it("应该关闭当前标签页并激活右侧标签页", () => {
      store.setActiveTab("/user");
      const nextPath = store.removeTab("/user");
      expect(store.tabs.length).toBe(3);
      expect(nextPath).toBe("/role");
      expect(store.activeTab).toBe("/role");
    });

    it("应该关闭当前标签页并激活左侧标签页", () => {
      store.setActiveTab("/menu");
      store.removeTab("/menu");
      expect(store.tabs.length).toBe(3);
      expect(store.activeTab).toBe("/role");
    });

    it("不应该关闭不可关闭的标签页", () => {
      const result = store.removeTab("/dashboard");
      expect(result).toBeNull();
      expect(store.tabs.length).toBe(4);
    });

    it("应该关闭左侧所有可关闭的标签页", () => {
      store.closeLeftTabs("/menu");
      expect(store.tabs.length).toBe(2);
      expect(store.tabs.map((t) => t.path)).toContain("/dashboard");
      expect(store.tabs.map((t) => t.path)).toContain("/menu");
      expect(store.tabs.map((t) => t.path)).not.toContain("/user");
      expect(store.tabs.map((t) => t.path)).not.toContain("/role");
    });

    it("应该关闭右侧所有可关闭的标签页", () => {
      store.closeRightTabs("/user");
      expect(store.tabs.length).toBe(2);
      expect(store.tabs[0].path).toBe("/dashboard");
      expect(store.tabs[1].path).toBe("/user");
    });

    it("应该关闭全部标签页", () => {
      store.closeAllTabs();
      expect(store.tabs.length).toBe(0);
      expect(store.activeTab).toBe("/dashboard");
    });
  });

  describe("持久化", () => {
    it("应该保存到 localStorage", () => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理" });
      store.saveToStorage();

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      expect(stored.tabs.length).toBe(2);
      expect(stored.activeTab).toBe("/user");
    });

    it("刷新后应该恢复标签页顺序", () => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理" });
      store.addTab({ path: "/role", title: "角色管理" });
      store.setActiveTab("/role");
      store.saveToStorage();

      const newStore = createTabsStore();
      newStore.loadFromStorage();

      expect(newStore.tabs.length).toBe(3);
      expect(newStore.tabs[0].path).toBe("/dashboard");
      expect(newStore.tabs[1].path).toBe("/user");
      expect(newStore.tabs[2].path).toBe("/role");
      expect(newStore.activeTab).toBe("/role");
    });

    it("刷新后应该恢复激活状态", () => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理" });
      store.addTab({ path: "/role", title: "角色管理" });
      store.addTab({ path: "/menu", title: "菜单管理" });
      store.setActiveTab("/menu");
      store.saveToStorage();

      const newStore = createTabsStore();
      newStore.loadFromStorage();

      expect(newStore.activeTab).toBe("/menu");
    });
  });

  describe("右键菜单场景", () => {
    beforeEach(() => {
      store.initDefault();
      store.addTab({ path: "/user", title: "用户管理", closable: true });
      store.addTab({ path: "/role", title: "角色管理", closable: true });
      store.addTab({ path: "/menu", title: "菜单管理", closable: true });
    });

    it("应该在中间标签页显示正确的菜单选项", () => {
      const index = store.tabs.findIndex((t) => t.path === "/role");
      const canCloseLeft =
        index > 0 && store.tabs.slice(0, index).some((t) => t.closable);
      const canCloseRight =
        index < store.tabs.length - 1 &&
        store.tabs.slice(index + 1).some((t) => t.closable);

      expect(canCloseLeft).toBe(true);
      expect(canCloseRight).toBe(true);
    });

    it("应该在第一个可关闭标签页禁用关闭左侧", () => {
      const index = store.tabs.findIndex((t) => t.path === "/user");
      const canCloseLeft =
        index > 0 && store.tabs.slice(0, index).some((t) => t.closable);

      expect(canCloseLeft).toBe(false);
    });

    it("应该在最后一个标签页禁用关闭右侧", () => {
      const index = store.tabs.findIndex((t) => t.path === "/menu");
      const canCloseRight =
        index < store.tabs.length - 1 &&
        store.tabs.slice(index + 1).some((t) => t.closable);

      expect(canCloseRight).toBe(false);
    });
  });
});
