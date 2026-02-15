/**
 * 时区工具函数
 * 提供时区相关的辅助功能
 */

import dayjs from './dayjsConfig';

/**
 * 获取系统本地时区
 * @returns 系统本地时区字符串 (如 'Asia/Shanghai', 'America/New_York')
 */
export function getLocalTimezone(): string {
  return dayjs.tz.guess();
}

/**
 * 获取时区的UTC偏移量
 * @param timezone 时区字符串
 * @returns UTC偏移量字符串 (如 'UTC+8', 'UTC-5')
 */
export function getTimezoneOffset(timezone: string): string {
  const offset = dayjs().tz(timezone).utcOffset();
  const hours = Math.floor(Math.abs(offset) / 60);
  const minutes = Math.abs(offset) % 60;
  const sign = offset >= 0 ? '+' : '-';

  if (minutes === 0) {
    return `UTC${sign}${hours}`;
  } else {
    return `UTC${sign}${hours}:${minutes.toString().padStart(2, '0')}`;
  }
}

/**
 * 验证时区是否有效
 * @param timezone 时区字符串
 * @returns 是否为有效时区
 */
export function isValidTimezone(timezone: string): boolean {
  try {
    dayjs().tz(timezone);
    return true;
  } catch {
    return false;
  }
}
