/**
 * 输入验证器模块
 * 提供时间戳和日期时间的输入验证功能
 */

import dayjs from './dayjsConfig';
import { TIMESTAMP_RANGES, YEAR_RANGE } from '../constants/timeConstants';

/**
 * 验证结果接口
 */
export interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
}

/**
 * 输入验证器类
 * 提供时间戳和日期时间的验证功能
 */
export class Validator {
  /**
   * 验证时间戳
   * @param timestamp 时间戳字符串
   * @param format 时间戳格式(10位或13位)
   * @returns 验证结果
   */
  public static validateTimestamp(
    timestamp: string,
    format: '10' | '13'
  ): ValidationResult {
    // 检查是否为空
    if (!timestamp || timestamp.trim() === '') {
      return {
        isValid: false,
        errorMessage: '时间戳不能为空'
      };
    }

    // 去除首尾空格
    const trimmedTimestamp = timestamp.trim();

    // 检查是否为纯数字
    if (!/^\d+$/.test(trimmedTimestamp)) {
      return {
        isValid: false,
        errorMessage: '时间戳必须是纯数字'
      };
    }

    // 检查位数是否正确
    const expectedLength = format === '10' ? 10 : 13;
    if (trimmedTimestamp.length !== expectedLength) {
      return {
        isValid: false,
        errorMessage: `时间戳位数不正确,应为 ${expectedLength} 位,实际为 ${trimmedTimestamp.length} 位`
      };
    }

    // 转换为数字并检查范围
    const ts = parseInt(trimmedTimestamp, 10);

    // 检查是否为安全整数
    if (!Number.isSafeInteger(ts)) {
      return {
        isValid: false,
        errorMessage: '时间戳数值超出安全范围'
      };
    }

    // 根据格式选择范围
    const minTs = format === '10' ? TIMESTAMP_RANGES.MIN_10 : TIMESTAMP_RANGES.MIN_13;
    const maxTs = format === '10' ? TIMESTAMP_RANGES.MAX_10 : TIMESTAMP_RANGES.MAX_13;

    // 检查时间戳范围
    if (ts < minTs || ts > maxTs) {
      return {
        isValid: false,
        errorMessage: `时间戳超出合理范围 (${YEAR_RANGE.MIN}-${YEAR_RANGE.MAX}),当前值: ${ts}`
      };
    }

    // 验证通过
    return {
      isValid: true
    };
  }

  /**
   * 验证日期时间
   * @param dateTime 日期时间字符串
   * @param format 日期时间格式
   * @returns 验证结果
   */
  public static validateDateTime(
    dateTime: string,
    format: string
  ): ValidationResult {
    // 检查是否为空
    if (!dateTime || dateTime.trim() === '') {
      return {
        isValid: false,
        errorMessage: '日期时间不能为空'
      };
    }

    // 检查格式是否为空
    if (!format || format.trim() === '') {
      return {
        isValid: false,
        errorMessage: '日期时间格式不能为空'
      };
    }

    // 去除首尾空格
    const trimmedDateTime = dateTime.trim();
    const trimmedFormat = format.trim();

    // 使用 dayjs 解析日期时间
    const dayjsObj = dayjs(trimmedDateTime, trimmedFormat, true); // strict mode

    // 检查是否解析成功
    if (!dayjsObj.isValid()) {
      return {
        isValid: false,
        errorMessage: `日期时间格式不正确,应符合格式: ${trimmedFormat}`
      };
    }

    // 检查日期是否在合理范围内
    const year = dayjsObj.year();
    if (year < YEAR_RANGE.MIN || year > YEAR_RANGE.MAX) {
      return {
        isValid: false,
        errorMessage: `日期超出合理范围 (${YEAR_RANGE.MIN}-${YEAR_RANGE.MAX}),当前年份: ${year}`
      };
    }

    // 验证通过
    return {
      isValid: true
    };
  }
}

