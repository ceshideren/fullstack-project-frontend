/*
 * @Author: Donghao Chen
 * @LastEditors: Donghao Chen
 * @Description:
 */
import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import { ElMessage } from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import VScaleScreen from "v-scale-screen";
import App from "./App.vue";
import router from "./router";
// 移除 mock，使用真实后端
// import "./mock";

const app = createApp(App);
const pinia = createPinia();

// 注册所有 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.use(pinia);
app.use(ElementPlus);
app.config.globalProperties.$message = ElMessage;
app.use(VScaleScreen);
app.use(router);

app.mount("#app");
