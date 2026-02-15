/**
 * 时区工具函数测试
 */

import { getLocalTimezone, getTimezoneOffset, isValidTimezone } from '../utils/timezoneUtils';

console.log('=== 时区工具函数测试 ===\n');

// 测试1: 获取系统本地时区
console.log('--- 测试1: 获取系统本地时区 ---');
try {
  const localTz = getLocalTimezone();
  console.log('✓ 系统本地时区:', localTz);
} catch (error) {
  console.error('✗ 获取本地时区失败:', error);
}
console.log('');

// 测试2: 获取时区偏移量
console.log('--- 测试2: 获取时区偏移量 ---');
const testTimezones = [
  'UTC',
  'Asia/Shanghai',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Tokyo'
];

testTimezones.forEach(tz => {
  try {
    const offset = getTimezoneOffset(tz);
    console.log(`✓ ${tz}: ${offset}`);
  } catch (error) {
    console.error(`✗ ${tz} 偏移量获取失败:`, error);
  }
});
console.log('');

// 测试3: 验证时区有效性
console.log('--- 测试3: 验证时区有效性 ---');
const validTimezones = ['UTC', 'Asia/Shanghai', 'America/New_York'];
const invalidTimezones = ['Invalid/Timezone', 'Asia/InvalidCity', ''];

console.log('有效时区:');
validTimezones.forEach(tz => {
  const isValid = isValidTimezone(tz);
  console.log(`  ${tz}: ${isValid ? '✓ 有效' : '✗ 无效'}`);
});

console.log('无效时区:');
invalidTimezones.forEach(tz => {
  const isValid = isValidTimezone(tz);
  console.log(`  "${tz}": ${isValid ? '✗ 应该无效但返回有效' : '✓ 正确识别为无效'}`);
});
console.log('');

console.log('=== 时区工具函数测试完成 ===');
