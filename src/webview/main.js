/**
 * Webview 主逻辑
 * 实现双向同步转换、防抖优化、视觉反馈等功能
 */

// 获取 VSCode API
const vscode = acquireVsCodeApi();

// 预设格式列表（从 config/formats.ts 同步）
const PRESET_FORMATS = [
  { format: 'YYYY-MM-DD HH:mm:ss', description: '标准格式', example: '2024-02-15 14:30:45' },
  { format: 'YYYY/MM/DD HH:mm:ss', description: '斜杠分隔', example: '2024/02/15 14:30:45' },
  { format: 'YYYY-MM-DD', description: '仅日期', example: '2024-02-15' },
  { format: 'HH:mm:ss', description: '仅时间', example: '14:30:45' },
  { format: 'YYYY-MM-DDTHH:mm:ss.SSSZ', description: 'ISO 8601', example: '2024-02-15T14:30:45.123Z' },
  { format: 'MMM DD, YYYY HH:mm:ss', description: '英文月份', example: 'Feb 15, 2024 14:30:45' }
];

// 自定义格式选项值
const CUSTOM_FORMAT_VALUE = '__custom__';

// 全局状态
let currentConfig = {
  timestampFormat: '10',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
  timezone: 'Asia/Shanghai',
  customFormats: []
};

// 时区列表（从 Extension 加载）
let timezones = [];

// 防抖定时器
let timestampDebounceTimer = null;
let datetimeDebounceTimer = null;

// 转换标志，防止循环更新
let isUpdatingFromTimestamp = false;
let isUpdatingFromDatetime = false;

// 时间选择器状态
let pickerState = {
  isOpen: false,
  currentDate: new Date(),
  selectedDate: null,
  yearPickerOpen: false,
  yearPickerStartYear: 2020
};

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
 * 更新删除按钮的显示状态
 * 当选中自定义格式时显示删除按钮
 */
function updateDeleteButtonVisibility() {
  const dateFormatSelect = document.getElementById('dateFormatSelect');
  const deleteFormatBtn = document.getElementById('deleteFormatBtn');

  if (!dateFormatSelect || !deleteFormatBtn) {
    return;
  }

  const selectedOption = dateFormatSelect.options[dateFormatSelect.selectedIndex];

  // 如果选中的是自定义格式，显示删除按钮
  if (selectedOption && selectedOption.dataset.isCustom === 'true') {
    deleteFormatBtn.style.display = 'block';
  } else {
    deleteFormatBtn.style.display = 'none';
  }
}

/**
 * 初始化日期格式选择器
 * 加载预设格式和自定义格式
 */
function initializeDateFormatSelect() {
  const dateFormatSelect = document.getElementById('dateFormatSelect');
  if (!dateFormatSelect) {
    return;
  }

  // 清空现有选项
  dateFormatSelect.innerHTML = '';

  // 添加预设格式
  PRESET_FORMATS.forEach(formatInfo => {
    const option = document.createElement('option');
    option.value = formatInfo.format;
    option.textContent = `${formatInfo.format} (${formatInfo.description})`;
    dateFormatSelect.appendChild(option);
  });

  // 添加用户自定义格式
  if (currentConfig.customFormats && currentConfig.customFormats.length > 0) {
    // 添加分隔线
    const separator = document.createElement('option');
    separator.disabled = true;
    separator.textContent = '──────────────';
    dateFormatSelect.appendChild(separator);

    // 添加自定义格式
    currentConfig.customFormats.forEach(customFormat => {
      const option = document.createElement('option');
      option.value = customFormat;
      option.textContent = `${customFormat} (自定义)`;
      option.dataset.isCustom = 'true';
      dateFormatSelect.appendChild(option);
    });
  }

  // 添加"自定义格式"选项
  const customOption = document.createElement('option');
  customOption.value = CUSTOM_FORMAT_VALUE;
  customOption.textContent = '+ 添加自定义格式';
  dateFormatSelect.appendChild(customOption);

  // 设置当前选中的格式
  dateFormatSelect.value = currentConfig.dateTimeFormat;

  // 如果当前格式不在选项中，选择自定义格式选项
  if (!dateFormatSelect.value) {
    dateFormatSelect.value = CUSTOM_FORMAT_VALUE;
    showCustomFormatInput(currentConfig.dateTimeFormat);
  }

  // 更新删除按钮的显示状态
  updateDeleteButtonVisibility();
}

