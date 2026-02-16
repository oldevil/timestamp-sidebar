# Phase 4: 配置和存储

> 最后更新: 2026-02-15

---

## 任务 4.1: 实现配置存储模块

**状态**: 已验收
**预计工作量**: 中等
**依赖**: 任务 1.3

**任务描述**:
- 创建 `src/config/storage.ts`
- 实现 `ConfigStorage` 类,包含以下方法:
  - `getConfig()` - 获取用户配置
  - `saveConfig()` - 保存用户配置
  - `getPresetFormats()` - 获取预设格式列表
  - `getTimezones()` - 获取时区列表
- 定义 `UserConfig` 接口
- 定义 `TimezoneInfo` 接口
- 使用 VSCode ExtensionContext 的 globalState 存储配置
- 提供默认配置

**验收标准**:
- 所有方法实现正确,符合 spec 4.3.3 节的 API 设计
- 符合 spec 4.2.1 节的配置数据结构
- 配置可以正确保存和读取
- 首次使用时使用默认配置

**开发记录**:
```
开始时间: 2026-02-17 01:08
完成时间: 2026-02-17 01:09
完成说明: 成功实现配置存储模块,包括 UserConfig 和 TimezoneInfo 接口定义,ConfigStorage 类及其所有方法。使用 VSCode ExtensionContext 的 globalState 存储配置,提供默认配置和预设格式列表、时区列表。所有实现符合 spec 4.2.1 和 4.3.3 节的要求。
相关文件:
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/config/storage.ts

验收时间: 2026-02-17 01:09
```

详细记录见: [开发记录](../development_records/task_4.1.md) | [验收记录](../acceptance_records/task_4.1.md)

---

## 任务 4.2: 定义预设格式列表

**状态**: 已完成
**预计工作量**: 小
**依赖**: 任务 4.1

**任务描述**:
- 创建 `src/config/formats.ts`
- 定义预设日期时间格式列表:
  - `YYYY-MM-DD HH:mm:ss` - 标准格式
  - `YYYY/MM/DD HH:mm:ss` - 斜杠分隔
  - `YYYY-MM-DD` - 仅日期
  - `HH:mm:ss` - 仅时间
  - `YYYY-MM-DDTHH:mm:ss.SSSZ` - ISO 8601
  - `MMM DD, YYYY HH:mm:ss` - 英文月份
- 为每个格式提供描述和示例
- 导出格式列表供其他模块使用

**验收标准**:
- 符合 spec 3.1.2 节的预设格式要求
- 所有预设格式都已定义
- 格式描述清晰易懂
- 可以被其他模块正确导入和使用

**开发记录**:
```
开始时间: 2026-02-17 01:13
完成时间: 2026-02-17 01:14
完成说明: 成功创建 src/config/formats.ts 文件,定义了 DateTimeFormatInfo 接口和 PRESET_FORMATS 常量数组,包含所有 6 种预设格式(标准格式、斜杠分隔、仅日期、仅时间、ISO 8601、英文月份)。每个格式都包含格式字符串、描述和示例。同时实现了 getPresetFormatStrings() 和 getFormatInfo() 两个辅助函数,方便其他模块使用。所有实现符合 spec 3.1.2 节的要求。
相关文件:
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/config/formats.ts

验收时间:
```

详细记录见: [开发记录](../development_records/task_4.2.md) | [验收记录](../acceptance_records/task_4.2.md)

---

## 任务 4.3: 定义时区列表

**状态**: 已验收
**预计工作量**: 小
**依赖**: 任务 4.1

**任务描述**:
- 创建 `src/config/timezones.ts`
- 定义常用时区列表:
  - UTC (协调世界时)
  - Asia/Shanghai (中国标准时间 UTC+8)
  - America/New_York (美国东部时间)
  - America/Los_Angeles (美国西部时间)
  - Europe/London (英国时间)
  - Asia/Tokyo (日本标准时间)
  - 其他常用时区
- 为每个时区提供:
  - 时区名称 (IANA 时区标识符)
  - 显示标签 (中文描述)
  - 偏移量 (如 +08:00)
- 实现获取用户系统本地时区的功能
- 导出时区列表供其他模块使用

**验收标准**:
- 符合 spec 3.1.4 节的常用时区列表要求
- 符合 spec 4.3.3 节的 TimezoneInfo 接口定义
- 所有常用时区都已定义
- 可以正确获取用户系统本地时区
- 可以被其他模块正确导入和使用

**开发记录**:
```
开始时间: 2026-02-17 01:18
完成时间: 2026-02-17 01:20
完成说明: 成功创建 src/config/timezones.ts 文件,定义了 TimezoneInfo 接口和 COMMON_TIMEZONES 常量数组,包含所有 6 种常用时区(UTC、中国、美国东西部、英国、日本)。每个时区都包含 IANA 标识符、中文描述和偏移量。同时实现了 getLocalTimezone()、getTimezoneNames()、getTimezoneInfo() 和 isCommonTimezone() 四个辅助函数,方便其他模块使用。所有实现符合 spec 3.1.4 和 4.3.3 节的要求。
相关文件:
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/config/timezones.ts

验收时间: 2026-02-17 01:20
```

详细记录见: [开发记录](../development_records/task_4.3.md) | [验收记录](../acceptance_records/task_4.3.md)

---

## 任务 4.4: 实现配置的保存和加载

**状态**: 已验收
**预计工作量**: 中等
**依赖**: 任务 1.4, 任务 4.1, 任务 4.2, 任务 4.3

**任务描述**:
- 在 `sidebarProvider.ts` 中集成配置管理
- 实现配置的初始化流程:
  - Webview 加载完成后发送 `getConfig` 消息
  - Extension 读取配置并发送 `configLoaded` 消息
  - Webview 根据配置初始化 UI
- 实现配置的保存流程:
  - 用户修改配置时 Webview 发送 `saveConfig` 消息
  - Extension 保存配置到存储
- 在 Webview 中实现配置的应用:
  - 应用时间戳格式
  - 应用日期时间格式
  - 应用时区
  - 应用自定义格式列表

**验收标准**:
- 符合 spec 4.4.2 节的通信流程设计
- 配置可以正确初始化
- 用户修改配置后可以正确保存
- 重新打开插件时配置保持不变
- 配置变化时 UI 正确更新

**开发记录**:
```
开始时间: 2026-02-17 14:30
完成时间: 2026-02-17 14:45
完成说明: 成功实现配置的保存和加载功能。在 extension.ts 中传递 context 给 SidebarProvider；在 sidebarProvider.ts 中集成 ConfigStorage，实现配置的读取和保存；在 webview/main.js 中实现配置变化时的自动保存。实现了完整的配置初始化流程（Webview 加载完成后获取配置）和保存流程（用户修改配置时保存）。配置变化时 UI 正确更新并重新转换当前值。所有实现符合 spec 4.4.2 节的通信流程设计和 spec 4.2.1 节的配置数据结构要求。
相关文件:
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/extension.ts
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/sidebarProvider.ts
- /Users/rico/VSCodeProjects/timestamp-sidebar/src/webview/main.js

验收时间: 2026-02-17 14:50
```

详细记录见: [开发记录](../development_records/task_4.4.md) | [验收记录](../acceptance_records/task_4.4.md)

---
