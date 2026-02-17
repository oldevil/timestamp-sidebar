/**
 * 消息类型定义
 * 定义 Extension 与 Webview 之间的通信消息格式
 */

/**
 * 时区信息接口
 */
export interface TimezoneInfo {
  name: string; // 时区名称 (IANA 时区标识符)
  label: string; // 显示标签 (中文描述)
  offset: string; // 偏移量
}

/**
 * 用户配置接口
 */
export interface UserConfig {
  timestampFormat: '10' | '13'; // 时间戳格式
  dateTimeFormat: string; // 日期时间格式
  timezone: string; // 时区
  customFormats: string[]; // 用户自定义格式列表
}

/**
 * Webview 发送给 Extension 的消息类型
 */
export type WebviewMessage =
  | { type: 'getConfig' }
  | { type: 'getTimezones' }
  | { type: 'saveConfig'; config: UserConfig }
  | { type: 'copyToClipboard'; text: string }
  | { type: 'validateFormat'; format: string }
  | {
      type: 'convertTimestamp';
      timestamp: string;
      format: string;
      timezone: string;
      timestampFormat: '10' | '13';
    }
  | {
      type: 'convertDatetime';
      datetime: string;
      format: string;
      timezone: string;
      timestampFormat: '10' | '13';
    };

/**
 * Extension 发送给 Webview 的消息类型
 */
export type ExtensionMessage =
  | { type: 'configLoaded'; config: UserConfig }
  | { type: 'timezonesLoaded'; timezones: TimezoneInfo[] }
  | { type: 'copySuccess' }
  | { type: 'copyFailed'; error: string }
  | { type: 'formatValidated'; success: boolean; format?: string; error?: string }
  | { type: 'timestampConverted'; success: boolean; datetime?: string; error?: string }
  | { type: 'datetimeConverted'; success: boolean; timestamp?: string; error?: string };