/**
 * 初始化时区选择器
 * 加载时区列表
 */
function initializeTimezoneSelect() {
  const timezoneSelect = document.getElementById('timezoneSelect');
  if (!timezoneSelect) {
    return;
  }

  // 清空现有选项
  timezoneSelect.innerHTML = '';

  // 添加时区选项
  timezones.forEach(tz => {
    const option = document.createElement('option');
    option.value = tz.name;
    option.textContent = tz.label;
    timezoneSelect.appendChild(option);
  });

  // 设置当前选中的时区
  timezoneSelect.value = currentConfig.timezone;

  // 如果当前时区不在列表中，默认选择第一个
  if (!timezoneSelect.value && timezones.length > 0) {
    timezoneSelect.value = timezones[0].name;
    currentConfig.timezone = timezones[0].name;
  }
}

/**
 * 显示自定义格式输入框
 * @param {string} initialValue 初始值
 */
function showCustomFormatInput(initialValue = '') {
  const customFormatSection = document.getElementById('customFormatSection');
  const customFormatInput = document.getElementById('customFormatInput');
  if (customFormatSection && customFormatInput) {
    customFormatSection.style.display = 'flex';
    customFormatInput.value = initialValue;
    customFormatInput.focus();
  }
}

/**
 * 隐藏自定义格式输入框
 */
function hideCustomFormatInput() {
  const customFormatSection = document.getElementById('customFormatSection');
  const customFormatInput = document.getElementById('customFormatInput');
  if (customFormatSection && customFormatInput) {
    customFormatSection.style.display = 'none';
    customFormatInput.value = '';
    // 清除错误提示
    clearError('customFormatInput', 'customFormatError');
  }
}

/**
 * 应用自定义格式
 * @param {string} customFormat 自定义格式字符串
 */
function applyCustomFormat(customFormat) {
  if (!customFormat || customFormat.trim() === '') {
    return;
  }

  const trimmedFormat = customFormat.trim();

  // 验证格式是否有效 - 发送验证请求到 Extension
  vscode.postMessage({
    type: 'validateFormat',
    format: trimmedFormat
  });

  // 注意：实际的应用逻辑会在收到验证结果后执行
  // 见 window.addEventListener('message') 中的 'formatValidated' 处理
}

/**
 * 实际应用自定义格式（在验证通过后调用）
 * @param {string} customFormat 自定义格式字符串
 */
function doApplyCustomFormat(customFormat) {
  // 更新配置
  currentConfig.dateTimeFormat = customFormat;

  // 添加到自定义格式列表（如果不存在）
  if (!currentConfig.customFormats.includes(customFormat)) {
    currentConfig.customFormats.push(customFormat);
  }

  // 保存配置
  saveConfig();

  // 重新初始化选择器
  initializeDateFormatSelect();

  // 隐藏自定义格式输入框
  hideCustomFormatInput();

  // 清除日期时间输入框的错误状态
  clearError('datetimeInput', 'datetimeError');

  // 重新转换当前值
  reconvertTimestamp();
}

/**
 * 删除自定义格式
 * @param {string} formatToDelete 要删除的格式字符串
 */
function deleteCustomFormat(formatToDelete) {
  if (!formatToDelete) {
    return;
  }

  // 从自定义格式列表中移除
  const index = currentConfig.customFormats.indexOf(formatToDelete);
  if (index > -1) {
    currentConfig.customFormats.splice(index, 1);
  }

  // 如果当前使用的格式被删除，切换到默认格式
  if (currentConfig.dateTimeFormat === formatToDelete) {
    currentConfig.dateTimeFormat = PRESET_FORMATS[0].format;
  }

  // 保存配置
  saveConfig();

  // 重新初始化选择器
  initializeDateFormatSelect();

  // 清除日期时间输入框的错误状态
  clearError('datetimeInput', 'datetimeError');

  // 重新转换当前值
  reconvertTimestamp();
}

/**
 * 取消自定义格式输入
 */
function cancelCustomFormat() {
  const dateFormatSelect = document.getElementById('dateFormatSelect');

  // 恢复到当前配置的格式
  if (dateFormatSelect) {
    dateFormatSelect.value = currentConfig.dateTimeFormat;
  }

  // 隐藏自定义格式输入框
  hideCustomFormatInput();
}


