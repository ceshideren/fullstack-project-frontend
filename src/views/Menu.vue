<template>
  <div class="menu-page">
    <el-card shadow="hover">
      <div class="toolbar">
        <div class="search-group">
          <el-input
            v-model="searchParams.keyword"
            placeholder="搜索菜单名称"
            clearable
            style="width: 240px"
          >
            <template #prefix>
              <el-icon>
                <Search />
              </el-icon>
            </template>
          </el-input>
          <el-button type="primary" @click="handleSearch">
            <el-icon>
              <Search />
            </el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
        <el-button type="primary" @click="handleAdd">
          <el-icon>
            <Plus />
          </el-icon>
          新增菜单
        </el-button>
      </div>

      <el-table
        :data="tableData"
        :loading="loading"
        style="margin-top: 16px; width: 100%"
        stripe
        border
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column label="菜单名称" width="280">
          <template #default="{ row, $index }">
            <div style="display: flex; align-items: center; gap: 8px">
              <span style="min-width: 40px; color: #909399; font-size: 12px">
                {{ getMenuIndex(row, $index) }}
              </span>
              <!-- <el-icon :size="18">
                <component :is="iconMap[row.icon]" />
              </el-icon> -->
              <span :style="{ marginLeft: row.parentId ? '20px' : '0' }">{{
                row.name
              }}</span>
              <el-tag v-if="row.parentId" type="info" size="small"
                >子菜单</el-tag
              >
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="菜单路径" width="150" />
        <el-table-column prop="component" label="组件路径" width="120" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 1 ? 'success' : 'danger'"
              size="small"
            >
              {{ row.status === 1 ? "启用" : "禁用" }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" text @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button
              type="danger"
              size="small"
              text
              @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="showModal"
      :title="modalTitle"
      width="500px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="菜单名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="菜单路径" prop="path">
          <el-input v-model="formData.path" placeholder="请输入菜单路径" />
        </el-form-item>
        <el-form-item label="父菜单" prop="parentId">
          <el-select
            v-model="formData.parentId"
            placeholder="选择父菜单（可选）"
            clearable
          >
            <el-option label="无（顶级菜单）" :value="null" />
            <el-option
              v-for="menu in parentMenuOptions"
              :key="menu.id"
              :label="menu.name"
              :value="menu.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="formData.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component">
          <el-input v-model="formData.component" placeholder="请输入组件路径" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="formData.sort"
            placeholder="请输入排序"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="formData.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showModal = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Search,
  Plus,
  Grid,
  User,
  Box,
  Menu as MenuIcon,
  Setting,
} from "@element-plus/icons-vue";
import { useMenuStore } from "@/stores/menu";
import request from "@/utils/request";

const message = {
  success: (msg) => ElMessage.success(msg),
  error: (msg) => ElMessage.error(msg),
};

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("新增菜单");
const formRef = ref(null);
const menuStore = useMenuStore();

const searchParams = reactive({
  keyword: "",
});

const formData = reactive({
  id: null,
  name: "",
  path: "",
  icon: "",
  component: "",
  sort: 0,
  status: true,
  parentId: null,
});

const rules = {
  name: [{ required: true, message: "请输入菜单名称", trigger: "blur" }],
  path: [{ required: true, message: "请输入菜单路径", trigger: "blur" }],
};

const iconMap = {
  "grid-outline": Grid,
  "people-outline": User,
  "shield-checkmark-outline": Box,
  "menu-outline": MenuIcon,
  "settings-outline": Setting,
};

const tableData = ref([]);

// 获取可作为父菜单的菜单项（只有顶级菜单）
const parentMenuOptions = ref([]);

// 获取菜单索引
const getMenuIndex = (row, index) => {
  if (!row.parentId) {
    // 顶级菜单，显示序号
    return index + 1;
  } else {
    // 子菜单，显示父级索引.子级索引
    const parentIndex =
      tableData.value.findIndex((item) => item.id === row.parentId) + 1;
    const childIndex =
      tableData.value[parentIndex - 1]?.children.findIndex(
        (child) => child.id === row.id,
      ) + 1;
    return `${parentIndex}.${childIndex}`;
  }
};

// 将平铺的菜单列表转换为树形结构
const buildMenuTree = (list) => {
  const map = {};
  const tree = [];

  list.forEach((item) => {
    map[item.id] = { ...item, children: [] };
  });

  list.forEach((item) => {
    if (item.parentId === null || item.parentId === undefined) {
      tree.push(map[item.id]);
    } else {
      if (map[item.parentId]) {
        map[item.parentId].children.push(map[item.id]);
      }
    }
  });

  return tree;
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await request.post("/menus/list", {
      keyword: searchParams.keyword,
    });
    const list = res.map((item) => ({
      ...item,
      status: item.status === 1 ? true : false, // 将后端返回的数字状态转换为布尔值
    }));
    tableData.value = buildMenuTree(list);
    parentMenuOptions.value = list.filter((item) => !item.parentId);
  } catch (error) {
    console.error("加载菜单失败:", error);
    message.error("加载菜单失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

const handleSearch = async () => {
  loading.value = true;
  try {
    const res = await request.post("/menus/list", {
      keyword: searchParams.keyword,
    });
    const list = res.map((item) => ({
      ...item,
      status: item.status === 1 ? true : false,
    }));
    tableData.value = buildMenuTree(list);
    parentMenuOptions.value = list.filter((item) => !item.parentId);
  } catch (error) {
    console.error("搜索失败:", error);
    message.error("搜索失败，请稍后重试");
  } finally {
    loading.value = false;
  }
};

const handleReset = () => {
  searchParams.keyword = "";
  loadData();
};

const handleAdd = () => {
  modalTitle.value = "新增菜单";
  Object.assign(formData, {
    id: null,
    name: "",
    path: "",
    icon: "",
    component: "",
    sort: 0,
    status: true,
    parentId: null,
  });
  showModal.value = true;
};

const handleEdit = (row) => {
  modalTitle.value = "编辑菜单";
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    path: row.path,
    icon: row.icon,
    component: row.component,
    sort: row.sort,
    status: row.status === 1,
    parentId: row.parentId || null,
  });
  showModal.value = true;
};

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除菜单 "${row.name}" 吗？（如有子菜单将一并删除）`,
    "提示",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    },
  )
    .then(async () => {
      try {
        await request.delete(`/menus/${row.id}`);
        message.success("删除成功");
        loadData();
        // 同步更新左侧菜单
        await menuStore.loadMenuList();
      } catch (error) {
        message.error("删除失败，请重试");
      }
    })
    .catch(() => {});
};

const handleDialogClose = () => {
  formRef.value?.clearValidate();
};

const handleSubmit = async () => {
  try {
    await formRef.value?.validate();

    // 准备数据
    const submitData = {
      ...formData,
      status: formData.status ? 1 : 0,
    };

    if (formData.id) {
      // 编辑菜单
      await request.put(`/menus/${formData.id}`, submitData);
      message.success("编辑成功");
    } else {
      // 新增菜单
      await request.post("/menus", submitData);
      message.success("新增成功");
    }

    showModal.value = false;
    loadData();
    // 同步更新左侧菜单
    await menuStore.loadMenuList();
  } catch (error) {
    if (error && typeof error === "object") {
      // 表单验证错误
      return;
    }
    message.error("操作失败，请重试");
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.menu-page {
  padding: 0;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.search-group {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
