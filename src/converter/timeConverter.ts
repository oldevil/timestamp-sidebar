/**
 * 时间转换器模块
 * 提供时间戳与日期时间之间的双向转换功能
 */

import dayjs from '../utils/dayjsConfig';

// 定义合理的时间戳范围 (1970-2100)
const MIN_TIMESTAMP_10 = 0;           // 1970-01-01 00:00:00
const MAX_TIMESTAMP_10 = 4102444800;  // 2100-01-01 00:00:00
const MIN_TIMESTAMP_13 = 0;
const MAX_TIMESTAMP_13 = 4102444800000;

/**
 * 时间转换器类
 * 支持 10 位和 13 位时间戳格式
 * 支持自定义日期时间格式
 * 支持时区转换
 */
export class TimeConverter {
  /**
   * 时间戳转日期时间
   * @param timestamp 时间戳字符串
   * @param format 日期时间格式
   * @param timezone 时区
   * @returns 格式化的日期时间字符串
   * @throws {Error} 当参数无效或转换失败时抛出错误
   */
  public static timestampToDateTime(
    timestamp: string,
    format: string,
    timezone: string
  ): string {
    // 参数验证
    if (!timestamp || !format || !timezone) {
      throw new Error('All parameters are required');
    }

    // 将字符串转换为数字
    const ts = parseInt(timestamp, 10);

    // 检查是否为有效数字
    if (isNaN(ts)) {
      throw new Error('Invalid timestamp: not a number');
    }

    // 判断时间戳位数并验证范围
    let dayjsObj;
    if (timestamp.length === 10) {
      // 10 位时间戳(秒级)
      if (ts < MIN_TIMESTAMP_10 || ts > MAX_TIMESTAMP_10) {
        throw new Error(`Timestamp out of range (1970-2100): ${ts}`);
      }
      dayjsObj = dayjs.unix(ts);
    } else if (timestamp.length === 13) {
      // 13 位时间戳(毫秒级)
      if (ts < MIN_TIMESTAMP_13 || ts > MAX_TIMESTAMP_13) {
        throw new Error(`Timestamp out of range (1970-2100): ${ts}`);
      }
      dayjsObj = dayjs(ts);
    } else {
      throw new Error(`Invalid timestamp length: expected 10 or 13 digits, got ${timestamp.length}`);
    }

    // 应用时区并格式化
    try {
      return dayjsObj.tz(timezone).format(format);
    } catch (error) {
      throw new Error(`Invalid timezone or format: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 日期时间转时间戳
   * @param dateTime 日期时间字符串
   * @param format 日期时间格式
   * @param timezone 时区
   * @param timestampFormat 时间戳格式(10位或13位)
   * @returns 时间戳字符串
   * @throws {Error} 当参数无效或转换失败时抛出错误
   */
  public static dateTimeToTimestamp(
    dateTime: string,
    format: string,
    timezone: string,
    timestampFormat: '10' | '13'
  ): string {
    // 参数验证
    if (!dateTime || !format || !timezone || !timestampFormat) {
      throw new Error('All parameters are required');
    }

    // 解析日期时间字符串
    const dayjsObj = dayjs.tz(dateTime, format, timezone);

    // 检查是否解析成功
    if (!dayjsObj.isValid()) {
      throw new Error('Invalid datetime format');
    }

    // 根据格式返回时间戳
    if (timestampFormat === '10') {
      // 返回秒级时间戳
      return dayjsObj.unix().toString();
    } else {
      // 返回毫秒级时间戳
      return dayjsObj.valueOf().toString();
    }
  }

  /**
   * 获取当前时间戳
   * @param format 时间戳格式(10位或13位)
   * @returns 当前时间戳字符串
   * @throws {Error} 当参数无效时抛出错误
   */
  public static getCurrentTimestamp(format: '10' | '13'): string {
    if (!format) {
      throw new Error('Format parameter is required');
    }

    const now = dayjs();

    if (format === '10') {
      // 返回秒级时间戳
      return now.unix().toString();
    } else {
      // 返回毫秒级时间戳
      return now.valueOf().toString();
    }
  }

  /**
   * 获取当前日期时间
   * @param format 日期时间格式
   * @param timezone 时区
   * @returns 格式化的当前日期时间字符串
   * @throws {Error} 当参数无效或转换失败时抛出错误
   */
  public static getCurrentDateTime(format: string, timezone: string): string {
    // 参数验证
    if (!format || !timezone) {
      throw new Error('All parameters are required');
    }

    try {
      return dayjs().tz(timezone).format(format);
    } catch (error) {
      throw new Error(`Invalid timezone or format: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