/**
 * 时间选择器相关函数
 */

/**
 * 打开时间选择器
 */
function openDatetimePicker() {
  const picker = document.getElementById('datetimePicker');
  const datetimeInput = document.getElementById('datetimeInput');

  if (!picker || !datetimeInput) {
    return;
  }

  // 尝试解析输入框中的日期时间
  const inputValue = datetimeInput.value.trim();
  if (inputValue) {
    try {
      // 简单解析常见格式
      const parsed = parseDateTime(inputValue);
      if (parsed) {
        pickerState.selectedDate = parsed;
        pickerState.currentDate = new Date(parsed);
      } else {
        pickerState.selectedDate = new Date();
        pickerState.currentDate = new Date();
      }
    } catch (e) {
      pickerState.selectedDate = new Date();
      pickerState.currentDate = new Date();
    }
  } else {
    pickerState.selectedDate = new Date();
    pickerState.currentDate = new Date();
  }

  pickerState.isOpen = true;
  picker.style.display = 'block';

  // 渲染日历
  renderCalendar();

  // 设置时间输入框的值
  updateTimeInputs();
}

/**
 * 关闭时间选择器
 */
function closeDatetimePicker() {
  const picker = document.getElementById('datetimePicker');
  if (picker) {
    picker.style.display = 'none';
    pickerState.isOpen = false;
  }
}

/**
 * 简单的日期时间解析函数
 */
function parseDateTime(str) {
  // 尝试标准格式解析
  const date = new Date(str);
  if (!isNaN(date.getTime())) {
    return date;
  }

  // 尝试常见格式: YYYY-MM-DD HH:mm:ss
  const match = str.match(/(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (match) {
    const [, year, month, day, hour = 0, minute = 0, second = 0] = match;
    return new Date(year, month - 1, day, hour, minute, second);
  }

  return null;
}

/**
 * 渲染日历
 */
function renderCalendar() {
  const monthYearEl = document.getElementById('pickerMonthYear');
  const daysEl = document.getElementById('pickerDays');

  if (!monthYearEl || !daysEl) {
    return;
  }

  const year = pickerState.currentDate.getFullYear();
  const month = pickerState.currentDate.getMonth();

  // 更新月份年份显示
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  monthYearEl.textContent = `${year}年 ${monthNames[month]}`;

  // 获取当月第一天和最后一天
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // 获取当月第一天是星期几（0-6，0是周日）
  const firstDayOfWeek = firstDay.getDay();

  // 获取当月天数
  const daysInMonth = lastDay.getDate();

  // 获取上个月的天数
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  // 清空日历
  daysEl.innerHTML = '';

  // 今天的日期
  const today = new Date();
  const isToday = (d) => {
    return d.getFullYear() === today.getFullYear() &&
           d.getMonth() === today.getMonth() &&
           d.getDate() === today.getDate();
  };

  // 是否选中
  const isSelected = (d) => {
    if (!pickerState.selectedDate) return false;
    return d.getFullYear() === pickerState.selectedDate.getFullYear() &&
           d.getMonth() === pickerState.selectedDate.getMonth() &&
           d.getDate() === pickerState.selectedDate.getDate();
  };

  // 填充上个月的日期
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const btn = createDayButton(day, 'other-month', new Date(year, month - 1, day));
    daysEl.appendChild(btn);
  }

  // 填充当月的日期
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const classes = [];
    if (isToday(date)) classes.push('today');
    if (isSelected(date)) classes.push('selected');
    const btn = createDayButton(day, classes.join(' '), date);
    daysEl.appendChild(btn);
  }

  // 填充下个月的日期
  const remainingCells = 42 - (firstDayOfWeek + daysInMonth);
  for (let day = 1; day <= remainingCells; day++) {
    const btn = createDayButton(day, 'other-month', new Date(year, month + 1, day));
    daysEl.appendChild(btn);
  }
}

/**
 * 创建日期按钮
 */
function createDayButton(day, className, date) {
  const btn = document.createElement('button');
  btn.className = `picker-day ${className}`;
  btn.textContent = day;
  btn.onclick = (e) => {
    e.stopPropagation();
    selectDate(date);
  };
  return btn;
}

