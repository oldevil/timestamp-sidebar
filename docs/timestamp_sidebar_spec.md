# Timestamp Sidebar - VSCode 插件技术规格说明书

> 版本: 1.0.0
> 创建日期: 2026-02-15
> 状态: 草稿
> 最后更新: 2026-02-15

---

## 1. 项目概述

### 1.1 项目背景

开发一个 VSCode 插件,在侧边栏提供时间戳与日期时间的双向转换功能,方便开发者在日常工作中快速进行时间格式转换。

### 1.2 核心价值

- 提供便捷的时间戳与日期时间转换工具
- 支持多种时间戳格式(10位秒级、13位毫秒级)
- 支持自定义日期时间格式
- 支持多时区转换
- 双向实时同步转换

### 1.3 目标用户

- 需要频繁处理时间戳的后端开发者
- 需要调试时间相关功能的前端开发者
- 需要进行时区转换的国际化项目开发者

---

## 2. 技术架构

### 2.1 技术栈

**核心技术:**
- TypeScript - 插件主语言
- VSCode Extension API - 插件开发框架
- Webview API - 侧边栏 UI 渲染

**UI 层:**
- 原生 HTML/CSS/JavaScript - 侧边栏界面
- 无额外前端框架依赖

**工具库:**
- dayjs - 日期时间处理库
- dayjs/plugin/timezone - 时区支持
- dayjs/plugin/customParseFormat - 自定义格式解析

### 2.2 系统架构

