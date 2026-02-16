/**
 * 日期时间格式常量
 * 定义预设的日期时间格式
 */

/**
 * 预设日期时间格式
 * 符合 spec 3.1.2 节的要求
 */
export const PRESET_FORMATS = {
  /** 标准格式: 2024-02-16 12:30:45 */
  STANDARD: 'YYYY-MM-DD HH:mm:ss',

  /** 斜杠分隔: 2024/02/16 12:30:45 */
  SLASH: 'YYYY/MM/DD HH:mm:ss',

  /** 仅日期: 2024-02-16 */
  DATE_ONLY: 'YYYY-MM-DD',

  /** 仅时间: 12:30:45 */
  TIME_ONLY: 'HH:mm:ss',

  /** ISO 8601: 2024-02-16T12:30:45.123Z */
  ISO_8601: 'YYYY-MM-DDTHH:mm:ss.SSSZ',

  /** 英文月份: Feb 16, 2024 12:30:45 */
  ENGLISH_MONTH: 'MMM DD, YYYY HH:mm:ss',
} as const;

/**
 * 预设格式列表(用于 UI 选择器)
 */
export const PRESET_FORMAT_LIST = [
  { label: '标准格式', value: PRESET_FORMATS.STANDARD, example: '2024-02-16 12:30:45' },
  { label: '斜杠分隔', value: PRESET_FORMATS.SLASH, example: '2024/02/16 12:30:45' },
  { label: '仅日期', value: PRESET_FORMATS.DATE_ONLY, example: '2024-02-16' },
  { label: '仅时间', value: PRESET_FORMATS.TIME_ONLY, example: '12:30:45' },
  { label: 'ISO 8601', value: PRESET_FORMATS.ISO_8601, example: '2024-02-16T12:30:45.123Z' },
  { label: '英文月份', value: PRESET_FORMATS.ENGLISH_MONTH, example: 'Feb 16, 2024 12:30:45' },
] as const;

/**
 * 格式化 token 说明(用于帮助文档)
 */
export const FORMAT_TOKENS = {
  // 年份
  YYYY: '四位年份 (2024)',
  YY: '两位年份 (24)',

  // 月份
  MM: '两位月份 (01-12)',
  M: '月份 (1-12)',
  MMM: '英文月份缩写 (Jan-Dec)',
  MMMM: '英文月份全称 (January-December)',

  // 日期
  DD: '两位日期 (01-31)',
  D: '日期 (1-31)',

  // 小时
  HH: '24小时制两位小时 (00-23)',
  H: '24小时制小时 (0-23)',
  hh: '12小时制两位小时 (01-12)',
  h: '12小时制小时 (1-12)',

  // 分钟
  mm: '两位分钟 (00-59)',
  m: '分钟 (0-59)',

  // 秒
  ss: '两位秒 (00-59)',
  s: '秒 (0-59)',

  // 毫秒
  SSS: '三位毫秒 (000-999)',

  // 上午/下午
  A: '上午/下午 (AM/PM)',
  a: '上午/下午 (am/pm)',

  // 时区
  Z: '时区偏移 (+08:00)',
  ZZ: '时区偏移 (+0800)',
} as const;
