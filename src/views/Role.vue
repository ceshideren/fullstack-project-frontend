<template>
  <div class="role-page">
    <el-card shadow="hover">
      <div class="toolbar">
        <div class="search-group">
          <el-input
            v-model="searchParams.keyword"
            placeholder="搜索角色名称"
            clearable
            style="width: 240px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增角色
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
        <el-table-column prop="name" label="角色名称" />
        <el-table-column prop="code" label="角色编码" />
        <el-table-column
          prop="description"
          label="角色描述"
          show-overflow-tooltip
        />
        <el-table-column label="权限数量" width="120">
          <template #default="{ row }">
            <el-tag type="info" size="small"
              >{{ row.permissionCount }} 项</el-tag
            >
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
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入角色描述"
            :rows="3"
          />
        </el-form-item>
        <!-- <el-form-item label="权限配置" prop="permissionIds">
          <el-tree
            ref="treeRef"
            :data="permissionTree"
            :props="treeProps"
            show-checkbox
            node-key="id"
            :default-checked-keys="formData.permissionIds"
            @check="handlePermissionChange"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="formData.status" />
        </el-form-item>-->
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
import request from "@/utils/request";

const message = {
  success: (msg) => ElMessage.success(msg),
  error: (msg) => ElMessage.error(msg),
};

const loading = ref(false);
const showModal = ref(false);
const modalTitle = ref("新增角色");
const formRef = ref(null);

const searchParams = reactive({
  keyword: "",
});

const formData = reactive({
  id: null,
  name: "",
  code: "",
  description: "",
  permissionIds: [],
  status: true,
});

const rules = {
  name: [{ required: true, message: "请输入角色名称", trigger: "blur" }],
  code: [{ required: true, message: "请输入角色编码", trigger: "blur" }],
};

const treeRef = ref(null);
const treeProps = {
  children: "children",
  label: "name",
};

const permissionTree = ref([]);

const tableData = ref([]);

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

const loadPermissions = async () => {
  const list = await request.get("/permissions/list");
  permissionTree.value = list.filter((item) => item.code !== "dashboard:view");
};
const loadData = async () => {
  loading.value = true;
  try {
    const params = {};
    if (searchParams.keyword) {
      params.keyword = searchParams.keyword.trim();
    }
    const response = await request.post("/roles/list", params);
    tableData.value = response;
    pagination.total = response.length;
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  loadData();
  message.success("搜索成功");
};

const handleReset = () => {
  searchParams.keyword = "";
  pagination.page = 1;
  loadData();
};

const handleAdd = () => {
  modalTitle.value = "新增角色";
  Object.assign(formData, {
    id: null,
    name: "",
    code: "",
    description: "",
    permissionIds: [],
    status: true,
  });
  showModal.value = true;
  treeRef.value?.setCheckedKeys([]);
};

const handleEdit = (row) => {
  modalTitle.value = "编辑角色";
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    description: row.description,
    permissionIds: row.permissionIds || [],
    status: row.status === 1,
  });
  showModal.value = true;
  setTimeout(() => {
    treeRef.value?.setCheckedKeys(formData.permissionIds);
  }, 0);
};

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除角色 "${row.name}" 吗？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await request.delete(`/roles/${row.id}`);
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

const handlePermissionChange = () => {
  formData.permissionIds = treeRef.value?.getCheckedKeys() || [];
};

const handleSubmit = async () => {
  try {
    await formRef.value?.validate();
    // 校验权限：必须选择至少一个权限（排除首页后的全部页面）
    // if (formData.permissionIds.length === 0) {
    //   return message.error("请至少选择一个权限（首页除外）");
    // }

    const submitData = {
      ...formData,
      status: formData.status ? 1 : 0,
    };

    if (formData.id) {
      await request.put(`/roles/${formData.id}`, submitData);
      message.success("编辑成功");
    } else {
      await request.post("/roles", submitData);
      message.success("新增成功");
    }
    showModal.value = false;
    loadData();
  } catch (error) {
    message.error("操作失败，请重试");
  }
};

onMounted(() => {
  loadData();
  loadPermissions();
});
</script>

<style scoped>
.role-page {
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