/**
 * 选择日期
 */
function selectDate(date) {
  // 保留原有的时间部分
  if (pickerState.selectedDate) {
    const newDate = new Date(date);
    newDate.setHours(
      pickerState.selectedDate.getHours(),
      pickerState.selectedDate.getMinutes(),
      pickerState.selectedDate.getSeconds(),
      0
    );
    pickerState.selectedDate = newDate;
  } else {
    pickerState.selectedDate = new Date(date);
  }
  renderCalendar();
}

/**
 * 上一个月
 */
function prevMonth() {
  pickerState.currentDate.setMonth(pickerState.currentDate.getMonth() - 1);
  renderCalendar();
}

/**
 * 下一个月
 */
function nextMonth() {
  pickerState.currentDate.setMonth(pickerState.currentDate.getMonth() + 1);
  renderCalendar();
}

/**
 * 上一年
 */
function prevYear() {
  pickerState.currentDate.setFullYear(pickerState.currentDate.getFullYear() - 1);
  renderCalendar();
}

/**
 * 下一年
 */
function nextYear() {
  pickerState.currentDate.setFullYear(pickerState.currentDate.getFullYear() + 1);
  renderCalendar();
}

/**
 * 打开年份选择器
 */
function openYearPicker() {
  const yearPicker = document.getElementById('yearPicker');

  if (!yearPicker) {
    return;
  }

  // 设置年份选择器的起始年份（以当前年份为中心，前后各6年）
  const currentYear = pickerState.currentDate.getFullYear();
  pickerState.yearPickerStartYear = currentYear - 6;

  // 显示年份选择器（底层日历保持渲染以维持面板高度）
  yearPicker.style.display = 'block';

  pickerState.yearPickerOpen = true;

  // 渲染年份选择器
  renderYearPicker();
}

/**
 * 关闭年份选择器
 */
function closeYearPicker() {
  const yearPicker = document.getElementById('yearPicker');

  if (!yearPicker) {
    return;
  }

  // 隐藏年份选择器
  yearPicker.style.display = 'none';

  pickerState.yearPickerOpen = false;
}

/**
 * 渲染年份选择器
 */
function renderYearPicker() {
  const rangeEl = document.getElementById('yearPickerRange');
  const gridEl = document.getElementById('yearPickerGrid');

  if (!rangeEl || !gridEl) {
    return;
  }

  const startYear = pickerState.yearPickerStartYear;
  const endYear = startYear + 11;

  // 更新年份范围显示
  rangeEl.textContent = `${startYear} - ${endYear}`;

  // 清空网格
  gridEl.innerHTML = '';

  // 当前年份
  const currentYear = new Date().getFullYear();
  const selectedYear = pickerState.currentDate.getFullYear();

  // 生成12个年份按钮
  for (let year = startYear; year <= endYear; year++) {
    const btn = document.createElement('button');
    btn.className = 'year-item';
    btn.textContent = year;

    if (year === currentYear) {
      btn.classList.add('current');
    }
    if (year === selectedYear) {
      btn.classList.add('selected');
    }

    btn.onclick = (e) => {
      e.stopPropagation();
      selectYear(year);
    };

    gridEl.appendChild(btn);
  }
}

/**
 * 选择年份
 */
function selectYear(year) {
  pickerState.currentDate.setFullYear(year);
  closeYearPicker();
  renderCalendar();
}

/**
 * 年份选择器上一页
 */
function prevYearPage() {
  pickerState.yearPickerStartYear -= 12;
  renderYearPicker();
}

/**
 * 年份选择器下一页
 */
function nextYearPage() {
  pickerState.yearPickerStartYear += 12;
  renderYearPicker();
}

/**
 * 更新时间输入框
 */
function updateTimeInputs() {
  const hourInput = document.getElementById('pickerHour');
  const minuteInput = document.getElementById('pickerMinute');
  const secondInput = document.getElementById('pickerSecond');

  if (!hourInput || !minuteInput || !secondInput) {
    return;
  }

  const date = pickerState.selectedDate || new Date();
  hourInput.value = String(date.getHours()).padStart(2, '0');
  minuteInput.value = String(date.getMinutes()).padStart(2, '0');
  secondInput.value = String(date.getSeconds()).padStart(2, '0');
}

