import * as vscode from 'vscode';

/**
 * 用户配置接口
 * 符合 spec 4.2.1 节的配置数据结构
 */
export interface UserConfig {
  timestampFormat: '10' | '13';           // 时间戳格式
  dateTimeFormat: string;                  // 日期时间格式
  timezone: string;                        // 时区
  customFormats: string[];                 // 用户自定义格式列表
}

/**
 * 时区信息接口
 * 符合 spec 4.3.3 节的 TimezoneInfo 接口定义
 */
export interface TimezoneInfo {
  name: string;        // 时区名称,如 "Asia/Shanghai"
  label: string;       // 显示标签,如 "中国标准时间 (UTC+8)"
  offset: string;      // 偏移量,如 "+08:00"
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: UserConfig = {
  timestampFormat: '13',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
  timezone: 'Asia/Shanghai',
  customFormats: []
};

/**
 * 预设日期时间格式列表
 */
const PRESET_FORMATS: string[] = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY/MM/DD HH:mm:ss',
  'YYYY-MM-DD',
  'HH:mm:ss',
  'YYYY-MM-DDTHH:mm:ss.SSSZ',
  'MMM DD, YYYY HH:mm:ss'
];

/**
 * 常用时区列表
 */
const TIMEZONES: TimezoneInfo[] = [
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
 * 配置存储类
 * 符合 spec 4.3.3 节的 API 设计
 */
export class ConfigStorage {
  private static readonly CONFIG_KEY = 'timestampSidebar.userConfig';
  private context: vscode.ExtensionContext;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  /**
   * 获取用户配置
   * @returns 用户配置对象
   */
  getConfig(): UserConfig {
    const config = this.context.globalState.get<UserConfig>(ConfigStorage.CONFIG_KEY);
    return config || DEFAULT_CONFIG;
  }

  /**
   * 保存用户配置
   * @param config 用户配置对象
   */
  async saveConfig(config: UserConfig): Promise<void> {
    await this.context.globalState.update(ConfigStorage.CONFIG_KEY, config);
  }

  /**
   * 获取预设格式列表
   * @returns 预设格式数组
   */
  getPresetFormats(): string[] {
    return [...PRESET_FORMATS];
  }

  /**
   * 获取时区列表
   * @returns 时区数组
   */
  getTimezones(): TimezoneInfo[] {
    return [...TIMEZONES];
  }
}
