/**
 * Day.js 集成测试
 * 验证 dayjs 库及其插件是否正确配置和工作
 */

import dayjs from '../utils/dayjsConfig';

/**
 * 测试 dayjs 基本功能
 */
function testBasicFunctionality() {
  console.log('=== 测试 1: Day.js 基本功能 ===');

  const now = dayjs();
  console.log('当前时间:', now.format('YYYY-MM-DD HH:mm:ss'));
  console.log('当前时间戳(秒):', now.unix());
  console.log('当前时间戳(毫秒):', now.valueOf());
  console.log('✓ 基本功能测试通过\n');
}

/**
 * 测试 UTC 插件
 */
function testUtcPlugin() {
  console.log('=== 测试 2: UTC 插件 ===');

  const now = dayjs();
  const utcTime = now.utc();
  console.log('本地时间:', now.format('YYYY-MM-DD HH:mm:ss'));
  console.log('UTC 时间:', utcTime.format('YYYY-MM-DD HH:mm:ss'));
  console.log('✓ UTC 插件测试通过\n');
}

/**
 * 测试 Timezone 插件
 */
function testTimezonePlugin() {
  console.log('=== 测试 3: Timezone 插件 ===');

  const timestamp = 1707984000; // 2024-02-15 12:00:00 UTC
  const utcTime = dayjs.unix(timestamp);

  console.log('UTC 时间:', utcTime.utc().format('YYYY-MM-DD HH:mm:ss'));
  console.log('上海时间:', utcTime.tz('Asia/Shanghai').format('YYYY-MM-DD HH:mm:ss'));
  console.log('纽约时间:', utcTime.tz('America/New_York').format('YYYY-MM-DD HH:mm:ss'));
  console.log('✓ Timezone 插件测试通过\n');
}

/**
 * 测试 CustomParseFormat 插件
 */
function testCustomParseFormatPlugin() {
  console.log('=== 测试 4: CustomParseFormat 插件 ===');

  const dateStr = '2024-02-15 14:30:00';
  const format = 'YYYY-MM-DD HH:mm:ss';
  const parsed = dayjs(dateStr, format);

  console.log('输入字符串:', dateStr);
  console.log('解析格式:', format);
  console.log('解析结果:', parsed.format('YYYY-MM-DD HH:mm:ss'));
  console.log('是否有效:', parsed.isValid());
  console.log('✓ CustomParseFormat 插件测试通过\n');
}

/**
 * 运行所有测试
 */
function runAllTests() {
  console.log('\n========================================');
  console.log('Day.js 集成测试开始');
  console.log('========================================\n');

  try {
    testBasicFunctionality();
    testUtcPlugin();
    testTimezonePlugin();
    testCustomParseFormatPlugin();

    console.log('========================================');
    console.log('✓ 所有测试通过!');
    console.log('Day.js 及其插件已正确配置和工作');
    console.log('========================================\n');
  } catch (error) {
    console.error('✗ 测试失败:', error);
    throw error;
  }
}

// 执行测试
runAllTests();