```
┌─────────────────────────────────────┐
│       VSCode Extension Host         │
│  ┌───────────────────────────────┐  │
│  │   Extension Main Process      │  │
│  │  - 插件激活                    │  │
│  │  - 侧边栏注册                  │  │
│  │  - 配置管理                    │  │
│  │  - 命令注册                    │  │
│  └───────────┬───────────────────┘  │
│              │                       │
│              │ Message Passing       │
│              │                       │
│  ┌───────────▼───────────────────┐  │
│  │   Webview (Sidebar UI)        │  │
│  │  - 时间戳输入框                │  │
│  │  - 日期时间输入框              │  │
│  │  - 格式选择器                  │  │
│  │  - 时区选择器                  │  │
│  │  - 转换逻辑                    │  │
│  │  - 复制功能                    │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

### 2.3 模块划分

1. **Extension Module** - 插件主模块
   - 负责插件生命周期管理
   - 注册侧边栏视图
   - 管理配置和状态

2. **Sidebar Provider Module** - 侧边栏提供者
   - 实现 `TreeDataProvider` 或 `WebviewViewProvider`
   - 管理 Webview 生命周期
   - 处理主进程与 Webview 的通信

3. **Webview UI Module** - 侧边栏 UI
   - 渲染用户界面
   - 处理用户交互
   - 执行时间转换逻辑

4. **Converter Module** - 转换器模块
   - 时间戳转日期时间
   - 日期时间转时间戳
   - 格式化处理
   - 时区转换

5. **Config Module** - 配置模块
   - 读取和保存用户配置
   - 管理预设格式
   - 管理时区列表

---

## 3. 功能规格

### 3.1 核心功能

#### 3.1.1 时间戳格式支持

**支持的时间戳类型:**
- 10位秒级时间戳 (Unix timestamp)
- 13位毫秒级时间戳 (JavaScript timestamp)

**格式切换:**
- 提供按钮或下拉菜单切换时间戳格式
- 切换时自动转换当前值
- 保存用户的格式偏好

#### 3.1.2 日期时间格式

**预设格式:**
- `YYYY-MM-DD HH:mm:ss` - 标准格式
- `YYYY/MM/DD HH:mm:ss` - 斜杠分隔
- `YYYY-MM-DD` - 仅日期
- `HH:mm:ss` - 仅时间
- `YYYY-MM-DDTHH:mm:ss.SSSZ` - ISO 8601
- `MMM DD, YYYY HH:mm:ss` - 英文月份

**自定义格式:**
- 用户可输入自定义格式字符串
- 支持 dayjs 的所有格式化 token
- 提供格式化帮助文档链接
- 保存用户的自定义格式

#### 3.1.3 双向同步转换

**交互方式:**
- 两个输入框:时间戳输入框和日期时间输入框
- 修改任意一个输入框,另一个自动更新
- 实时转换,无需点击按钮
- 使用防抖(debounce)优化性能

**转换逻辑:**
- 时间戳 → 日期时间:根据选定的格式和时区转换
- 日期时间 → 时间戳:解析日期时间字符串,转换为选定格式的时间戳

#### 3.1.4 时区支持

**时区选择:**
- 提供常用时区下拉列表
- 支持搜索时区
- 显示时区偏移量(如 UTC+8)

**常用时区列表:**
- UTC (协调世界时)
- Asia/Shanghai (中国标准时间 UTC+8)
- America/New_York (美国东部时间)
- America/Los_Angeles (美国西部时间)
- Europe/London (英国时间)
- Asia/Tokyo (日本标准时间)
- 用户系统本地时区

**时区转换:**
- 所有转换基于选定的时区
- 切换时区时自动更新日期时间显示
- 时间戳保持不变(时间戳是绝对时间)

### 3.2 辅助功能

#### 3.2.1 复制功能

- 每个输入框旁边提供复制按钮
- 点击复制按钮将内容复制到剪贴板
- 复制成功后显示提示信息(如图标变化或 toast 提示)

#### 3.2.2 当前时间功能

**默认展示当前时间:**
- 插件打开时默认显示当前时间戳和日期时间
- 使用用户选定的格式和时区

**一键回到当前时间:**
- 提供"当前时间"按钮
- 点击后重置为当前时间
- 快捷键支持(可选)

### 3.3 用户体验优化

#### 3.3.1 输入验证

**时间戳验证:**
- 检查是否为纯数字
- 检查位数是否符合选定格式(10位或13位)
- 检查是否在合理范围内(如 1970-2100 年之间)

**日期时间验证:**
- 检查是否符合选定的格式
- 检查日期是否有效(如不存在 2月30日)
- 检查时间是否有效(如不存在 25:00:00)

#### 3.3.2 视觉反馈

**错误状态:**
- 输入框显示红色边框
- 显示错误提示信息
- 清空对应的转换结果

**正常状态:**
- 输入框显示正常边框
- 显示转换结果
- 可以复制结果

**加载状态:**
- 转换过程中显示加载指示器(可选,如果转换很快可省略)

---

## 4. 技术实现细节

### 4.1 插件结构

```
timestamp-sidebar/
├── src/
│   ├── extension.ts           # 插件入口
│   ├── sidebarProvider.ts     # 侧边栏提供者
│   ├── webview/
│   │   ├── index.html         # Webview HTML
│   │   ├── main.js            # Webview 逻辑
│   │   └── style.css          # Webview 样式
│   ├── converter/
│   │   └── timeConverter.ts   # 转换逻辑
│   ├── config/
│   │   ├── storage.ts         # 配置存储
│   │   ├── formats.ts         # 预设格式
│   │   └── timezones.ts       # 时区列表
│   └── utils/
│       └── validator.ts       # 输入验证
├── package.json               # 插件配置
├── tsconfig.json              # TypeScript 配置
└── README.md                  # 说明文档
```

### 4.2 数据模型

#### 4.2.1 配置数据结构

```typescript
interface UserConfig {
  timestampFormat: '10' | '13';           // 时间戳格式
  dateTimeFormat: string;                  // 日期时间格式
  timezone: string;                        // 时区
  customFormats: string[];                 // 用户自定义格式列表
}
```

#### 4.2.2 转换状态

```typescript
interface ConversionState {
  timestamp: string;                       // 当前时间戳
  dateTime: string;                        // 当前日期时间
  isTimestampValid: boolean;               // 时间戳是否有效
  isDateTimeValid: boolean;                // 日期时间是否有效
  errorMessage: string | null;             // 错误信息
}
```

### 4.3 核心 API 设计

#### 4.3.1 转换器 API

```typescript
class TimeConverter {
  /**
   * 时间戳转日期时间
   * @param timestamp 时间戳字符串
   * @param format 日期时间格式
   * @param timezone 时区
   * @returns 格式化的日期时间字符串
   */
  timestampToDateTime(
    timestamp: string,
    format: string,
    timezone: string
  ): string;

  /**
   * 日期时间转时间戳
   * @param dateTime 日期时间字符串
   * @param format 日期时间格式
   * @param timezone 时区
   * @param timestampFormat 时间戳格式(10位或13位)
   * @returns 时间戳字符串
   */
  dateTimeToTimestamp(
    dateTime: string,
    format: string,
    timezone: string,
    timestampFormat: '10' | '13'
  ): string;

  /**
   * 获取当前时间戳
   * @param format 时间戳格式(10位或13位)
   * @returns 当前时间戳字符串
   */
  getCurrentTimestamp(format: '10' | '13'): string;

