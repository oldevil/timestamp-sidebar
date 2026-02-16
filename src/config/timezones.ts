/**
 * 时区配置模块
 * 符合 spec 3.1.4 节的常用时区列表要求
 * 符合 spec 4.3.3 节的 TimezoneInfo 接口定义
 */

/**
 * 时区信息接口
 */
export interface TimezoneInfo {
  name: string;        // 时区名称 (IANA 时区标识符),如 "Asia/Shanghai"
  label: string;       // 显示标签 (中文描述),如 "中国标准时间 (UTC+8)"
  offset: string;      // 偏移量,如 "+08:00"
}

/**
 * 常用时区列表
 * 包含 UTC、中国、美国东西部、英国、日本等常用时区
 */
export const COMMON_TIMEZONES: TimezoneInfo[] = [
  {
    name: 'UTC',
    label: '协调世界时 (UTC+0)',
    offset: '+00:00'
  },
  {
    name: 'Asia/Shanghai',
    label: '中国标准时间 (UTC+8)',
    offset: '+08:00'
  },
  {
    name: 'America/New_York',
    label: '美国东部时间 (UTC-5)',
    offset: '-05:00'
  },
  {
    name: 'America/Los_Angeles',
    label: '美国西部时间 (UTC-8)',
    offset: '-08:00'
  },
  {
    name: 'Europe/London',
    label: '英国时间 (UTC+0)',
    offset: '+00:00'
  },
  {
    name: 'Asia/Tokyo',
    label: '日本标准时间 (UTC+9)',
    offset: '+09:00'
  }
];

/**
 * 获取用户系统本地时区
 * @returns 本地时区的 IANA 标识符,如 "Asia/Shanghai"
 */
export function getLocalTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * 获取所有时区名称列表
 * @returns 时区名称数组
 */
export function getTimezoneNames(): string[] {
  return COMMON_TIMEZONES.map(tz => tz.name);
}

/**
 * 根据时区名称获取时区信息
 * @param name 时区名称 (IANA 标识符)
 * @returns 时区信息对象,如果未找到则返回 undefined
 */
export function getTimezoneInfo(name: string): TimezoneInfo | undefined {
  return COMMON_TIMEZONES.find(tz => tz.name === name);
}

/**
 * 检查时区名称是否在常用时区列表中
 * @param name 时区名称 (IANA 标识符)
 * @returns 如果在列表中返回 true,否则返回 false
 */
export function isCommonTimezone(name: string): boolean {
  return COMMON_TIMEZONES.some(tz => tz.name === name);
}