/**
 * 确认选择
 */
function confirmDatetimePicker() {
  const hourInput = document.getElementById('pickerHour');
  const minuteInput = document.getElementById('pickerMinute');
  const secondInput = document.getElementById('pickerSecond');
  const datetimeInput = document.getElementById('datetimeInput');

  if (!hourInput || !minuteInput || !secondInput || !datetimeInput) {
    return;
  }

  // 获取选中的日期和时间
  const date = pickerState.selectedDate || new Date();
  const hour = parseInt(hourInput.value) || 0;
  const minute = parseInt(minuteInput.value) || 0;
  const second = parseInt(secondInput.value) || 0;

  // 设置时间
  date.setHours(hour, minute, second, 0);

  // 格式化日期时间
  const formatted = formatDateTime(date, currentConfig.dateTimeFormat);

  // 设置到输入框
  datetimeInput.value = formatted;

  // 触发转换
  handleDatetimeInput(formatted);

  // 关闭选择器
  closeDatetimePicker();
}

/**
 * 格式化日期时间
 */
function formatDateTime(date, format) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  const millisecond = String(date.getMilliseconds()).padStart(3, '0');

  // 月份名称
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthName = monthNames[date.getMonth()];

  // 简单的格式化实现
  let result = format;
  result = result.replace('YYYY', year);
  result = result.replace('MMM', monthName);
  result = result.replace('MM', month);
  result = result.replace('DD', day);
  result = result.replace('HH', hour);
  result = result.replace('mm', minute);
  result = result.replace('ss', second);
  result = result.replace('SSS', millisecond);

  return result;
}


/**
 * 设置当前时间
 * 将时间戳和日期时间输入框设置为当前时间
 */
function setCurrentTime() {
  const timestampInput = document.getElementById('timestampInput');
  if (!timestampInput) {
    return;
  }

  // 获取当前时间戳
  const now = Date.now();
  const timestamp = currentConfig.timestampFormat === '10'
    ? Math.floor(now / 1000).toString()
    : now.toString();

  // 设置时间戳输入框
  timestampInput.value = timestamp;

  // 触发转换
  handleTimestampInput(timestamp);
}

/**
 * 复制文本到剪贴板
 * @param {string} text 要复制的文本
 * @param {HTMLElement} button 复制按钮元素
 */
function copyToClipboard(text, button) {
  if (!text || text.trim() === '') {
    return;
  }

  // 发送复制请求到 Extension
  vscode.postMessage({
    type: 'copyToClipboard',
    text: text.trim()
  });

  // 显示复制反馈
  showCopyFeedback(button);
}

/**
 * 显示复制成功反馈
 * @param {HTMLElement} button 复制按钮元素
 */
