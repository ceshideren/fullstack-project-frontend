<template>
  <div class="profile-page">
    <div class="profile-container">
      <!-- 用户信息卡片 -->
      <el-card shadow="hover" class="profile-card">
        <div class="profile-header">
          <div class="avatar-section">
            <el-avatar :src="userInfo.avatar" :size="120" />
            <el-button
              type="primary"
              size="small"
              @click="showAvatarUpload = true"
              style="margin-top: 12px"
            >
              <el-icon><Upload /></el-icon>
              更换头像
            </el-button>
          </div>
          <div class="user-info-section">
            <h2>{{ userInfo.nickname }}</h2>
            <div class="info-item">
              <span class="label">邮箱：</span>
              <span class="value">{{ userInfo.email }}</span>
            </div>
            <div class="info-item">
              <span class="label">电话：</span>
              <span class="value">{{ userInfo.phone }}</span>
            </div>
            <div class="info-item">
              <span class="label">部门：</span>
              <span class="value">{{ userInfo.department }}</span>
            </div>
            <div class="info-item">
              <span class="label">职位：</span>
              <span class="value">{{ userInfo.position }}</span>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 编辑信息卡片 -->
      <el-card shadow="hover" class="profile-card" style="margin-top: 16px">
        <template #header>
          <div class="card-header">
            <span>编辑个人信息</span>
          </div>
        </template>
        <el-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-width="100px"
        >
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入昵称" />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input
              v-model="formData.email"
              placeholder="请输入邮箱"
              type="email"
            />
          </el-form-item>
          <el-form-item label="电话" prop="phone">
            <el-input v-model="formData.phone" placeholder="请输入电话" />
          </el-form-item>
          <el-form-item label="部门" prop="department">
            <el-input v-model="formData.department" placeholder="请输入部门" />
          </el-form-item>
          <el-form-item label="职位" prop="position">
            <el-input v-model="formData.position" placeholder="请输入职位" />
          </el-form-item>
          <el-form-item label="个人简介" prop="bio">
            <el-input
              v-model="formData.bio"
              type="textarea"
              placeholder="请输入个人简介"
              :rows="4"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleUpdateInfo"
              >保存修改</el-button
            >
            <el-button @click="handleResetForm">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 修改密码卡片 -->
      <el-card shadow="hover" class="profile-card" style="margin-top: 16px">
        <template #header>
          <div class="card-header">
            <span>修改密码</span>
          </div>
        </template>
        <el-form
          ref="passwordFormRef"
          :model="passwordForm"
          :rules="passwordRules"
          label-width="100px"
        >
          <el-form-item label="当前密码" prop="oldPassword">
            <el-input
              v-model="passwordForm.oldPassword"
              type="password"
              show-password
              placeholder="请输入当前密码"
            />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input
              v-model="passwordForm.newPassword"
              type="password"
              show-password
              placeholder="请输入新密码"
            />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="passwordForm.confirmPassword"
              type="password"
              show-password
              placeholder="请再次输入新密码"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleChangePassword"
              >修改密码</el-button
            >
            <el-button @click="handleResetPasswordForm">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <!-- 上传头像对话框 -->
    <el-dialog
      v-model="showAvatarUpload"
      title="更换头像"
      width="400px"
      @close="handleAvatarDialogClose"
    >
      <div class="avatar-upload-container">
        <el-upload
          class="avatar-uploader"
          action="/api/user/avatar"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleAvatarSuccess"
          :on-error="handleAvatarError"
          :before-upload="beforeAvatarUpload"
        >
          <img
            v-if="uploadPreview"
            :src="uploadPreview"
            alt="preview"
            class="avatar-preview"
          />
          <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
        </el-upload>
        <p class="upload-tip">支持 JPG、PNG、GIF 格式，文件大小不超过 2MB</p>
      </div>
      <template #footer>
        <el-button @click="showAvatarUpload = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmUpload">上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Upload, Plus } from "@element-plus/icons-vue";
import { getUserInfo, updateUserInfo } from "@/utils/storage";
import { changePassword } from "@/api/user";

const userInfo = reactive({
  id: 1,
  nickname: "管理员",
  email: "admin@example.com",
  phone: "13800138000",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
  department: "技术部",
  position: "系统管理员",
  bio: "这是个人简介",
  status: 1,
});

