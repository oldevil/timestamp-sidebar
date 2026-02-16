/**
 * Webview 主逻辑
 * 实现双向同步转换、防抖优化、视觉反馈等功能
 */

// 获取 VSCode API
const vscode = acquireVsCodeApi();

// 全局状态
let currentConfig = {
  timestampFormat: '10',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
  timezone: 'Asia/Shanghai',
  customFormats: []
};

// 防抖定时器
let timestampDebounceTimer = null;
let datetimeDebounceTimer = null;

// 转换标志，防止循环更新
let isUpdatingFromTimestamp = false;
let isUpdatingFromDatetime = false;

/**
 * 防抖函数
 * @param {Function} func 要执行的函数
 * @param {number} delay 延迟时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
function debounce(func, delay) {
  let timer = null;
  return function(...args) {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      func.apply(this, args);
      timer = null;
    }, delay);
  };
}

/**
 * 显示错误状态
 * @param {string} inputId 输入框 ID
 * @param {string} errorId 错误提示 ID
 * @param {string} message 错误信息
 */
function showError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const errorElement = document.getElementById(errorId);

  if (input) {
    input.classList.add('error');
  }

  if (errorElement) {
    errorElement.textContent = message;
    errorElement.style.display = 'block';
  }
}

/**
 * 清除错误状态
 * @param {string} inputId 输入框 ID
 * @param {string} errorId 错误提示 ID
 */
function clearError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const errorElement = document.getElementById(errorId);

  if (input) {
    input.classList.remove('error');
  }

  if (errorElement) {
    errorElement.textContent = '';
    errorElement.style.display = 'none';
  }
}

/**
 * 时间戳输入框变化处理（带防抖）
 */
const handleTimestampInput = debounce((value) => {
  // 防止循环更新
  if (isUpdatingFromDatetime) {
    return;
  }

  isUpdatingFromTimestamp = true;

  // 清空值时清除错误
  if (!value || value.trim() === '') {
    clearError('timestampInput', 'timestampError');
    const datetimeInput = document.getElementById('datetimeInput');
    if (datetimeInput) {
      datetimeInput.value = '';
    }
    isUpdatingFromTimestamp = false;
    return;
  }

  // 发送验证和转换请求到 Extension
  vscode.postMessage({
    type: 'convertTimestamp',
    timestamp: value.trim(),
    format: currentConfig.dateTimeFormat,
    timezone: currentConfig.timezone,
    timestampFormat: currentConfig.timestampFormat
  });
}, 300);

/**
 * 日期时间输入框变化处理（带防抖）
 */
const handleDatetimeInput = debounce((value) => {
  // 防止循环更新
  if (isUpdatingFromTimestamp) {
    return;
  }

  isUpdatingFromDatetime = true;

  // 清空值时清除错误
  if (!value || value.trim() === '') {
    clearError('datetimeInput', 'datetimeError');
    const timestampInput = document.getElementById('timestampInput');
    if (timestampInput) {
      timestampInput.value = '';
    }
    isUpdatingFromDatetime = false;
    return;
  }

  // 发送验证和转换请求到 Extension
  vscode.postMessage({
    type: 'convertDatetime',
    datetime: value.trim(),
    format: currentConfig.dateTimeFormat,
    timezone: currentConfig.timezone,
    timestampFormat: currentConfig.timestampFormat
  });
}, 300);

/**
 * 重新转换当前时间戳值
 * 用于格式或时区变化时
 */
function reconvertTimestamp() {
  const timestampInput = document.getElementById('timestampInput');
  const timestampValue = timestampInput?.value;
  if (timestampValue && timestampValue.trim() !== '') {
    handleTimestampInput(timestampValue);
  }
}

/**
 * 重新转换当前日期时间值
 * 用于时间戳格式变化时
 */
function reconvertDatetime() {
  const datetimeInput = document.getElementById('datetimeInput');
  const datetimeValue = datetimeInput?.value;
  if (datetimeValue && datetimeValue.trim() !== '') {
    handleDatetimeInput(datetimeValue);
  }
}

/**
 * 保存配置到 Extension
 */
function saveConfig() {
  vscode.postMessage({
    type: 'saveConfig',
    config: currentConfig
  });
}

/**
 * 初始化事件监听器
 */
