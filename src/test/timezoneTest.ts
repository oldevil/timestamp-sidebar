/**
 * 时区功能测试
 * 验证 TimeConverter 的时区支持功能
 */

import { TimeConverter } from '../converter/timeConverter';

console.log('=== 时区功能测试 ===\n');

// 测试用的固定时间戳
const testTimestamp10 = '1609459200'; // 2021-01-01 00:00:00 UTC
const testTimestamp13 = '1609459200000'; // 2021-01-01 00:00:00 UTC
const testFormat = 'YYYY-MM-DD HH:mm:ss';

console.log('测试时间戳:', testTimestamp10, '(10位)');
console.log('测试时间戳:', testTimestamp13, '(13位)');
console.log('测试格式:', testFormat);
console.log('');

// 测试1: UTC时区转换
console.log('--- 测试1: UTC时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'UTC'
  );
  console.log('✓ UTC时区:', result);
  console.log('  预期: 2021-01-01 00:00:00');
} catch (error) {
  console.error('✗ UTC时区转换失败:', error);
}
console.log('');

// 测试2: Asia/Shanghai时区转换
console.log('--- 测试2: Asia/Shanghai时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'Asia/Shanghai'
  );
  console.log('✓ Asia/Shanghai时区:', result);
  console.log('  预期: 2021-01-01 08:00:00 (UTC+8)');
} catch (error) {
  console.error('✗ Asia/Shanghai时区转换失败:', error);
}
console.log('');

// 测试3: America/New_York时区转换
console.log('--- 测试3: America/New_York时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'America/New_York'
  );
  console.log('✓ America/New_York时区:', result);
  console.log('  预期: 2020-12-31 19:00:00 (UTC-5)');
} catch (error) {
  console.error('✗ America/New_York时区转换失败:', error);
}
console.log('');

// 测试4: Europe/London时区转换
console.log('--- 测试4: Europe/London时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'Europe/London'
  );
  console.log('✓ Europe/London时区:', result);
  console.log('  预期: 2021-01-01 00:00:00 (UTC+0)');
} catch (error) {
  console.error('✗ Europe/London时区转换失败:', error);
}
console.log('');

// 测试5: Asia/Tokyo时区转换
console.log('--- 测试5: Asia/Tokyo时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'Asia/Tokyo'
  );
  console.log('✓ Asia/Tokyo时区:', result);
  console.log('  预期: 2021-01-01 09:00:00 (UTC+9)');
} catch (error) {
  console.error('✗ Asia/Tokyo时区转换失败:', error);
}
console.log('');

// 测试6: 13位时间戳的时区转换
console.log('--- 测试6: 13位时间戳的时区转换 ---');
try {
  const result = TimeConverter.timestampToDateTime(
    testTimestamp13,
    testFormat,
    'Asia/Shanghai'
  );
  console.log('✓ 13位时间戳 Asia/Shanghai:', result);
  console.log('  预期: 2021-01-01 08:00:00');
} catch (error) {
  console.error('✗ 13位时间戳时区转换失败:', error);
}
console.log('');

// 测试7: 日期时间转时间戳(带时区)
console.log('--- 测试7: 日期时间转时间戳(带时区) ---');
try {
  const dateTimeUTC = '2021-01-01 00:00:00';
  const timestampUTC = TimeConverter.dateTimeToTimestamp(
    dateTimeUTC,
    testFormat,
    'UTC',
    '10'
  );
  console.log('✓ UTC时区日期时间转时间戳:', timestampUTC);
  console.log('  预期: 1609459200');

  const dateTimeShanghai = '2021-01-01 08:00:00';
  const timestampShanghai = TimeConverter.dateTimeToTimestamp(
    dateTimeShanghai,
    testFormat,
    'Asia/Shanghai',
    '10'
  );
  console.log('✓ Asia/Shanghai时区日期时间转时间戳:', timestampShanghai);
  console.log('  预期: 1609459200 (与UTC相同,因为是同一时刻)');
} catch (error) {
  console.error('✗ 日期时间转时间戳失败:', error);
}
console.log('');

// 测试8: 验证时间戳不变性
console.log('--- 测试8: 验证时间戳不变性 ---');
try {
  const timestamp = testTimestamp10;
  const dateTimeUTC = TimeConverter.timestampToDateTime(timestamp, testFormat, 'UTC');
  const dateTimeShanghai = TimeConverter.timestampToDateTime(timestamp, testFormat, 'Asia/Shanghai');

  console.log('✓ 同一时间戳在不同时区的显示:');
  console.log('  时间戳:', timestamp);
  console.log('  UTC:', dateTimeUTC);
  console.log('  Asia/Shanghai:', dateTimeShanghai);
  console.log('  说明: 时间戳相同,但日期时间显示不同');
} catch (error) {
  console.error('✗ 时间戳不变性验证失败:', error);
}
console.log('');

// 测试9: 夏令时处理 (America/New_York)
console.log('--- 测试9: 夏令时处理 ---');
try {
  // 夏令时期间: 2021-07-01 (EDT, UTC-4)
  const summerTimestamp = '1625097600'; // 2021-07-01 00:00:00 UTC
  const summerResult = TimeConverter.timestampToDateTime(
    summerTimestamp,
    testFormat,
    'America/New_York'
  );
  console.log('✓ 夏令时期间 (2021-07-01):', summerResult);
  console.log('  预期: 2021-06-30 20:00:00 (EDT, UTC-4)');

  // 非夏令时期间: 2021-01-01 (EST, UTC-5)
  const winterResult = TimeConverter.timestampToDateTime(
    testTimestamp10,
    testFormat,
    'America/New_York'
  );
  console.log('✓ 非夏令时期间 (2021-01-01):', winterResult);
  console.log('  预期: 2020-12-31 19:00:00 (EST, UTC-5)');
} catch (error) {
  console.error('✗ 夏令时处理失败:', error);
}
console.log('');

// 测试10: 获取当前时间(带时区)
console.log('--- 测试10: 获取当前时间(带时区) ---');
try {
  const currentUTC = TimeConverter.getCurrentDateTime(testFormat, 'UTC');
  const currentShanghai = TimeConverter.getCurrentDateTime(testFormat, 'Asia/Shanghai');

  console.log('✓ 当前UTC时间:', currentUTC);
  console.log('✓ 当前Asia/Shanghai时间:', currentShanghai);
  console.log('  说明: 两个时间应该相差8小时');
} catch (error) {
  console.error('✗ 获取当前时间失败:', error);
}
console.log('');

console.log('=== 时区功能测试完成 ===');

// 测试11: 获取系统本地时区
console.log('\n--- 测试11: 获取系统本地时区 ---');
try {
  const localTz = TimeConverter.getLocalTimezone();
  console.log('✓ 系统本地时区:', localTz);
  console.log('  说明: 这是从系统自动检测的时区');
} catch (error) {
  console.error('✗ 获取系统本地时区失败:', error);
}

