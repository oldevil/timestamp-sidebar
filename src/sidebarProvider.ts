import * as vscode from 'vscode';
import {
  WebviewMessage,
  ExtensionMessage,
} from './types/messages';
import { TimeConverter } from './converter/timeConverter';
import { Validator } from './utils/validator';
import { ConfigStorage } from './config/storage';
import { COMMON_TIMEZONES } from './config/timezones';

/**
 * 侧边栏视图提供者
 * 实现 WebviewViewProvider 接口,负责管理侧边栏的 Webview
 */
export class SidebarProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;
  private _disposables: vscode.Disposable[] = [];
  private _configStorage: ConfigStorage;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _context: vscode.ExtensionContext
  ) {
    this._configStorage = new ConfigStorage(_context);
  }

  /**
   * 解析 Webview 视图
   * 当侧边栏被打开时,VSCode 会调用此方法
   * @param webviewView Webview 视图对象
   * @param context Webview 视图上下文
   * @param _token 取消令牌
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    const startTime = Date.now();

    this._view = webviewView;

    // 配置 Webview 选项
    webviewView.webview.options = {
      // 允许在 Webview 中执行脚本
      enableScripts: true,
      // 限制 Webview 只能加载本地资源
      localResourceRoots: [this._extensionUri],
    };

    // 设置 Webview 的 HTML 内容
    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // 监听来自 Webview 的消息,并将订阅添加到 disposables 中
    const messageDisposable = webviewView.webview.onDidReceiveMessage(
      (message) => {
        this._handleMessage(message);
      }
    );
    this._disposables.push(messageDisposable);

    const initTime = Date.now() - startTime;
    console.log(`Webview initialized in ${initTime}ms`);

    // 确保初始化时间符合性能要求 (< 500ms)
    if (initTime > 500) {
      console.warn(
        `Webview initialization time (${initTime}ms) exceeds the recommended 500ms threshold`
      );
    }
  }

  /**
   * 处理来自 Webview 的消息
   * @param message 消息对象
   */
  private _handleMessage(message: WebviewMessage) {
    switch (message.type) {
      case 'getConfig': {
        // 读取配置并发送到 Webview
        const config = this._configStorage.getConfig();
        this._sendMessage({
          type: 'configLoaded',
          config: config,
        });
        break;
      }

      case 'getTimezones':
        // 发送时区列表到 Webview
        this._sendMessage({
          type: 'timezonesLoaded',
          timezones: COMMON_TIMEZONES || [],
        });
        break;

      case 'saveConfig':
        // 保存配置到存储
        this._configStorage.saveConfig(message.config).then(
          () => {
            console.log('Config saved successfully:', message.config);
          },
          (error) => {
            console.error('Failed to save config:', error);
          }
        );
        break;

      case 'copyToClipboard':
        // 复制文本到剪贴板
        vscode.env.clipboard.writeText(message.text).then(
          () => {
            this._sendMessage({ type: 'copySuccess' });
          },
          (error) => {
            this._sendMessage({
              type: 'copyFailed',
              error: error.message,
            });
          }
        );
        break;

      case 'validateFormat':
        // 验证日期时间格式
        try {
          const testFormat = message.format;

          // 检查格式是否为空或只包含空白字符
          if (!testFormat || testFormat.trim() === '') {
            this._sendMessage({
              type: 'formatValidated',
              success: false,
              error: '格式不能为空',
            });
            return;
          }

          // 检查格式是否包含有效的 dayjs 格式化标记
          // dayjs 支持的格式标记：YYYY, YY, MM, M, DD, D, HH, H, hh, h, mm, m, ss, s, SSS, A, a, Z, ZZ 等
          const validTokens = /[YMDHhmsaAZzSQWwXx]/;
          if (!validTokens.test(testFormat)) {
            this._sendMessage({
              type: 'formatValidated',
              success: false,
              error: '格式必须包含有效的日期时间标记（如 YYYY, MM, DD, HH, mm, ss 等）',
            });
            return;
          }

          // 使用测试时间戳验证格式是否能正常工作
          const testTimestamp = '1609459200'; // 2021-01-01 00:00:00 UTC
          const formatted = TimeConverter.timestampToDateTime(
            testTimestamp,
            testFormat,
            'UTC'
          );

          // 验证格式化结果是否合理（不应该和格式字符串完全相同）
          // 如果格式无效，dayjs 可能会直接返回格式字符串本身
          if (formatted === testFormat) {
            this._sendMessage({
              type: 'formatValidated',
              success: false,
              error: '格式无效，请使用有效的 dayjs 格式标记',
            });
            return;
          }

          // 格式有效
          this._sendMessage({
            type: 'formatValidated',
            success: true,
            format: message.format,
          });
        } catch (error) {
          // 格式无效
          this._sendMessage({
            type: 'formatValidated',
            success: false,
            error: error instanceof Error ? error.message : '格式无效',
          });
        }
        break;

      case 'convertTimestamp':
        // 时间戳转日期时间
        try {
          // 验证时间戳
          const validationResult = Validator.validateTimestamp(
            message.timestamp,
            message.timestampFormat
          );

          if (!validationResult.isValid) {
            this._sendMessage({
              type: 'timestampConverted',
              success: false,
              error: validationResult.errorMessage || '时间戳验证失败',
            });
            return;
          }

          // 转换时间戳
          const datetime = TimeConverter.timestampToDateTime(
            message.timestamp,
            message.format,
            message.timezone
          );

          this._sendMessage({
            type: 'timestampConverted',
            success: true,
            datetime: datetime,
          });
        } catch (error) {
          this._sendMessage({
            type: 'timestampConverted',
            success: false,
            error: error instanceof Error ? error.message : '转换失败',
          });
        }
        break;

      case 'convertDatetime':
        // 日期时间转时间戳
        try {
          // 验证日期时间
          const validationResult = Validator.validateDateTime(
            message.datetime,
            message.format
          );

          if (!validationResult.isValid) {
            this._sendMessage({
              type: 'datetimeConverted',
              success: false,
              error: validationResult.errorMessage || '日期时间验证失败',
            });
            return;
          }

          // 转换日期时间
          const timestamp = TimeConverter.dateTimeToTimestamp(
            message.datetime,
            message.format,
            message.timezone,
            message.timestampFormat
          );

          this._sendMessage({
            type: 'datetimeConverted',
            success: true,
            timestamp: timestamp,
          });
        } catch (error) {
          this._sendMessage({
            type: 'datetimeConverted',
            success: false,
            error: error instanceof Error ? error.message : '转换失败',
          });
        }
        break;
    }
  }

  /**
   * 发送消息到 Webview
   * @param message 消息对象
   */
  private _sendMessage(message: ExtensionMessage) {
    if (this._view) {
      try {
        this._view.webview.postMessage(message);
      } catch (error) {
        console.error('Failed to send message to webview:', error);
      }
    }
  }

  /**
   * 清理资源
   * 释放所有订阅的事件监听器
   */
  public dispose() {
    this._disposables.forEach((d) => d.dispose());
    this._disposables = [];
  }

  /**
   * 生成 Webview 的 HTML 内容
   * @param webview Webview 对象
   * @returns HTML 字符串
   */
  private _getHtmlForWebview(webview: vscode.Webview): string {
    const nonce = this._getNonce();

    // 获取 CSS 文件的 URI - 使用 vscode.Uri.file 来确保路径正确
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'src', 'webview', 'style.css')
    );

    // 获取 JS 文件的 URI - 使用 vscode.Uri.file 来确保路径正确
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'src', 'webview', 'main.js')
    );

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
  <title>Timestamp Sidebar</title>
  <link rel="stylesheet" href="${styleUri}">