  /**
   * 获取当前日期时间
   * @param format 日期时间格式
   * @param timezone 时区
   * @returns 格式化的当前日期时间字符串
   */
  getCurrentDateTime(format: string, timezone: string): string;
}
```

#### 4.3.2 验证器 API

```typescript
class Validator {
  /**
   * 验证时间戳
   * @param timestamp 时间戳字符串
   * @param format 时间戳格式(10位或13位)
   * @returns 验证结果
   */
  validateTimestamp(
    timestamp: string,
    format: '10' | '13'
  ): ValidationResult;

  /**
   * 验证日期时间
   * @param dateTime 日期时间字符串
   * @param format 日期时间格式
   * @returns 验证结果
   */
  validateDateTime(
    dateTime: string,
    format: string
  ): ValidationResult;
}

interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
}
```

#### 4.3.3 配置存储 API

```typescript
class ConfigStorage {
  /**
   * 获取用户配置
   * @returns 用户配置对象
   */
  getConfig(): UserConfig;

  /**
   * 保存用户配置
   * @param config 用户配置对象
   */
  saveConfig(config: UserConfig): void;

  /**
   * 获取预设格式列表
   * @returns 预设格式数组
   */
  getPresetFormats(): string[];

  /**
   * 获取时区列表
   * @returns 时区数组
   */
  getTimezones(): TimezoneInfo[];
}

interface TimezoneInfo {
  name: string;        // 时区名称,如 "Asia/Shanghai"
  label: string;       // 显示标签,如 "中国标准时间 (UTC+8)"
  offset: string;      // 偏移量,如 "+08:00"
}
```

### 4.4 Webview 与 Extension 通信

#### 4.4.1 消息类型

```typescript
// Webview → Extension
type WebviewMessage =
  | { type: 'getConfig' }
  | { type: 'saveConfig'; config: UserConfig }
  | { type: 'copyToClipboard'; text: string };

// Extension → Webview
type ExtensionMessage =
  | { type: 'configLoaded'; config: UserConfig }
  | { type: 'copySuccess' }
  | { type: 'copyFailed'; error: string };
