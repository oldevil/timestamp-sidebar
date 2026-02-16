import * as vscode from 'vscode';
import {
  WebviewMessage,
  ExtensionMessage,
} from './types/messages';

/**
 * 侧边栏视图提供者
 * 实现 WebviewViewProvider 接口,负责管理侧边栏的 Webview
 */
export class SidebarProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;
  private _disposables: vscode.Disposable[] = [];

  constructor(private readonly _extensionUri: vscode.Uri) {}

  /**
   * 解析 Webview 视图
   * 当侧边栏被打开时,VSCode 会调用此方法
   * @param webviewView Webview 视图对象
   * @param context Webview 视图上下文
   * @param _token 取消令牌
   */
  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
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
      case 'getConfig':
        // TODO: 在任务 4.1 中实现配置加载
        console.log('Received getConfig message');
        this._sendMessage({
          type: 'configLoaded',
          config: {
            timestampFormat: '10',
            dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
            timezone: 'Asia/Shanghai',
            customFormats: [],
          },
        });
        break;

      case 'saveConfig':
        // TODO: 在任务 4.4 中实现配置保存
        console.log('Received saveConfig message:', message.config);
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
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <title>Timestamp Sidebar</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      padding: 16px;
      color: var(--vscode-foreground);
      background-color: var(--vscode-sideBar-background);
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
    }

    .container {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .section-label {
      font-size: 12px;
      color: var(--vscode-descriptionForeground);
      font-weight: 500;
    }

    .input-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .input-wrapper {
      flex: 1;
      position: relative;
    }

    input[type="text"],
    select {
      width: 100%;
      padding: 8px;
      background-color: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border: 1px solid var(--vscode-input-border);
      border-radius: 2px;
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 13px;
      outline: none;
    }

    input[type="text"]:focus,
    select:focus {
      border-color: var(--vscode-focusBorder);
    }

    input[type="text"].error {
      border-color: var(--vscode-inputValidation-errorBorder);
      background-color: var(--vscode-inputValidation-errorBackground);
    }

    select {
      cursor: pointer;
      font-family: var(--vscode-font-family);
    }

    button {
      padding: 6px 12px;
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      border-radius: 2px;
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
      transition: background-color 0.1s;
    }

    button:hover {
      background-color: var(--vscode-button-hoverBackground);
    }

    button:active {
      background-color: var(--vscode-button-hoverBackground);
      opacity: 0.9;
    }

    button.secondary {
      background-color: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }

    button.secondary:hover {
      background-color: var(--vscode-button-secondaryHoverBackground);
    }

    .copy-btn {
      min-width: 32px;
      padding: 6px 8px;
      font-size: 14px;
    }

    .format-toggle {
      display: flex;
      gap: 4px;
    }

    .format-toggle button {
      flex: 1;
      padding: 4px 8px;
      font-size: 11px;
    }

    .format-toggle button.active {
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }

    .format-toggle button:not(.active) {
      background-color: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }

    .divider {
      height: 1px;
      background-color: var(--vscode-panel-border);
      margin: 4px 0;
    }

    .error-message {
      font-size: 11px;
      color: var(--vscode-errorForeground);
      margin-top: 4px;
      display: none;
    }

    .error-message.show {
      display: block;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- 标题区域 -->
    <header class="header">
      <span>⏰</span>
      <span>Timestamp Sidebar</span>
    </header>

    <div class="divider"></div>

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
          <div id="timestampError" class="error-message"></div>
        </div>
        <button id="copyTimestampBtn" class="copy-btn" title="复制时间戳">📋</button>
      </div>
    </section>

    <div class="divider"></div>

    <!-- 日期时间格式选择器 -->
    <section class="section">
      <label class="section-label" for="dateFormatSelect">日期时间格式</label>
      <select id="dateFormatSelect">
        <option value="YYYY-MM-DD HH:mm:ss">YYYY-MM-DD HH:mm:ss</option>
        <option value="YYYY/MM/DD HH:mm:ss">YYYY/MM/DD HH:mm:ss</option>
        <option value="DD/MM/YYYY HH:mm:ss">DD/MM/YYYY HH:mm:ss</option>
        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        <option value="HH:mm:ss">HH:mm:ss</option>
        <option value="YYYY-MM-DDTHH:mm:ss">ISO 8601</option>
      </select>
    </section>

    <!-- 时区选择器 -->
    <section class="section">
      <label class="section-label" for="timezoneSelect">时区</label>
      <select id="timezoneSelect">
        <option value="Asia/Shanghai">Asia/Shanghai</option>
        <option value="UTC">UTC</option>
        <option value="America/New_York">America/New_York</option>
        <option value="America/Los_Angeles">America/Los_Angeles</option>
        <option value="Europe/London">Europe/London</option>
        <option value="Asia/Tokyo">Asia/Tokyo</option>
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
          <div id="datetimeError" class="error-message"></div>
        </div>
        <button id="copyDatetimeBtn" class="copy-btn" title="复制日期时间">📋</button>
      </div>
    </section>
  </div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();

    // 页面加载完成后获取配置
    window.addEventListener('DOMContentLoaded', () => {
      vscode.postMessage({ type: 'getConfig' });
    });

    // 监听来自 Extension 的消息
    window.addEventListener('message', event => {
      const message = event.data;

      switch (message.type) {
        case 'configLoaded':
          // TODO: 在任务 3.3 中实现配置加载逻辑
          console.log('Config loaded:', message.config);
          break;
        case 'copySuccess':
          // TODO: 在任务 3.6 中实现复制成功反馈
          console.log('Copy success');
          break;
        case 'copyFailed':
          // TODO: 在任务 3.6 中实现复制失败反馈
          console.error('Copy failed:', message.error);
          break;
      }
    });

    // 当前时间按钮
    document.getElementById('currentTimeBtn').addEventListener('click', () => {
      // TODO: 在任务 3.6 中实现当前时间功能
      console.log('Current time button clicked');
    });

    // 时间戳格式切换
    document.getElementById('format10Btn').addEventListener('click', function() {
      // TODO: 在任务 3.4 中实现格式切换逻辑
      document.getElementById('format10Btn').classList.add('active');
      document.getElementById('format13Btn').classList.remove('active');
      console.log('Switched to 10-digit format');
    });

    document.getElementById('format13Btn').addEventListener('click', function() {
      // TODO: 在任务 3.4 中实现格式切换逻辑
      document.getElementById('format10Btn').classList.remove('active');
      document.getElementById('format13Btn').classList.add('active');
      console.log('Switched to 13-digit format');
    });

    // 时间戳输入框
    document.getElementById('timestampInput').addEventListener('input', (e) => {
      // TODO: 在任务 3.3 中实现双向同步转换逻辑
      console.log('Timestamp input changed:', e.target.value);
    });

    // 日期时间输入框
    document.getElementById('datetimeInput').addEventListener('input', (e) => {
      // TODO: 在任务 3.3 中实现双向同步转换逻辑
      console.log('Datetime input changed:', e.target.value);
    });

    // 日期时间格式选择器
    document.getElementById('dateFormatSelect').addEventListener('change', (e) => {
      // TODO: 在任务 3.4 中实现格式选择逻辑
      console.log('Date format changed:', e.target.value);
    });

    // 时区选择器
    document.getElementById('timezoneSelect').addEventListener('change', (e) => {
      // TODO: 在任务 3.5 中实现时区选择逻辑
      console.log('Timezone changed:', e.target.value);
    });

    // 复制时间戳按钮
    document.getElementById('copyTimestampBtn').addEventListener('click', () => {
      const timestamp = document.getElementById('timestampInput').value;
      if (timestamp) {
        vscode.postMessage({
          type: 'copyToClipboard',
          text: timestamp
        });
      }
    });

    // 复制日期时间按钮
    document.getElementById('copyDatetimeBtn').addEventListener('click', () => {
      const datetime = document.getElementById('datetimeInput').value;
      if (datetime) {
        vscode.postMessage({
          type: 'copyToClipboard',
          text: datetime
        });
      }
    });
  </script>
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

