import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useTabsStore } from "../tabs";

describe("Tabs Store - 标签页关闭逻辑", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  describe("初始状态", () => {
    it("应该初始化一个默认的首页标签页", () => {
      const tabsStore = useTabsStore();
      expect(tabsStore.tabs).toHaveLength(1);
      expect(tabsStore.tabs[0].path).toBe("/dashboard");
      expect(tabsStore.tabs[0].closable).toBe(false);
    });
  });

  describe("添加标签页", () => {
    it("应该正确添加新的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({
        path: "/test",
        title: "测试页面",
        closable: true,
      });

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs[1].path).toBe("/test");
      expect(tabsStore.tabs[1].title).toBe("测试页面");
      expect(tabsStore.tabs[1].closable).toBe(true);
    });

    it("不应该添加重复的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/test", title: "测试", closable: true });
      tabsStore.addTab({ path: "/test", title: "测试2", closable: true });

      expect(tabsStore.tabs).toHaveLength(2);
    });
  });

  describe("关闭标签页 - closeOtherTabs", () => {
    it("应该保留指定的标签页并关闭其他所有可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });
      tabsStore.addTab({ path: "/page3", title: "页面3", closable: true });

      tabsStore.closeOtherTabs("/page2");

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/dashboard");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page2");
      expect(tabsStore.tabs.map((t) => t.path)).not.toContain("/page1");
      expect(tabsStore.tabs.map((t) => t.path)).not.toContain("/page3");
    });

    it("不应该关闭不可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: false });

      tabsStore.closeOtherTabs("/page1");

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/dashboard");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page1");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page2");
    });

    it("当只有一个可关闭标签页时应该只保留首页和当前标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });

      tabsStore.closeOtherTabs("/page1");

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/dashboard");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page1");
    });

    it("当只有首页和当前可关闭标签页时应该保留两者", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });

      tabsStore.closeOtherTabs("/page1");

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs[0].path).toBe("/dashboard");
      expect(tabsStore.tabs[1].path).toBe("/page1");
    });
  });

  describe("关闭标签页 - closeRightTabs", () => {
    it("应该关闭指定标签页右侧的所有可关闭标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });
      tabsStore.addTab({ path: "/page3", title: "页面3", closable: true });
      tabsStore.addTab({ path: "/page4", title: "页面4", closable: true });

      tabsStore.closeRightTabs("/page2");

      expect(tabsStore.tabs).toHaveLength(3);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/dashboard");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page1");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page2");
      expect(tabsStore.tabs.map((t) => t.path)).not.toContain("/page3");
      expect(tabsStore.tabs.map((t) => t.path)).not.toContain("/page4");
    });

    it("当指定标签页在最后时不应该关闭任何标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });

      tabsStore.closeRightTabs("/page2");

      expect(tabsStore.tabs).toHaveLength(3);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page2");
    });

    it("不应该关闭不可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: false });
      tabsStore.addTab({ path: "/page3", title: "页面3", closable: true });

      tabsStore.closeRightTabs("/page1");

      expect(tabsStore.tabs).toHaveLength(3);
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page2");
      expect(tabsStore.tabs.map((t) => t.path)).toContain("/page3");
    });
  });

  describe("关闭标签页 - closeAllTabs", () => {
    it("应该关闭所有可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });
      tabsStore.addTab({ path: "/page3", title: "页面3", closable: true });

      tabsStore.closeAllTabs();

      expect(tabsStore.tabs).toHaveLength(0);
      expect(tabsStore.activeTab).toBe("/");
    });

    it("应该保留不可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: false });

      tabsStore.closeAllTabs();

      expect(tabsStore.tabs).toHaveLength(1);
      expect(tabsStore.tabs[0].path).toBe("/page1");
    });
  });

  describe("移除标签页 - removeTab", () => {
    it("应该正确移除指定的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });

      tabsStore.removeTab("/page1");

      expect(tabsStore.tabs).toHaveLength(2);
      expect(tabsStore.tabs.map((t) => t.path)).not.toContain("/page1");
    });

    it("不应该移除不可关闭的标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: false });

      const result = tabsStore.removeTab("/page1");

      expect(tabsStore.tabs).toHaveLength(1);
      expect(result).toBeUndefined();
    });

    it("关闭当前激活标签页时应该自动激活相邻标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });
      tabsStore.setActiveTab("/page1");

      const nextPath = tabsStore.removeTab("/page1");

      expect(tabsStore.activeTab).toBe("/page2");
    });

    it("当关闭最后一个可关闭标签页时应该自动激活相邻标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.setActiveTab("/page1");

      tabsStore.removeTab("/page1");

      expect(tabsStore.tabs).toHaveLength(1);
      expect(tabsStore.tabs[0].path).toBe("/dashboard");
    });
  });

  describe("边界条件测试", () => {
    it("仅剩一个标签页时关闭其他操作应该保留首页", () => {
      const tabsStore = useTabsStore();

      tabsStore.closeOtherTabs("/dashboard");

      expect(tabsStore.tabs).toHaveLength(1);
      expect(tabsStore.tabs[0].path).toBe("/dashboard");
    });

    it("关闭所有标签页后应该重置 activeTab", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.setActiveTab("/page1");

      tabsStore.closeAllTabs();

      expect(tabsStore.activeTab).toBe("/");
    });

    it("连续关闭操作应该正确处理", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.addTab({ path: "/page2", title: "页面2", closable: true });
      tabsStore.addTab({ path: "/page3", title: "页面3", closable: true });

      tabsStore.closeRightTabs("/page1");
      expect(tabsStore.tabs).toHaveLength(2);

      tabsStore.closeOtherTabs("/dashboard");
      expect(tabsStore.tabs).toHaveLength(1);
    });

    it("关闭不存在的标签页应该不报错", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });

      expect(() => {
        tabsStore.closeRightTabs("/nonexistent");
        tabsStore.closeOtherTabs("/nonexistent");
        tabsStore.removeTab("/nonexistent");
      }).not.toThrow();
    });
  });

  describe("激活状态管理", () => {
    it("应该正确设置激活标签页", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.setActiveTab("/page1");

      expect(tabsStore.activeTab).toBe("/page1");
    });

    it("激活标签页改变后应该触发更新", () => {
      const tabsStore = useTabsStore();
      tabsStore.addTab({ path: "/page1", title: "页面1", closable: true });
      tabsStore.setActiveTab("/page1");

      const initialTabsLength = tabsStore.tabs.length;
      tabsStore.setActiveTab("/dashboard");

      expect(tabsStore.activeTab).toBe("/dashboard");
      expect(tabsStore.tabs.length).toBe(initialTabsLength);
    });
  });
});
