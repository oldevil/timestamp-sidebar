# Phase 2: 核心转换功能

> 最后更新: 2026-02-15

---

## 任务 2.1: 实现时间转换器

**状态**: 待开发
**预计工作量**: 中等
**依赖**: 任务 1.2

**任务描述**:
- 创建 `src/converter/timeConverter.ts`
- 实现 `TimeConverter` 类,包含以下方法:
  - `timestampToDateTime()` - 时间戳转日期时间
  - `dateTimeToTimestamp()` - 日期时间转时间戳
  - `getCurrentTimestamp()` - 获取当前时间戳
  - `getCurrentDateTime()` - 获取当前日期时间
- 支持 10位和13位时间戳格式
- 处理边界情况和异常

**验收标准**:
- 所有方法实现正确,符合 spec 4.3.1 节的 API 设计
- 10位时间戳转换正确 (秒级精度)
- 13位时间戳转换正确 (毫秒级精度)
- 转换响应时间 < 100ms (符合 spec 5.1 节性能要求)
- 处理无效输入时不会崩溃

**开发记录**:
```
开始时间:
完成时间:
完成说明:
相关文件:

验收时间:
```

详细记录见: [开发记录](../development_records/task_2.1.md) | [验收记录](../acceptance_records/task_2.1.md)

---

## 任务 2.2: 实现输入验证器

**状态**: 待开发
**预计工作量**: 中等
**依赖**: 任务 1.2

**任务描述**:
- 创建 `src/utils/validator.ts`
- 实现 `Validator` 类,包含以下方法:
  - `validateTimestamp()` - 验证时间戳
  - `validateDateTime()` - 验证日期时间
- 定义 `ValidationResult` 接口
- 实现验证规则:
  - 时间戳:纯数字、位数正确、范围合理 (1970-2100)
  - 日期时间:格式正确、日期有效、时间有效
- 提供清晰的错误提示信息

**验收标准**:
- 所有验证方法实现正确,符合 spec 4.3.2 节的 API 设计
- 符合 spec 3.3.1 节的输入验证要求
- 可以正确识别无效的时间戳和日期时间
- 错误提示信息清晰易懂

**开发记录**:
```
开始时间:
完成时间:
完成说明:
相关文件:

验收时间:
```

详细记录见: [开发记录](../development_records/task_2.2.md) | [验收记录](../acceptance_records/task_2.2.md)

---

## 任务 2.3: 实现时区支持

**状态**: 待开发
**预计工作量**: 中等
**依赖**: 任务 2.1, 任务 2.5

**任务描述**:
- 在 `TimeConverter` 中集成时区功能
- 使用 dayjs timezone 插件
- 支持时区转换:
  - 时间戳转日期时间时应用时区
  - 日期时间转时间戳时考虑时区
- 处理夏令时等特殊情况
- 获取用户系统本地时区

**验收标准**:
- 符合 spec 3.1.4 节的时区支持要求
- 时区转换正确,包括 UTC、Asia/Shanghai 等常用时区
- 切换时区时日期时间正确更新,时间戳保持不变
- 正确处理夏令时

**开发记录**:
```
开始时间:
完成时间:
完成说明:
相关文件:

验收时间:
```

详细记录见: [开发记录](../development_records/task_2.3.md) | [验收记录](../acceptance_records/task_2.3.md)

---

## 任务 2.4: 实现格式化功能

**状态**: 待开发
**预计工作量**: 中等
**依赖**: 任务 2.1, 任务 2.5

**任务描述**:
- 在 `TimeConverter` 中实现格式化功能
- 支持自定义日期时间格式
- 使用 dayjs customParseFormat 插件
- 支持格式化和解析:
  - 标准格式: `YYYY-MM-DD HH:mm:ss`
  - ISO 8601: `YYYY-MM-DDTHH:mm:ss.SSSZ`
  - 自定义格式: 用户输入的任意 dayjs 格式
- 处理格式不匹配的情况

**验收标准**:
- 符合 spec 3.1.2 节的日期时间格式要求
- 支持所有预设格式的格式化和解析
- 支持用户自定义格式
- 格式不匹配时返回清晰的错误信息

**开发记录**:
```
开始时间:
完成时间:
完成说明:
相关文件:

验收时间:
```

详细记录见: [开发记录](../development_records/task_2.4.md) | [验收记录](../acceptance_records/task_2.4.md)

---

## 任务 2.5: 集成 dayjs 库

**状态**: 待开发
**预计工作量**: 小
**依赖**: 任务 1.2

**任务描述**:
- 安装 dayjs 及相关插件:
  - `dayjs`
  - `dayjs/plugin/timezone`
  - `dayjs/plugin/utc`
  - `dayjs/plugin/customParseFormat`
- 配置 dayjs 插件
- 创建 dayjs 实例和配置文件
- 测试 dayjs 基本功能

**验收标准**:
- dayjs 库正确安装和配置
- 符合 spec 2.1 节的技术栈要求
- 所有需要的插件都已加载
- 可以正常使用 dayjs 进行日期时间操作

**开发记录**:
```
开始时间:
完成时间:
完成说明:
相关文件:

验收时间:
```

详细记录见: [开发记录](../development_records/task_2.5.md) | [验收记录](../acceptance_records/task_2.5.md)

---