function showCopyFeedback(button) {
  if (!button) {
    return;
  }

  // 保存原始文本
  const originalText = button.textContent;

  // 更改按钮文本为成功提示
  button.textContent = '✓';
  button.classList.add('copied');

  // 1秒后恢复原始状态
  setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove('copied');
  }, 1000);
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

    // 获得焦点时打开时间选择器
    datetimeInput.addEventListener('focus', () => {
      if (!pickerState.isOpen) {
        openDatetimePicker();
      }
    });
  }

  // 日期时间格式选择器
  const dateFormatSelect = document.getElementById('dateFormatSelect');
  if (dateFormatSelect) {
    dateFormatSelect.addEventListener('change', (e) => {
      const selectedValue = e.target.value;

      if (selectedValue === CUSTOM_FORMAT_VALUE) {
        // 显示自定义格式输入框
        showCustomFormatInput();
      } else {
        // 使用选中的格式
        currentConfig.dateTimeFormat = selectedValue;
        saveConfig();
        hideCustomFormatInput();
        // 清除日期时间输入框的错误状态
        clearError('datetimeInput', 'datetimeError');
        reconvertTimestamp();
      }

      // 更新删除按钮的显示状态
      updateDeleteButtonVisibility();
    });
  }

  // 删除格式按钮
  const deleteFormatBtn = document.getElementById('deleteFormatBtn');
  if (deleteFormatBtn) {
    deleteFormatBtn.addEventListener('click', () => {
      const dateFormatSelect = document.getElementById('dateFormatSelect');
      if (dateFormatSelect) {
        const selectedValue = dateFormatSelect.value;
        deleteCustomFormat(selectedValue);
      }
    });
  }

  // 自定义格式输入框
  const customFormatInput = document.getElementById('customFormatInput');
  if (customFormatInput) {
    // 按下 Enter 键保存自定义格式
    customFormatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyCustomFormat(e.target.value);
      }
    });

    // 按下 Escape 键取消
    customFormatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelCustomFormat();
      }
    });
  }

  // 保存自定义格式按钮
  const saveCustomFormatBtn = document.getElementById('saveCustomFormatBtn');
  if (saveCustomFormatBtn) {
    saveCustomFormatBtn.addEventListener('click', () => {
      const customFormatInput = document.getElementById('customFormatInput');
      if (customFormatInput) {
        applyCustomFormat(customFormatInput.value);
      }
    });
  }

  // 取消自定义格式按钮
  const cancelCustomFormatBtn = document.getElementById('cancelCustomFormatBtn');
  if (cancelCustomFormatBtn) {
    cancelCustomFormatBtn.addEventListener('click', () => {
      cancelCustomFormat();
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

  // 当前时间按钮
  const currentTimeBtn = document.getElementById('currentTimeBtn');
  if (currentTimeBtn) {
    currentTimeBtn.addEventListener('click', () => {
      setCurrentTime();
    });
  }

  // 复制时间戳按钮
  const copyTimestampBtn = document.getElementById('copyTimestampBtn');
  if (copyTimestampBtn) {
    copyTimestampBtn.addEventListener('click', () => {
      const timestampInput = document.getElementById('timestampInput');
      if (timestampInput) {
        copyToClipboard(timestampInput.value, copyTimestampBtn);
      }
    });
  }

  // 复制日期时间按钮
  const copyDatetimeBtn = document.getElementById('copyDatetimeBtn');
  if (copyDatetimeBtn) {
    copyDatetimeBtn.addEventListener('click', () => {
      const datetimeInput = document.getElementById('datetimeInput');
      if (datetimeInput) {
        copyToClipboard(datetimeInput.value, copyDatetimeBtn);
      }
    });
  }

  // 时间选择器相关事件监听
  const datetimePicker = document.getElementById('datetimePicker');
  if (datetimePicker) {
    // 阻止选择器内部点击事件冒泡
    datetimePicker.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  // 月份年份点击事件 - 打开年份选择器
  const pickerMonthYear = document.getElementById('pickerMonthYear');
  if (pickerMonthYear) {
    pickerMonthYear.addEventListener('click', (e) => {
      e.stopPropagation();
      openYearPicker();
    });
  }

  const pickerPrevYear = document.getElementById('pickerPrevYear');
  if (pickerPrevYear) {
    pickerPrevYear.addEventListener('click', (e) => {
      e.stopPropagation();
      prevYear();
    });
  }

  const pickerNextYear = document.getElementById('pickerNextYear');
  if (pickerNextYear) {
    pickerNextYear.addEventListener('click', (e) => {
      e.stopPropagation();
      nextYear();
    });
  }

  const pickerPrevMonth = document.getElementById('pickerPrevMonth');
  if (pickerPrevMonth) {
    pickerPrevMonth.addEventListener('click', (e) => {
      e.stopPropagation();
      prevMonth();
    });
  }

  const pickerNextMonth = document.getElementById('pickerNextMonth');
  if (pickerNextMonth) {
    pickerNextMonth.addEventListener('click', (e) => {
      e.stopPropagation();
      nextMonth();
    });
  }

  const pickerConfirm = document.getElementById('pickerConfirm');
  if (pickerConfirm) {
    pickerConfirm.addEventListener('click', (e) => {
      e.stopPropagation();
      confirmDatetimePicker();
    });
  }

  const pickerCancel = document.getElementById('pickerCancel');
  if (pickerCancel) {
    pickerCancel.addEventListener('click', (e) => {
      e.stopPropagation();
      closeDatetimePicker();
    });
  }

  // 年份选择器导航按钮
  const yearPickerPrev = document.getElementById('yearPickerPrev');
  if (yearPickerPrev) {
    yearPickerPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      prevYearPage();
    });
  }

  const yearPickerNext = document.getElementById('yearPickerNext');
  if (yearPickerNext) {
    yearPickerNext.addEventListener('click', (e) => {
      e.stopPropagation();
      nextYearPage();
    });
  }

  // 时间输入框变化时更新选中的日期
  const pickerHour = document.getElementById('pickerHour');
  const pickerMinute = document.getElementById('pickerMinute');
  const pickerSecond = document.getElementById('pickerSecond');

  [pickerHour, pickerMinute, pickerSecond].forEach(input => {
    if (input) {
      input.addEventListener('input', (e) => {
        // 限制输入范围
        const max = parseInt(e.target.max);
        const min = parseInt(e.target.min);
        let value = parseInt(e.target.value);

        if (value > max) {
          e.target.value = max;
        } else if (value < min) {
          e.target.value = min;
        }
      });
    }
  });

  // 点击选择器外部时关闭
  document.addEventListener('click', (e) => {
    const picker = document.getElementById('datetimePicker');
    const datetimeInput = document.getElementById('datetimeInput');

    if (picker && pickerState.isOpen) {
      // 如果点击的不是输入框也不是选择器内部，则关闭选择器
      if (e.target !== datetimeInput && !picker.contains(e.target)) {
        closeDatetimePicker();
      }
    }
  });

  // 按 ESC 键关闭选择器
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pickerState.isOpen) {
      closeDatetimePicker();
    }
  });
}