const formRef = ref(null);
const passwordFormRef = ref(null);
const showAvatarUpload = ref(false);
const uploadPreview = ref("");
const uploadHeaders = ref({
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

const formData = reactive({
  nickname: "",
  email: "",
  phone: "",
  department: "",
  position: "",
  bio: "",
});

const passwordForm = reactive({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const validatePassword = (rule, value, callback) => {
  if (value === "") {
    callback(new Error("请输入新密码"));
  } else {
    if (passwordForm.confirmPassword !== "") {
      passwordFormRef.value?.validateField("confirmPassword");
    }
    callback();
  }
};

const validateConfirmPassword = (rule, value, callback) => {
  if (value === "") {
    callback(new Error("请再次输入新密码"));
  } else if (value !== passwordForm.newPassword) {
    callback(new Error("两次输入密码不一致"));
  } else {
    callback();
  }
};

const rules = {
  nickname: [
    { required: true, message: "请输入昵称", trigger: "blur" },
    { min: 2, max: 20, message: "昵称长度在 2 到 20 个字符", trigger: "blur" },
  ],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
  phone: [
    { required: true, message: "请输入电话", trigger: "blur" },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: "请输入正确的电话号码",
      trigger: "blur",
    },
  ],
};

const passwordRules = {
  oldPassword: [{ required: true, message: "请输入当前密码", trigger: "blur" }],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度在 6 到 20 个字符", trigger: "blur" },
    { validator: validatePassword, trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请再次输入新密码", trigger: "blur" },
    { validator: validateConfirmPassword, trigger: "blur" },
  ],
};

// 获取用户信息
const loadUserInfo = () => {
  try {
    const info = getUserInfo();
    if (info) {
      Object.assign(userInfo, info);
      Object.assign(formData, {
        nickname: info.nickname,
        email: info.email,
        phone: info.phone,
        department: info.department,
        position: info.position,
        bio: info.bio,
      });
    }
  } catch (error) {
    ElMessage.error("获取用户信息失败");
  }
};

// 更新用户信息
const handleUpdateInfo = async () => {
  try {
    await formRef.value?.validate();
    const updatedInfo = updateUserInfo(formData);
    if (updatedInfo) {
      Object.assign(userInfo, updatedInfo);
      ElMessage.success("个人信息更新成功");
    } else {
      ElMessage.error("更新失败");
    }
  } catch (error) {
    if (error && typeof error === "object") {
      // 表单验证错误
      return;
    }
    ElMessage.error("更新失败，请重试");
  }
};

// 重置表单
const handleResetForm = () => {
  Object.assign(formData, {
    nickname: userInfo.nickname,
    email: userInfo.email,
    phone: userInfo.phone,
    department: userInfo.department,
    position: userInfo.position,
    bio: userInfo.bio,
  });
};

// 修改密码
const handleChangePassword = async () => {
  try {
    await passwordFormRef.value?.validate();
    const result = await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
      confirmPassword: passwordForm.confirmPassword,
    });
    if (result.code === 200) {
      ElMessage.success(result.message || "密码修改成功");
      handleResetPasswordForm();
    } else {
      ElMessage.error(result.message || "密码修改失败");
    }
  } catch (error) {
    if (error && typeof error === "object") {
      // 表单验证错误
      return;
    }
    ElMessage.error("密码修改失败，请重试");
  }
};

// 重置密码表单
const handleResetPasswordForm = () => {
  passwordForm.oldPassword = "";
  passwordForm.newPassword = "";
  passwordForm.confirmPassword = "";
  passwordFormRef.value?.clearValidate();
};

// 上传前验证
const beforeAvatarUpload = (file) => {
  const isImage = ["image/jpeg", "image/png", "image/gif"].includes(file.type);
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isImage) {
    ElMessage.error("上传头像只能是 JPG、PNG、GIF 格式");
    return false;
  }
  if (!isLt2M) {
    ElMessage.error("上传头像大小不能超过 2MB");
    return false;
  }

  // 显示预览
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadPreview.value = e.target.result;
  };
  reader.readAsDataURL(file);

  return true;
};

// 上传成功
const handleAvatarSuccess = (response) => {
  if (response && response.code === 200) {
    userInfo.avatar = response.data.url;
    // 更新到 localStorage
    updateUserInfo({ avatar: response.data.url });
    ElMessage.success("头像上传成功");
    showAvatarUpload.value = false;
  }
};

// 上传失败
const handleAvatarError = () => {
  ElMessage.error("头像上传失败");
};

// 确认上传
const handleConfirmUpload = () => {
  if (uploadPreview.value) {
    // 更新头像（使用预览图片）
    userInfo.avatar = uploadPreview.value;
    updateUserInfo({ avatar: uploadPreview.value });
    ElMessage.success("头像已更新");
    showAvatarUpload.value = false;
  } else {
    ElMessage.warning("请先选择头像");
  }
};

// 关闭对话框
const handleAvatarDialogClose = () => {
  uploadPreview.value = "";
};

onMounted(() => {
  loadUserInfo();
});
</script>

<style scoped>
.profile-page {
  padding: 0;
}

.profile-container {
  max-width: 800px;
  margin: 0 auto;
}

.profile-card {
  width: 100%;
}

.profile-header {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 150px;
}

.user-info-section {
  flex: 1;
}

.user-info-section h2 {
  margin: 0 0 16px 0;
  font-size: 24px;
  color: #333;
}

.info-item {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
}

.info-item .label {
  min-width: 80px;
  color: #666;
  font-weight: 500;
}

.info-item .value {
  color: #333;
  flex: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.avatar-upload-container {
  text-align: center;
}

.avatar-uploader {
  border: 2px dashed #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s;
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar-preview {
  width: 178px;
  height: 178px;
  display: block;
}

.upload-tip {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    gap: 20px;
    align-items: center;
  }

  .user-info-section {
    text-align: center;
  }

  .info-item {
    flex-direction: column;
    align-items: center;
  }

  .info-item .label {
    min-width: auto;
    margin-bottom: 4px;
  }
}
</style>
