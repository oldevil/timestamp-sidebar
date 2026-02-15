import * as vscode from 'vscode';
import {
  WebviewMessage,
  ExtensionMessage,
  UserConfig,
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
    // TODO: 在任务 3.1 中实现完整的 HTML 结构
    // 目前返回一个简单的测试页面
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Timestamp Sidebar</title>
  <style>
    body {
      padding: 16px;
      color: var(--vscode-foreground);
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
    }
    h2 {
      margin-top: 0;
    }
    .test-section {
      margin: 16px 0;
      padding: 12px;
      border: 1px solid var(--vscode-input-border);
      border-radius: 4px;
    }
    button {
      padding: 6px 12px;
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      border-radius: 2px;
      cursor: pointer;
    }
    button:hover {
      background-color: var(--vscode-button-hoverBackground);
    }
    .message {
      margin-top: 8px;
      padding: 8px;
      background-color: var(--vscode-editor-background);
      border-radius: 2px;
      font-family: monospace;
    }
  </style>
</head>
<body>
  <h2>⏰ Timestamp Sidebar</h2>

  <div class="test-section">
    <h3>测试消息通信</h3>
    <button id="testGetConfig">获取配置</button>
    <button id="testCopy">测试复制</button>
    <div id="message" class="message"></div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    const messageDiv = document.getElementById('message');

    // 监听来自 Extension 的消息
    window.addEventListener('message', event => {
      const message = event.data;
      messageDiv.textContent = JSON.stringify(message, null, 2);

      if (message.type === 'copySuccess') {
        messageDiv.textContent = '✅ 复制成功!';
      } else if (message.type === 'copyFailed') {
        messageDiv.textContent = '❌ 复制失败: ' + message.error;
      }
    });

    // 测试获取配置
    document.getElementById('testGetConfig').addEventListener('click', () => {
      vscode.postMessage({ type: 'getConfig' });
    });

    // 测试复制功能
    document.getElementById('testCopy').addEventListener('click', () => {
      vscode.postMessage({
        type: 'copyToClipboard',
        text: 'Hello from Timestamp Sidebar!'
      });
    });

    // 页面加载完成后自动获取配置
    vscode.postMessage({ type: 'getConfig' });
  </script>
</body>
</html>`;
  }
}

