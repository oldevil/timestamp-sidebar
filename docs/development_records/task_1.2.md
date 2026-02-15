# 任务 1.2 开发记录

> 任务: 配置 TypeScript 和构建工具
> 开始时间: 2026-02-15 22:45
> 完成时间: 2026-02-15 22:50
> 状态: 已完成

---

## 任务概述

配置项目的 TypeScript 编译器和构建工具,建立完整的开发工作流。

## 实现步骤

### 1. 创建 TypeScript 配置

创建 `tsconfig.json` 文件,配置编译选项:
- 目标版本: ES2020
- 模块系统: CommonJS
- 输出目录: out/
- 源码目录: src/
- 启用严格模式和类型检查

### 2. 安装开发依赖

安装以下 npm 包:
- `typescript@^5.0.0` - TypeScript 编译器
- `@types/vscode@^1.75.0` - VSCode API 类型定义
- `@types/node@^16.0.0` - Node.js 类型定义
- `esbuild@^0.27.3` - 快速构建工具
- `@vscode/test-electron@^2.5.2` - VSCode 测试工具
- `eslint@^9.39.2` - 代码检查工具
- `@typescript-eslint/parser@^8.55.0` - TypeScript ESLint 解析器
- `@typescript-eslint/eslint-plugin@^8.55.0` - TypeScript ESLint 插件
- `prettier@^3.8.1` - 代码格式化工具
- `eslint-config-prettier@^10.1.8` - ESLint 与 Prettier 集成
- `npm-run-all@^4.1.5` - 并行运行多个 npm 脚本

### 3. 配置构建工具

创建 `esbuild.js` 构建脚本:
- 支持开发模式和生产模式
- 开发模式生成 sourcemap
- 生产模式启用代码压缩
- 支持 watch 模式自动重新构建
- 排除 vscode 模块(由 VSCode 提供)

### 4. 配置代码规范工具

**ESLint 配置** (`eslint.config.mjs`):
- 使用 TypeScript ESLint 插件
- 配置命名规范、分号、大括号等规则
- 集成 Prettier 配置

**Prettier 配置** (`.prettierrc`):
- 使用分号
- 单引号
- 行宽 100 字符
- 2 空格缩进
- ES5 尾随逗号

### 5. 更新构建脚本

在 `package.json` 中添加以下脚本:
- `compile` - 编译项目
- `watch` - 监听模式,自动重新编译
- `watch:esbuild` - esbuild 监听模式
- `watch:tsc` - TypeScript 类型检查监听模式
- `package` - 生产构建
- `check-types` - 仅进行类型检查
- `lint` - 运行 ESLint
- `format` - 运行 Prettier 格式化

### 6. 验证配置

创建测试文件 `src/extension.ts` 并运行构建:
- 运行 `npm run check-types` - 类型检查通过
- 运行 `npm run compile` - 构建成功
- 验证输出文件 `out/extension.js` 和 `out/extension.js.map` 生成

## 相关文件

- [tsconfig.json](../../tsconfig.json) - TypeScript 配置
- [esbuild.js](../../esbuild.js) - 构建脚本
- [eslint.config.mjs](../../eslint.config.mjs) - ESLint 配置
- [.prettierrc](../../.prettierrc) - Prettier 配置
- [.prettierignore](../../.prettierignore) - Prettier 忽略文件
- [package.json](../../package.json) - 更新的构建脚本和依赖
- [src/extension.ts](../../src/extension.ts) - 测试文件

## 技术要点

1. **使用 esbuild 而非 webpack**:
   - esbuild 构建速度更快
   - 配置更简单
   - 适合 VSCode 插件的构建需求

2. **分离类型检查和构建**:
   - esbuild 不进行类型检查,只负责快速构建
   - 使用 `tsc --noEmit` 进行类型检查
   - watch 模式下并行运行两者

3. **代码规范工具**:
   - ESLint 负责代码质量检查
   - Prettier 负责代码格式化
   - 两者配合使用,避免冲突

## 验收标准检查

- ✅ TypeScript 配置正确,可以编译代码
- ✅ 构建脚本可以正常运行
- ✅ 符合 spec 5.2 节的兼容性要求 (Node.js >= 16.0.0)

## 遇到的问题

无

## 后续工作

下一步: 任务 1.3 - 实现插件入口和激活

---

*记录完成时间: 2026-02-15 22:50*
