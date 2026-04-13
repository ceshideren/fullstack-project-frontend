# 前端团队技能矩阵 (v1.0.0)

## 1. 技术栈

### 目的
掌握前端核心技术，确保项目开发效率和质量。

### 标准
- **React 18**: 必修。
  - 验证方式：能够熟练使用 React 18 的新特性（如 Hooks, Concurrent Mode, Suspense），并能独立开发复杂组件。
- **TypeScript 5**: 必修。
  - 验证方式：能够熟练使用 TypeScript 进行类型定义、接口设计，并能编写类型安全的 React 组件和工具函数。
- **Vite**: 必修。
  - 验证方式：能够熟练配置 Vite，优化构建流程，并能解决常见的构建问题。
- **pnpm**: 必修。
  - 验证方式：能够熟练使用 pnpm 进行依赖管理，理解其优势（如节省磁盘空间、提升安装速度）。
- **React-Query**: 必修。
  - 验证方式：能够熟练使用 React-Query 进行数据请求、缓存管理、状态同步，并能处理各种数据状态（loading, error, success）。
- **Zustand**: 必修。
  - 验证方式：能够熟练使用 Zustand 进行全局状态管理，理解其轻量级和灵活的特点。
- **Tailwind CSS**: 必修。
  - 验证方式：能够熟练使用 Tailwind CSS 进行样式开发，理解其原子化 CSS 的思想。
- **Playwright**: 必修。
  - 验证方式：能够熟练使用 Playwright 编写 E2E 测试脚本，覆盖关键业务流程。

### 违反处理
- 未掌握必修技术栈将影响项目开发进度和代码质量。

### 示例命令或配置片段
```javascript
// React 18 Hooks 示例
import React, { useState, useEffect } from 'react';

function MyComponent() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `You clicked ${count} times`;
  }, [count]);

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>
        Click me
      </button>
    </div>
  );
}

// TypeScript 接口示例
interface User {
  id: string;
  name: string;
  email: string;
}

// React-Query 示例
import { useQuery } from '@tanstack/react-query';

function Todos() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {data.map((todo) => (
        <li key={todo.id}>{todo.title}</li>
      ))}
    </ul>
  );
}
```

## 2. 工程能力

### 目的
提升前端工程化水平，确保项目可维护性、可扩展性和性能。

### 标准
- **组件拆分原则**: 必修。
  - 验证方式：能够根据单一职责原则、高内聚低耦合原则，合理拆分组件，并能编写可复用、可测试的组件。
- **自定义 Hook 编写规范**: 必修。
  - 验证方式：能够熟练编写自定义 Hook，封装可复用的逻辑，并能遵循 Hook 的使用规范。
- **Tree-Shaking 优化**: 必修。
  - 验证方式：理解 Tree-Shaking 原理，并能在项目中进行配置和优化，减少打包体积。
- **微前端接入流程**: 选修。
  - 验证方式：理解微前端架构，并能根据项目需求选择合适的微前端框架（如 Qiankun, Module Federation），完成接入和部署。

### 违反处理
- 工程能力不足将导致项目代码混乱、难以维护和扩展。

### 示例命令或配置片段
```javascript
// 自定义 Hook 示例
import { useState, useEffect } from 'react';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

## 3. 质量保障

### 目的
确保前端应用质量，减少 bug，提升用户体验。

### 标准
- **Jest + RTL 单元测试**: 必修。
  - 验证方式：能够熟练使用 Jest 和 React Testing Library 编写单元测试，覆盖关键组件和业务逻辑，测试覆盖率 ≥80%。
- **Storybook 交互审查**: 选修。
  - 验证方式：能够熟练使用 Storybook 搭建组件库，编写组件 Story，并能进行组件交互审查。
- **Lighthouse CI 性能门禁**: 必修。
  - 验证方式：能够配置 Lighthouse CI，并在 CI/CD 流程中集成性能门禁，确保首屏 FCP ≤1.5 s，Accessibility 得分 ≥95。
- **依赖 Renovate 自动升级**: 选修。
  - 验证方式：能够配置 Renovate，实现依赖自动升级，减少手动维护成本。

### 违反处理
- 质量保障不足将导致应用 bug 频发，用户体验差。

### 示例命令或配置片段
```javascript
// Jest + RTL 单元测试示例
import { render, screen } from '@testing-library/react';
import Button from './Button';

test('renders button with correct text', () => {
  render(<Button>Click me</Button>);
  const buttonElement = screen.getByText(/click me/i);
  expect(buttonElement).toBeInTheDocument();
});

// Lighthouse CI 配置 (参考 .trae/rules.md)
```

## 4. 交付标准

### 目的
明确前端应用交付质量标准，确保产品竞争力。

### 标准
- **首屏 FCP ≤1.5 s**: 必修。
  - 验证方式：通过 Lighthouse CI 或其他性能监控工具进行检测。
- **打包后 gzip 体积 ≤250 KB**: 必修。
  - 验证方式：通过构建工具（如 Vite）的打包分析报告进行检测。
- **Accessibility 得分 ≥95**: 必修。
  - 验证方式：通过 Lighthouse CI 进行检测。

### 违反处理
- 未达到交付标准将影响产品发布和用户体验。

### 示例命令或配置片段
```bash
# 运行 Lighthouse CI (示例)
npx @lhci/cli autorun
```

---

**版本**: v1.0.0
**相关文档**:
- [全局开发规范](../.trae/rules.md)
- [后端团队技能矩阵](../backend/backend-skills.md)