function initializeEventListeners() {
  // 时间戳输入框
  const timestampInput = document.getElementById('timestampInput');
  if (timestampInput) {
    timestampInput.addEventListener('input', (e) => {
      handleTimestampInput(e.target.value);
    });
  }

  // 日期时间输入框
  const datetimeInput = document.getElementById('datetimeInput');
  if (datetimeInput) {
    datetimeInput.addEventListener('input', (e) => {
      handleDatetimeInput(e.target.value);
    });
  }

  // 日期时间格式选择器
  const dateFormatSelect = document.getElementById('dateFormatSelect');
  if (dateFormatSelect) {
    dateFormatSelect.addEventListener('change', (e) => {
      currentConfig.dateTimeFormat = e.target.value;
      // 保存配置
      saveConfig();
      // 格式变化时重新转换当前值
      reconvertTimestamp();
    });
  }

  // 时区选择器
  const timezoneSelect = document.getElementById('timezoneSelect');
  if (timezoneSelect) {
    timezoneSelect.addEventListener('change', (e) => {
      currentConfig.timezone = e.target.value;
      // 保存配置
      saveConfig();
      // 时区变化时重新转换当前值
      reconvertTimestamp();
    });
  }

  // 时间戳格式切换按钮
  const format10Btn = document.getElementById('format10Btn');
  const format13Btn = document.getElementById('format13Btn');

  if (format10Btn) {
    format10Btn.addEventListener('click', () => {
      currentConfig.timestampFormat = '10';
      format10Btn.classList.add('active');
      format13Btn?.classList.remove('active');
      // 保存配置
      saveConfig();
      // 格式变化时重新转换当前值
      reconvertDatetime();
    });
  }

  if (format13Btn) {
    format13Btn.addEventListener('click', () => {
      currentConfig.timestampFormat = '13';
      format13Btn.classList.add('active');
      format10Btn?.classList.remove('active');
      // 保存配置
      saveConfig();
      // 格式变化时重新转换当前值
      reconvertDatetime();
    });
  }
}

/**
 * 监听来自 Extension 的消息
 */
window.addEventListener('message', (event) => {
  const message = event.data;

  switch (message.type) {
    case 'configLoaded':
      // 加载配置
      currentConfig = message.config;
      // 更新 UI
      const dateFormatSelect = document.getElementById('dateFormatSelect');
      const timezoneSelect = document.getElementById('timezoneSelect');
      const format10Btn = document.getElementById('format10Btn');
      const format13Btn = document.getElementById('format13Btn');

      if (dateFormatSelect) {
        dateFormatSelect.value = currentConfig.dateTimeFormat;
      }
      if (timezoneSelect) {
        timezoneSelect.value = currentConfig.timezone;
      }
      if (currentConfig.timestampFormat === '10') {
        format10Btn?.classList.add('active');
        format13Btn?.classList.remove('active');
      } else {
        format13Btn?.classList.add('active');
        format10Btn?.classList.remove('active');
      }
      break;

    case 'timestampConverted':
      // 时间戳转换成功
      if (message.success) {
        clearError('timestampInput', 'timestampError');
        const datetimeInput = document.getElementById('datetimeInput');
        if (datetimeInput) {
          datetimeInput.value = message.datetime;
        }
      } else {
        // 转换失败，显示错误
        showError('timestampInput', 'timestampError', message.error || '转换失败');
        const datetimeInput = document.getElementById('datetimeInput');
        if (datetimeInput) {
          datetimeInput.value = '';
        }
      }
      // 重置标志
      isUpdatingFromTimestamp = false;
      break;

    case 'datetimeConverted':
      // 日期时间转换成功
      if (message.success) {
        clearError('datetimeInput', 'datetimeError');
        const timestampInput = document.getElementById('timestampInput');
        if (timestampInput) {
          timestampInput.value = message.timestamp;
        }
      } else {
        // 转换失败，显示错误
        showError('datetimeInput', 'datetimeError', message.error || '转换失败');
        const timestampInput = document.getElementById('timestampInput');
        if (timestampInput) {
          timestampInput.value = '';
        }
      }
      // 重置标志
      isUpdatingFromDatetime = false;
      break;

    case 'copySuccess':
      // 复制成功反馈（任务 3.6 实现）
      console.log('Copy success');
      break;

    case 'copyFailed':
      // 复制失败反馈（任务 3.6 实现）
      console.error('Copy failed:', message.error);
      break;
  }
});

/**
 * 页面加载完成后初始化
 */
window.addEventListener('DOMContentLoaded', () => {
  // 初始化事件监听器
  initializeEventListeners();

  // 请求加载配置
  vscode.postMessage({ type: 'getConfig' });
});