/**
 * 监听来自 Extension 的消息
 */
window.addEventListener('message', (event) => {
  const message = event.data;

  switch (message.type) {
    case 'configLoaded': {
      // 加载配置
      currentConfig = message.config;

      // 初始化日期格式选择器
      initializeDateFormatSelect();

      // 更新其他 UI
      const timezoneSelectEl = document.getElementById('timezoneSelect');
      const format10Btn = document.getElementById('format10Btn');
      const format13Btn = document.getElementById('format13Btn');

      if (timezoneSelectEl) {
        timezoneSelectEl.value = currentConfig.timezone;
      }
      if (currentConfig.timestampFormat === '10') {
        format10Btn?.classList.add('active');
        format13Btn?.classList.remove('active');
      } else {
        format13Btn?.classList.add('active');
        format10Btn?.classList.remove('active');
      }

      // 配置加载完成后，设置当前时间
      setCurrentTime();
      break;
    }

    case 'timezonesLoaded': {
      // 加载时区列表
      timezones = message.timezones;
      // 初始化时区选择器
      initializeTimezoneSelect();
      // 确保配置中的时区被正确选中（处理加载顺序问题）
      const timezoneSelect = document.getElementById('timezoneSelect');
      if (timezoneSelect && currentConfig.timezone) {
        timezoneSelect.value = currentConfig.timezone;
      }
      break;
    }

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

    case 'formatValidated':
      // 格式验证结果
      if (message.success) {
        // 格式有效，清除错误并应用自定义格式
        clearError('customFormatInput', 'customFormatError');
        doApplyCustomFormat(message.format);
      } else {
        // 格式无效，显示错误提示
        showError('customFormatInput', 'customFormatError', message.error || '请输入有效的日期时间格式');
      }
      break;

    case 'copySuccess':
      // 复制成功反馈（任务 3.6 实现）
      break;

    case 'copyFailed':
      // 复制失败反馈（任务 3.6 实现）
      break;
  }
});

/**
 * 页面加载完成后初始化
 */
function initialize() {
  // 确保时间选择器初始状态为隐藏
  const picker = document.getElementById('datetimePicker');
  if (picker) {
    picker.style.display = 'none';
  }
  const yearPicker = document.getElementById('yearPicker');
  if (yearPicker) {
    yearPicker.style.display = 'none';
  }

  // 初始化事件监听器
  initializeEventListeners();

  // 请求加载配置
  vscode.postMessage({ type: 'getConfig' });

  // 请求加载时区列表
  vscode.postMessage({ type: 'getTimezones' });

  // 注意：setCurrentTime() 现在在配置加载完成后调用（见 configLoaded 消息处理）
}

// 检查 DOM 是否已经加载完成
if (document.readyState === 'loading') {
  // DOM 还在加载中，等待 DOMContentLoaded 事件
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  // DOM 已经加载完成，直接初始化
  initialize();
}
