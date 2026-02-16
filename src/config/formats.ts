/**
 * 日期时间格式配置模块
 * 符合 spec 3.1.2 节的预设格式要求
 */

/**
 * 日期时间格式信息接口
 */
export interface DateTimeFormatInfo {
  format: string;        // 格式字符串
  description: string;   // 格式描述
  example: string;       // 格式示例
}

/**
 * 预设日期时间格式列表
 * 包含 6 种常用格式,每种格式都有详细的描述和示例
 */
export const PRESET_FORMATS: DateTimeFormatInfo[] = [
  {
    format: 'YYYY-MM-DD HH:mm:ss',
    description: '标准格式',
    example: '2024-02-15 14:30:45'
  },
  {
    format: 'YYYY/MM/DD HH:mm:ss',
    description: '斜杠分隔',
    example: '2024/02/15 14:30:45'
  },
  {
    format: 'YYYY-MM-DD',
    description: '仅日期',
    example: '2024-02-15'
  },
  {
    format: 'HH:mm:ss',
    description: '仅时间',
    example: '14:30:45'
  },
  {
    format: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
    description: 'ISO 8601',
    example: '2024-02-15T14:30:45.123Z'
  },
  {
    format: 'MMM DD, YYYY HH:mm:ss',
    description: '英文月份',
    example: 'Feb 15, 2024 14:30:45'
  }
];

/**
 * 获取所有预设格式的格式字符串列表
 * @returns 格式字符串数组
 */
export function getPresetFormatStrings(): string[] {
  return PRESET_FORMATS.map(f => f.format);
}

/**
 * 根据格式字符串获取格式信息
 * @param format 格式字符串
 * @returns 格式信息对象,如果未找到则返回 undefined
 */
export function getFormatInfo(format: string): DateTimeFormatInfo | undefined {
  return PRESET_FORMATS.find(f => f.format === format);
}
