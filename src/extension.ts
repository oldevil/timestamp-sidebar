import * as vscode from 'vscode';
import { SidebarProvider } from './sidebarProvider';

/**
 * 插件激活函数
 * 当用户打开侧边栏时会被调用
 * @param context 插件上下文,用于管理插件的生命周期
 */
export function activate(context: vscode.ExtensionContext) {
  const startTime = Date.now();

  console.log('Timestamp Sidebar extension is now active!');

  // 创建并注册侧边栏视图提供者
  const sidebarProvider = new SidebarProvider(context.extensionUri, context);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      'timestamp-sidebar',
      sidebarProvider
    )
  );

  const activationTime = Date.now() - startTime;
  console.log(`Timestamp Sidebar activated in ${activationTime}ms`);

  // 确保激活时间符合性能要求 (< 200ms)
  if (activationTime > 200) {
    console.warn(
      `Activation time (${activationTime}ms) exceeds the recommended 200ms threshold`
    );
  }
}

/**
 * 插件停用函数
 * 当插件被禁用或 VSCode 关闭时会被调用
 * 用于清理资源和保存状态
 */
export function deactivate() {
  console.log('Timestamp Sidebar extension is now deactivated');
  // 清理资源
  // 目前没有需要清理的资源,在后续任务中可能会添加
}