</head>
<body>
  <div class="container">
    <!-- 当前时间按钮 -->
    <section class="section">
      <button id="currentTimeBtn" class="secondary">当前时间</button>
    </section>

    <div class="divider"></div>

    <!-- 时间戳格式切换 -->
    <section class="section">
      <label class="section-label">时间戳格式</label>
      <div class="format-toggle">
        <button id="format10Btn" class="active" data-format="10">10位 (秒)</button>
        <button id="format13Btn" data-format="13">13位 (毫秒)</button>
      </div>
    </section>

    <!-- 时间戳输入框 -->
    <section class="section">
      <label class="section-label" for="timestampInput">时间戳</label>
      <div class="input-group">
        <div class="input-wrapper">
          <input
            type="text"
            id="timestampInput"
            placeholder="输入时间戳..."
            autocomplete="off"
          />
        </div>
        <button id="copyTimestampBtn" class="copy-btn" title="复制时间戳">📋</button>
      </div>
      <div id="timestampError" class="error-message"></div>
    </section>

    <div class="divider"></div>

    <!-- 日期时间格式选择器 -->
    <section class="section">
      <div class="format-header">
        <label class="section-label" for="dateFormatSelect">日期时间格式</label>
        <a href="https://day.js.org/docs/en/display/format" target="_blank" class="help-link" title="查看格式化帮助">❓</a>
      </div>
      <div class="select-with-delete">
        <select id="dateFormatSelect">
          <!-- 预设格式将通过 JavaScript 动态加载 -->
        </select>
        <button id="deleteFormatBtn" class="delete-format-btn" title="删除此自定义格式" style="display: none;">🗑️</button>
      </div>
      <!-- 自定义格式输入区域 - 默认隐藏 -->
      <div id="customFormatSection" class="custom-format-section">
        <input
          type="text"
          id="customFormatInput"
          placeholder="输入自定义格式，例如：YYYY/MM/DD HH:mm"
          autocomplete="off"
        />
        <div id="customFormatError" class="error-message"></div>
        <div class="button-group">
          <button id="saveCustomFormatBtn" class="btn-small">保存</button>
          <button id="cancelCustomFormatBtn" class="btn-small secondary">取消</button>
        </div>
      </div>
    </section>

    <!-- 时区选择器 -->
    <section class="section">
      <label class="section-label" for="timezoneSelect">时区</label>
      <select id="timezoneSelect">
        <!-- 时区列表将通过 JavaScript 动态加载 -->
      </select>
    </section>

    <!-- 日期时间输入框 -->
    <section class="section">
      <label class="section-label" for="datetimeInput">日期时间</label>
      <div class="input-group">
        <div class="input-wrapper">
          <input
            type="text"
            id="datetimeInput"
            placeholder="输入日期时间..."
            autocomplete="off"
          />
          <!-- 时间选择器 -->
          <div id="datetimePicker" class="datetime-picker" style="display: none;">
            <div class="picker-header">
              <button id="pickerPrevYear" class="picker-nav-btn picker-nav-year" title="上一年">«</button>
              <button id="pickerPrevMonth" class="picker-nav-btn" title="上一月">‹</button>
              <span id="pickerMonthYear" class="picker-month-year"></span>
              <button id="pickerNextMonth" class="picker-nav-btn" title="下一月">›</button>
              <button id="pickerNextYear" class="picker-nav-btn picker-nav-year" title="下一年">»</button>
            </div>
            <!-- 年份选择器 -->
            <div id="yearPicker" class="year-picker" style="display: none;">
              <div class="year-picker-header">
                <button id="yearPickerPrev" class="picker-nav-btn">‹</button>
                <span id="yearPickerRange" class="year-picker-range"></span>
                <button id="yearPickerNext" class="picker-nav-btn">›</button>
              </div>
              <div id="yearPickerGrid" class="year-picker-grid"></div>
            </div>
            <div class="picker-calendar">
              <div class="picker-weekdays">
                <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
              </div>
              <div id="pickerDays" class="picker-days"></div>
            </div>
            <div class="picker-time">
              <input type="number" id="pickerHour" class="picker-time-input" min="0" max="23" placeholder="时" />
              <span>:</span>
              <input type="number" id="pickerMinute" class="picker-time-input" min="0" max="59" placeholder="分" />
              <span>:</span>
              <input type="number" id="pickerSecond" class="picker-time-input" min="0" max="59" placeholder="秒" />
            </div>
            <div class="picker-actions">
              <button id="pickerConfirm" class="picker-btn">确定</button>
              <button id="pickerCancel" class="picker-btn secondary">取消</button>
            </div>
          </div>
        </div>
        <button id="copyDatetimeBtn" class="copy-btn" title="复制日期时间">📋</button>
      </div>
      <div id="datetimeError" class="error-message"></div>
    </section>
  </div>

  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  /**
   * 生成随机 nonce 用于 CSP
   * @returns 随机字符串
   */
  private _getNonce(): string {
    let text = '';
    const possible =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }
}

