import { describe, it, expect } from "vitest";

const validatePassword = (value) => {
  if (!value) {
    return "请输入密码";
  } else if (value.length < 8) {
    return "密码长度至少8位";
  } else if (!/[a-z]/.test(value)) {
    return "密码必须包含小写字母";
  } else if (!/[A-Z]/.test(value)) {
    return "密码必须包含大写字母";
  } else if (!/[0-9]/.test(value)) {
    return "密码必须包含数字";
  } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
    return "密码必须包含特殊字符";
  }
  return null;
};

const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) {
    return "请再次输入密码";
  } else if (confirmPassword !== password) {
    return "两次输入的密码不一致";
  }
  return null;
};

describe("密码强度校验", () => {
  it("应该拒绝空密码", () => {
    const result = validatePassword("");
    expect(result).toBe("请输入密码");
  });

  it("应该拒绝长度小于8位的密码", () => {
    const result = validatePassword("Abc1!");
    expect(result).toBe("密码长度至少8位");
  });

  it("应该拒绝不包含小写字母的密码", () => {
    const result = validatePassword("ABC123!@#");
    expect(result).toBe("密码必须包含小写字母");
  });

  it("应该拒绝不包含大写字母的密码", () => {
    const result = validatePassword("abc123!@#");
    expect(result).toBe("密码必须包含大写字母");
  });

  it("应该拒绝不包含数字的密码", () => {
    const result = validatePassword("Abcdefg!");
    expect(result).toBe("密码必须包含数字");
  });

  it("应该拒绝不包含特殊字符的密码", () => {
    const result = validatePassword("Abcdefg1");
    expect(result).toBe("密码必须包含特殊字符");
  });

  it("应该接受符合所有要求的密码", () => {
    const result = validatePassword("Abcdefg1!");
    expect(result).toBeNull();
  });

  it("应该接受包含多种特殊字符的密码", () => {
    const result = validatePassword("Pass@123");
    expect(result).toBeNull();
  });
});

describe("确认密码校验", () => {
  it("应该拒绝空确认密码", () => {
    const result = validateConfirmPassword("Abcdefg1!", "");
    expect(result).toBe("请再次输入密码");
  });

  it("应该拒绝不匹配的密码", () => {
    const result = validateConfirmPassword("Abcdefg1!", "Xyz1234@");
    expect(result).toBe("两次输入的密码不一致");
  });

  it("应该接受匹配的密码", () => {
    const result = validateConfirmPassword("Abcdefg1!", "Abcdefg1!");
    expect(result).toBeNull();
  });
});

describe("用户创建密码流程", () => {
  it("应该验证新用户密码设置流程", () => {
    const userData = {
      username: "testuser",
      nickname: "测试用户",
      email: "test@example.com",
      password: "Abcdefg1!",
      confirmPassword: "Abcdefg1!",
    };

    const passwordError = validatePassword(userData.password);
    expect(passwordError).toBeNull();

    const confirmError = validateConfirmPassword(
      userData.password,
      userData.confirmPassword
    );
    expect(confirmError).toBeNull();
  });

  it("应该验证密码不匹配时创建失败", () => {
    const userData = {
      username: "testuser",
      nickname: "测试用户",
      email: "test@example.com",
      password: "Abcdefg1!",
      confirmPassword: "Xyz1234@",
    };

    const passwordError = validatePassword(userData.password);
    expect(passwordError).toBeNull();

    const confirmError = validateConfirmPassword(
      userData.password,
      userData.confirmPassword
    );
    expect(confirmError).toBe("两次输入的密码不一致");
  });

  it("应该拒绝弱密码", () => {
    const weakPasswords = [
      "password",
      "12345678",
      "abcdefgh",
      "ABCDEFGH",
      "Abc123!",
      "password123!@#",
    ];

    weakPasswords.forEach((password) => {
      const error = validatePassword(password);
      expect(error).not.toBeNull();
    });
  });
});
