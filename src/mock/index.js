import Mock from "mockjs";
import {
  getUsers,
  addUser,
  updateUser,
  deleteUser,
  searchUsers,
  getMenus,
  addMenu,
  updateMenu,
  deleteMenu,
  searchMenus,
  getUserInfo,
  updateUserInfo,
  changePassword,
  getSettings,
  updateBasicSettings,
  updateSecuritySettings,
  updateEmailSettings,
  updateStorageSettings,
} from "@/utils/storage";

const success = (data = null, message = "操作成功") => ({
  code: 200,
  message,
  data,
});

const parseBody = (body = "{}") => {
  try {
    return JSON.parse(body);
  } catch (error) {
    return {};
  }
};

const parseQuery = (url) => {
  const query = new URL(url, "http://localhost").searchParams;
  const params = {};
  query.forEach((value, key) => {
    params[key] = value;
  });
  return params;
};

// ==================== 用户接口 ====================
Mock.mock(/\/api\/user\/list.*$/, "get", (options) => {
  const query = parseQuery(options.url);
  const keyword = query.keyword || "";
  const status =
    query.status !== undefined && query.status !== ""
      ? Number(query.status)
      : null;
  const page = Number(query.page || 1);
  const pageSize = Number(query.pageSize || 10);

  const filteredUsers = searchUsers(keyword, status);
  const total = filteredUsers.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const list = filteredUsers.slice(start, end);

  return success({ list, total }, "获取成功");
});

Mock.mock(/\/api\/user\/(\w+-)+\w+/, "get", (options) => {
  const url = options.url;
  const idMatch = url.match(/\/api\/user\/(\w+-)+\w+/);
  if (idMatch) {
    const id = idMatch[0].split("/").pop();
    const users = getUsers();
    const user = users.find((u) => u.id === id);
    if (user) {
      return success(user, "获取成功");
    }
  }
  return { code: 404, message: "用户不存在" };
});

Mock.mock("/api/user", "post", (options) => {
  const body = parseBody(options.body);
  const newUser = addUser(body);
  return success(newUser, "新增成功");
});

Mock.mock(/\/api\/user\/(\w+-)+\w+/, "put", (options) => {
  const body = parseBody(options.body);
  const updated = updateUser(body);
  return success(updated, "编辑成功");
});

Mock.mock(/\/api\/user\/(\w+-)+\w+/, "delete", (options) => {
  const url = options.url;
  const idMatch = url.match(/\/api\/user\/(\w+-)+\w+/);
  if (idMatch) {
    const id = idMatch[0].split("/").pop();
    deleteUser(id);
    return success(null, "删除成功");
  }
  return { code: 400, message: "缺少用户ID" };
});

Mock.mock("/api/user/info", "get", () => {
  return success(getUserInfo(), "获取成功");
});

Mock.mock("/api/user/update", "post", (options) => {
  const body = parseBody(options.body);
  const updatedInfo = updateUserInfo(body);
  return success(updatedInfo, "更新成功");
});

Mock.mock("/api/user/avatar", "post", () => {
  const url = `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`;
  updateUserInfo({ avatar: url });
  return success({ url }, "上传成功");
});

Mock.mock("/api/user/password", "post", (options) => {
  const body = parseBody(options.body);
  const result = changePassword(body.oldPassword, body.newPassword);
  return success(result, result.message || "修改成功");
});

// ==================== 菜单接口 ====================
Mock.mock(/\/api\/menu\/list.*$/, "get", (options) => {
  const query = parseQuery(options.url);
  const keyword = query.keyword || "";
  let list = keyword ? searchMenus(keyword) : getMenus();
  return success({ list, total: list.length }, "获取成功");
});

Mock.mock("/api/menu/add", "post", (options) => {
  const body = parseBody(options.body);
  const newMenu = addMenu(body);
  return success(newMenu, "新增成功");
});

Mock.mock("/api/menu/edit", "post", (options) => {
  const body = parseBody(options.body);
  const updated = updateMenu(body);
  return success(updated, "编辑成功");
});

Mock.mock("/api/menu/delete", "post", (options) => {
  const body = parseBody(options.body);
  deleteMenu(body.id);
  return success(null, "删除成功");
});

// ==================== 系统设置接口 ====================
Mock.mock("/api/settings", "get", () => {
  return success(getSettings(), "获取成功");
});

Mock.mock("/api/settings/basic", "post", (options) => {
  const body = parseBody(options.body);
  const data = updateBasicSettings(body);
  return success(data, "保存成功");
});

Mock.mock("/api/settings/security", "post", (options) => {
  const body = parseBody(options.body);
  const data = updateSecuritySettings(body);
  return success(data, "保存成功");
});

Mock.mock("/api/settings/email", "post", (options) => {
  const body = parseBody(options.body);
  const data = updateEmailSettings(body);
  return success(data, "保存成功");
});

Mock.mock("/api/settings/storage", "post", (options) => {
  const body = parseBody(options.body);
  const data = updateStorageSettings(body);
  return success(data, "保存成功");
});

// ==================== 登录接口 ====================
Mock.mock("/api/auth/login", "post", (options) => {
  const body = parseBody(options.body);
  const { username, password } = body;

  if (!username || !password) {
    return {
      code: 400,
      message: "用户名和密码不能为空",
    };
  }

  const users = getUsers();
  const user = users.find((u) => u.username === username);

  if (!user) {
    return {
      code: 401,
      message: "用户不存在",
    };
  }

  if (user.status === 0) {
    return {
      code: 403,
      message: "账号已被禁用",
    };
  }

  const validPassword = password === "123456";
  if (!validPassword) {
    return {
      code: 401,
      message: "密码错误",
    };
  }

  const token = Mock.mock("@guid");
  const { password: _, ...userInfo } = user;

  return {
    code: 200,
    message: "登录成功",
    data: {
      token,
      user: userInfo,
    },
  };
});

export default Mock;