```

#### 4.4.2 通信流程

1. **初始化:**
   - Webview 加载完成后发送 `getConfig` 消息
   - Extension 读取配置并发送 `configLoaded` 消息
   - Webview 根据配置初始化 UI

2. **配置更新:**
   - 用户修改配置(格式、时区等)
   - Webview 发送 `saveConfig` 消息
   - Extension 保存配置到存储

3. **复制操作:**
   - 用户点击复制按钮
   - Webview 发送 `copyToClipboard` 消息
   - Extension 调用 VSCode API 复制到剪贴板
   - Extension 发送 `copySuccess` 或 `copyFailed` 消息
   - Webview 显示反馈

### 4.5 UI 设计

#### 4.5.1 布局结构

```
┌─────────────────────────────────────┐
│  Timestamp Sidebar                  │
├─────────────────────────────────────┤
│  ⏰ 当前时间                         │
├─────────────────────────────────────┤
│  时间戳格式: [10位 ▼] [13位]        │
├─────────────────────────────────────┤
│  时间戳:                             │
│  ┌───────────────────────────┐ 📋   │
│  │ 1708012800                │      │
│  └───────────────────────────┘      │
├─────────────────────────────────────┤
│  日期时间格式:                       │
│  ┌───────────────────────────┐      │
│  │ YYYY-MM-DD HH:mm:ss ▼     │      │
│  └───────────────────────────┘      │
│                                      │
│  时区:                               │
│  ┌───────────────────────────┐      │
│  │ Asia/Shanghai (UTC+8) ▼   │      │
│  └───────────────────────────┘      │
│                                      │
│  日期时间:                           │
│  ┌───────────────────────────┐ 📋   │
│  │ 2024-02-15 22:00:00       │      │
│  └───────────────────────────┘      │
└─────────────────────────────────────┘
```

#### 4.5.2 样式规范

**颜色方案:**
- 使用 VSCode 主题变量,适配浅色和深色主题
- 错误状态使用 `errorForeground` 颜色
- 边框使用 `input.border` 颜色

**字体:**
- 使用 VSCode 默认字体
- 时间戳和日期时间使用等宽字体

**间距:**
- 组件之间间距 12px
- 输入框内边距 8px
- 按钮内边距 6px 12px

---

## 5. 非功能需求

### 5.1 性能要求

- 转换响应时间 < 100ms
- 防抖延迟 300ms
- Webview 初始化时间 < 500ms
- 插件激活时间 < 200ms

### 5.2 兼容性

- VSCode 版本: >= 1.75.0
- Node.js 版本: >= 16.0.0
- 支持 Windows、macOS、Linux

### 5.3 可维护性

- 代码使用 TypeScript 编写,类型安全
- 遵循 ESLint 规范
- 单元测试覆盖率 > 80%
- 提供详细的代码注释

### 5.4 可扩展性

- 模块化设计,易于添加新功能
- 配置系统支持扩展
- 预留自定义主题接口(未来)

---

## 6. 测试策略

### 6.1 单元测试

**测试范围:**
- 转换器模块的所有方法
- 验证器模块的所有验证逻辑
- 配置存储的读写操作

**测试框架:**
- Jest 或 Mocha

**测试用例示例:**
- 10位时间戳转日期时间
- 13位时间戳转日期时间
- 日期时间转10位时间戳
- 日期时间转13位时间戳
- 无效时间戳验证
- 无效日期时间验证
- 边界值测试(最小/最大时间戳)
- 时区转换测试

### 6.2 集成测试

**测试范围:**
- Extension 与 Webview 通信
- 配置的保存和加载
- 复制到剪贴板功能

**测试方法:**
- 使用 VSCode Extension Test Runner
- 模拟用户交互

### 6.3 手动测试

**测试场景:**
- 不同主题下的 UI 显示
- 不同操作系统下的功能
- 边界情况和异常输入
- 用户体验流程

---

## 7. 开发计划

### 7.1 开发阶段

**Phase 1: 基础架构 (预计 2-3 天)**
- 创建插件项目结构
- 配置 TypeScript 和构建工具
- 实现侧边栏注册和 Webview 基础框架

**Phase 2: 核心转换功能 (预计 3-4 天)**
- 实现转换器模块
- 实现验证器模块
- 实现双向同步转换逻辑

**Phase 3: UI 实现 (预计 2-3 天)**
- 实现 Webview UI
- 实现格式选择器
- 实现时区选择器
- 实现复制功能

**Phase 4: 配置和存储 (预计 1-2 天)**
- 实现配置存储模块
- 实现预设格式和时区列表
- 实现配置的保存和加载

**Phase 5: 测试和优化 (预计 2-3 天)**
- 编写单元测试
- 编写集成测试
- 性能优化
- Bug 修复

**Phase 6: 文档和发布 (预计 1 天)**
- 编写 README
- 编写 CHANGELOG
- 准备发布到 VSCode Marketplace

### 7.2 里程碑

- M1: 基础架构完成,可以显示侧边栏
- M2: 核心转换功能完成,可以进行基本转换
- M3: UI 完成,所有功能可用
- M4: 测试完成,准备发布
- M5: 发布到 Marketplace

---

## 8. 风险和挑战

### 8.1 技术风险

**时区处理复杂性:**
- 风险:时区转换可能出现边界情况
- 缓解:使用成熟的 dayjs timezone 插件,充分测试

**Webview 性能:**
- 风险:频繁的消息传递可能影响性能
- 缓解:使用防抖优化,减少不必要的通信

**跨平台兼容性:**
- 风险:不同操作系统下的行为差异
- 缓解:在多个平台上测试

### 8.2 用户体验风险

**格式化字符串学习成本:**
- 风险:用户可能不熟悉 dayjs 格式化语法
- 缓解:提供预设格式,提供帮助文档链接

**错误提示不够清晰:**
- 风险:用户不理解为什么输入无效
- 缓解:提供详细的错误提示信息

---

## 9. 未来扩展

### 9.1 可能的功能扩展

- 历史记录功能
- 批量转换功能
- 时间计算功能(如计算两个时间戳的差值)
- 导出转换结果
- 自定义主题
- 快捷键支持
- 命令面板集成

### 9.2 国际化

- 支持多语言界面
- 支持更多地区的日期格式

---

## 10. 参考资源

### 10.1 技术文档

- [VSCode Extension API](https://code.visualstudio.com/api)
- [Webview API](https://code.visualstudio.com/api/extension-guides/webview)
- [dayjs 文档](https://day.js.org/)
- [dayjs timezone 插件](https://day.js.org/docs/en/plugin/timezone)

### 10.2 相关插件

- Timestamp Converter (参考竞品)
- Time Master (参考竞品)

---

*文档结束*
