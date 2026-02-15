/**
 * Day.js 配置模块
 * 统一配置和加载 dayjs 插件,避免重复加载
 */

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';

// 加载所需插件 (只会加载一次)
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

// 导出配置好的 dayjs 实例
export default dayjs;
