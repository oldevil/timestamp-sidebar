/**
 * 格式化功能测试
 * 测试日期时间格式化、解析和验证功能
 */

import { Formatter } from '../utils/formatter';
import { PRESET_FORMATS, PRESET_FORMAT_LIST } from '../constants/formatConstants';
import dayjs from '../utils/dayjsConfig';

console.log('=== 格式化功能测试 ===\n');

// ========================================
// 测试 1: 格式验证
// ========================================
console.log('测试 1: 格式验证');
console.log('---');

const testFormats = [
  { format: 'YYYY-MM-DD HH:mm:ss', shouldBeValid: true },
  { format: 'YYYY/MM/DD', shouldBeValid: true },
  { format: 'HH:mm:ss', shouldBeValid: true },
  { format: 'YYYY-MM-DDTHH:mm:ss.SSSZ', shouldBeValid: true },
  { format: '', shouldBeValid: false },
  { format: '   ', shouldBeValid: false },
  { format: 'no valid tokens here', shouldBeValid: false },
];

testFormats.forEach(({ format, shouldBeValid }) => {
  const result = Formatter.validateFormat(format);
  const status = result.isValid === shouldBeValid ? '✓' : '✗';
  console.log(`${status} 格式 "${format}": ${result.isValid ? '有效' : '无效'}`);
  if (!result.isValid && result.message) {
    console.log(`  错误信息: ${result.message}`);
  }
});

console.log('');

// ========================================
// 测试 2: 预设格式
// ========================================
console.log('测试 2: 预设格式');
console.log('---');

const testTimestamp = '1708070445'; // 2024-02-16 12:30:45 (UTC+8)
const testDate = dayjs.unix(parseInt(testTimestamp)).tz('Asia/Shanghai');

console.log(`测试时间戳: ${testTimestamp}`);
console.log(`测试日期时间: ${testDate.format('YYYY-MM-DD HH:mm:ss')}\n`);

PRESET_FORMAT_LIST.forEach(({ label, value, example }) => {
  try {
    const formatted = Formatter.format(testDate, value);
    console.log(`✓ ${label} (${value})`);
    console.log(`  示例: ${example}`);
    console.log(`  结果: ${formatted}`);
  } catch (error) {
    console.log(`✗ ${label} (${value})`);
    console.log(`  错误: ${error instanceof Error ? error.message : String(error)}`);
  }
});

console.log('');

// ========================================
// 测试 3: 自定义格式
// ========================================
console.log('测试 3: 自定义格式');
console.log('---');

const customFormats = [
  'YYYY年MM月DD日 HH时mm分ss秒',
  'DD/MM/YYYY',
  'MMM DD, YYYY',
  'MMMM Do YYYY, h:mm:ss a',
  'ddd, MMM DD YYYY',
];

customFormats.forEach((format) => {
  try {
    const formatted = Formatter.format(testDate, format);
    console.log(`✓ 格式: ${format}`);
    console.log(`  结果: ${formatted}`);
  } catch (error) {
    console.log(`✗ 格式: ${format}`);
    console.log(`  错误: ${error instanceof Error ? error.message : String(error)}`);
  }
});

console.log('');

// ========================================
// 测试 4: 日期时间解析
// ========================================
console.log('测试 4: 日期时间解析');
console.log('---');

const parseTests = [
  { dateTime: '2024-02-16 12:30:45', format: PRESET_FORMATS.STANDARD },
  { dateTime: '2024/02/16 12:30:45', format: PRESET_FORMATS.SLASH },
  { dateTime: '2024-02-16', format: PRESET_FORMATS.DATE_ONLY },
  { dateTime: '12:30:45', format: PRESET_FORMATS.TIME_ONLY },
  { dateTime: 'Feb 16, 2024 12:30:45', format: PRESET_FORMATS.ENGLISH_MONTH },
];

parseTests.forEach(({ dateTime, format }) => {
  try {
    const parsed = Formatter.parse(dateTime, format);
    console.log(`✓ 解析 "${dateTime}" (格式: ${format})`);
    console.log(`  结果: ${parsed.format('YYYY-MM-DD HH:mm:ss')}`);
    console.log(`  时间戳: ${parsed.unix()}`);
  } catch (error) {
    console.log(`✗ 解析 "${dateTime}" (格式: ${format})`);
    console.log(`  错误: ${error instanceof Error ? error.message : String(error)}`);
  }
});

