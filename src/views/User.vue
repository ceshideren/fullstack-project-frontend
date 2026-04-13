<template>
  <div class="user-page">
    <el-card shadow="hover">
      <div class="toolbar">
        <div class="search-group">
          <el-input
            v-model="searchParams.keyword"
            placeholder="搜索用户名/邮箱"
            clearable
            style="width: 240px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select
            v-model="searchParams.status"
            placeholder="状态"
            clearable
            style="width: 120px"
          >
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增用户
        </el-button>
      </div>

      <el-table
        :data="tableData"
        :loading="loading"
        style="margin-top: 16px; width: 100%"
        stripe
        border
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="用户信息" width="200">
          <template #default="{ row }">
            <div style="display: flex; align-items: center; gap: 12px">
              <el-avatar :src="row.avatar" :size="40" />
              <div>
                <div style="font-weight: 500">{{ row.nickname }}</div>
                <div style="font-size: 12px; color: #999">
                  {{ row.username }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column label="角色" width="120">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.role }}</el-tag>
          </template>
        </el-table-column>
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
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="180" fixed="right">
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

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 16px; text-align: right"
      />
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
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="formData.roleId" placeholder="请选择角色">
            <el-option label="超级管理员" :value="1" />
            <el-option label="管理员" :value="2" />
            <el-option label="普通用户" :value="3" />
          </el-select>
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
import { Search, Plus } from "@element-plus/icons-vue";
import { getUserList, createUser, updateUser, deleteUser } from "@/api/user";

const message = {
  success: (msg) => ElMessage.success(msg),
  error: (msg) => ElMessage.error(msg),
};

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("新增用户");
const formRef = ref(null);

const searchParams = reactive({
  keyword: "",
  status: null,
});

const formData = reactive({
  id: null,
  username: "",
  nickname: "",
  email: "",
  phone: "",
  roleId: null,
  status: true,
});

const rules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  nickname: [{ required: true, message: "请输入昵称", trigger: "blur" }],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: "email", message: "邮箱格式不正确", trigger: "blur" },
  ],
};

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 表格数据
const tableData = ref([]);

const loadData = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    };

    // 添加搜索条件
    if (searchParams.keyword) {
      params.keyword = searchParams.keyword.trim();
    }
    if (searchParams.status !== null && searchParams.status !== undefined) {
      params.status = searchParams.status;
    }

    const res = await getUserList(params);
    tableData.value = res.list || [];
    pagination.total = res.total || 0;
  } catch (error) {
    message.error("加载用户列表失败");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
};

const handleReset = () => {
  searchParams.keyword = "";
  searchParams.status = null;
  pagination.page = 1;
  loadData();
};

const handleAdd = () => {
  modalTitle.value = "新增用户";
  Object.assign(formData, {
    id: null,
    username: "",
    nickname: "",
    email: "",
    phone: "",
    roleId: null,
    status: true,
  });
  showModal.value = true;
};

const handleEdit = (row) => {
  modalTitle.value = "编辑用户";
  Object.assign(formData, {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    email: row.email,
    phone: row.phone,
    roleId: row.roleId,
    status: row.status === 1,
  });
  showModal.value = true;
};

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除用户 "${row.nickname}" 吗？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await deleteUser(row.id);
        message.success("删除成功");
        loadData();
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

    const submitData = {
      ...formData,
      status: formData.status ? 1 : 0,
    };

    if (formData.id) {
      await updateUser(formData.id, submitData);
      message.success("编辑成功");
    } else {
      await createUser(submitData);
      message.success("新增成功");
    }

    showModal.value = false;
    loadData();
  } catch (error) {
    if (error && typeof error === "object") {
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
.user-page {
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
