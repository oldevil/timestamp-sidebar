/**
 * 日期时间格式化工具模块
 * 提供格式验证、格式化和解析功能
 */

import dayjs from './dayjsConfig';
import { PRESET_FORMATS } from '../constants/formatConstants';

/**
 * 格式验证结果接口
 */
export interface FormatValidationResult {
  /** 是否有效 */
  isValid: boolean;
  /** 错误信息(如果无效) */
  message?: string;
}

/**
 * 格式化工具类
 */
export class Formatter {
  /**
   * 验证日期时间格式字符串是否有效
   * @param format 格式字符串
   * @returns 验证结果
   */
  public static validateFormat(format: string): FormatValidationResult {
    // 检查是否为空
    if (!format || format.trim() === '') {
      return {
        isValid: false,
        message: '格式字符串不能为空',
      };
    }

    // 定义有效的 dayjs 格式化 token (按长度排序,优先匹配长的)
    const validTokens = [
      'YYYY', 'MMMM', 'dddd', 'MMM', 'ddd', 'SSS', 'Do',
      'YY', 'MM', 'DD', 'HH', 'hh', 'mm', 'ss', 'ZZ', 'WW', 'ww',
      'M', 'D', 'H', 'h', 'm', 's', 'A', 'a', 'Z', 'Q', 'w', 'W', 'X', 'x', 'T'
    ];

    // 使用正则表达式检查是否包含有效的 token
    // 需要确保 token 不是其他单词的一部分
    let hasValidToken = false;
    for (const token of validTokens) {
      // 创建正则表达式,确保 token 前后不是字母
      const regex = new RegExp(`(?:^|[^A-Za-z])${token}(?:[^A-Za-z]|$)`);
      if (regex.test(format)) {
        hasValidToken = true;
        break;
      }
    }

    if (!hasValidToken) {
      return {
        isValid: false,
        message: '格式字符串无效,未包含有效的格式化 token',
      };
    }

    // 尝试使用当前时间进行格式化测试
    try {
      const testDate = dayjs();
      testDate.format(format);

      return {
        isValid: true,
      };
    } catch (error) {
      return {
        isValid: false,
        message: `格式字符串无效: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * 验证日期时间字符串是否符合指定格式
   * @param dateTime 日期时间字符串
   * @param format 格式字符串
   * @returns 验证结果
   */
  public static validateDateTimeWithFormat(
    dateTime: string,
    format: string
  ): FormatValidationResult {
    // 检查参数
    if (!dateTime || dateTime.trim() === '') {
      return {
        isValid: false,
        message: '日期时间字符串不能为空',
      };
    }

    if (!format || format.trim() === '') {
      return {
        isValid: false,
        message: '格式字符串不能为空',
      };
    }

    // 尝试解析
    try {
      const parsed = dayjs(dateTime, format, true); // strict mode

      if (!parsed.isValid()) {
        return {
          isValid: false,
          message: `日期时间字符串 "${dateTime}" 不符合格式 "${format}"`,
        };
      }

      return {
        isValid: true,
      };
    } catch (error) {
      return {
        isValid: false,
        message: `解析失败: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  /**
   * 格式化日期时间
   * @param dateTime dayjs 对象或日期时间字符串
   * @param format 目标格式
   * @returns 格式化后的字符串
   * @throws {Error} 当格式化失败时抛出错误
   */
  public static format(dateTime: dayjs.Dayjs | string, format: string): string {
    try {
      const dayjsObj = typeof dateTime === 'string' ? dayjs(dateTime) : dateTime;

      if (!dayjsObj.isValid()) {
        throw new Error('Invalid datetime');
      }

      return dayjsObj.format(format);
    } catch (error) {
      throw new Error(`Format failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 解析日期时间字符串
   * @param dateTime 日期时间字符串
   * @param format 格式字符串
   * @param strict 是否使用严格模式(默认 true)
   * @returns dayjs 对象
   * @throws {Error} 当解析失败时抛出错误
   */
  public static parse(dateTime: string, format: string, strict: boolean = true): dayjs.Dayjs {
    try {
      const parsed = dayjs(dateTime, format, strict);

      if (!parsed.isValid()) {
        throw new Error(`Failed to parse "${dateTime}" with format "${format}"`);
      }

      return parsed;
    } catch (error) {
      throw new Error(`Parse failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 检查格式字符串是否为预设格式
   * @param format 格式字符串
   * @returns 是否为预设格式
   */
  public static isPresetFormat(format: string): boolean {
    return Object.values(PRESET_FORMATS).includes(format as any);
  }

  /**
   * 获取格式示例
   * @param format 格式字符串
   * @returns 格式化示例字符串
   */
  public static getFormatExample(format: string): string {
    try {
      // 使用一个固定的日期时间作为示例
      const exampleDate = dayjs('2024-02-16 12:30:45.123');
      return exampleDate.format(format);
    } catch (error) {
      return '无效格式';
    }
  }
}
