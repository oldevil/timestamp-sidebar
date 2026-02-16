/**
 * 消息类型定义
 * 定义 Extension 与 Webview 之间的通信消息格式
 */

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
  | { type: 'saveConfig'; config: UserConfig }
  | { type: 'copyToClipboard'; text: string }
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
  | { type: 'copySuccess' }
  | { type: 'copyFailed'; error: string }
  | { type: 'timestampConverted'; success: boolean; datetime?: string; error?: string }
  | { type: 'datetimeConverted'; success: boolean; timestamp?: string; error?: string };