console.log('');

// ========================================
// 测试 5: 格式匹配验证
// ========================================
console.log('测试 5: 格式匹配验证');
console.log('---');

const matchTests = [
  { dateTime: '2024-02-16 12:30:45', format: PRESET_FORMATS.STANDARD, shouldMatch: true },
  { dateTime: '2024/02/16 12:30:45', format: PRESET_FORMATS.STANDARD, shouldMatch: false },
  { dateTime: '2024-02-16', format: PRESET_FORMATS.DATE_ONLY, shouldMatch: true },
  { dateTime: '2024-02-16 12:30:45', format: PRESET_FORMATS.DATE_ONLY, shouldMatch: false },
  { dateTime: 'invalid date', format: PRESET_FORMATS.STANDARD, shouldMatch: false },
];

matchTests.forEach(({ dateTime, format, shouldMatch }) => {
  const result = Formatter.validateDateTimeWithFormat(dateTime, format);
  const status = result.isValid === shouldMatch ? '✓' : '✗';
  console.log(`${status} "${dateTime}" ${result.isValid ? '符合' : '不符合'} 格式 "${format}"`);
  if (!result.isValid && result.message) {
    console.log(`  错误信息: ${result.message}`);
  }
});

console.log('');

// ========================================
// 测试 6: 预设格式检查
// ========================================
console.log('测试 6: 预设格式检查');
console.log('---');

const formatCheckTests = [
  PRESET_FORMATS.STANDARD,
  PRESET_FORMATS.ISO_8601,
  'YYYY年MM月DD日',
  'custom format',
];

formatCheckTests.forEach((format) => {
  const isPreset = Formatter.isPresetFormat(format);
  console.log(`${isPreset ? '✓' : '○'} "${format}" ${isPreset ? '是' : '不是'}预设格式`);
});

console.log('');

// ========================================
// 测试 7: 格式示例生成
// ========================================
console.log('测试 7: 格式示例生成');
console.log('---');

const exampleFormats = [
  'YYYY-MM-DD HH:mm:ss',
  'YYYY/MM/DD',
  'MMM DD, YYYY',
  'HH:mm:ss.SSS',
  'invalid',
];

exampleFormats.forEach((format) => {
  const example = Formatter.getFormatExample(format);
  console.log(`格式: ${format}`);
  console.log(`示例: ${example}`);
});

console.log('');

// ========================================
// 测试 8: ISO 8601 格式
// ========================================
console.log('测试 8: ISO 8601 格式');
console.log('---');

const isoTests = [
  { tz: 'UTC', label: 'UTC' },
  { tz: 'Asia/Shanghai', label: 'Asia/Shanghai (UTC+8)' },
  { tz: 'America/New_York', label: 'America/New_York (EST/EDT)' },
];

isoTests.forEach(({ tz, label }) => {
  const date = dayjs().tz(tz);
  const formatted = Formatter.format(date, PRESET_FORMATS.ISO_8601);
  console.log(`✓ ${label}: ${formatted}`);
});

console.log('');

// ========================================
// 测试 9: 错误处理
// ========================================
console.log('测试 9: 错误处理');
console.log('---');

const errorTests = [
  {
    name: '空格式字符串',
    fn: () => Formatter.validateFormat(''),
  },
  {
    name: '空日期时间字符串',
    fn: () => Formatter.validateDateTimeWithFormat('', PRESET_FORMATS.STANDARD),
  },
  {
    name: '无效日期解析',
    fn: () => Formatter.parse('invalid date', PRESET_FORMATS.STANDARD),
  },
  {
    name: '格式不匹配',
    fn: () => Formatter.parse('2024/02/16', PRESET_FORMATS.STANDARD, true),
  },
];

errorTests.forEach(({ name, fn }) => {
  try {
    const result = fn();
    if ('isValid' in result && !result.isValid) {
      console.log(`✓ ${name}: 正确返回错误`);
      console.log(`  错误信息: ${result.message}`);
    } else {
      console.log(`✗ ${name}: 应该返回错误但没有`);
    }
  } catch (error) {
    console.log(`✓ ${name}: 正确抛出异常`);
    console.log(`  错误信息: ${error instanceof Error ? error.message : String(error)}`);
  }
});

console.log('');
console.log('=== 格式化功能测试完成 ===');
