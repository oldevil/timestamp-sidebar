/**
 * 验证器功能测试
 * 用于验证 Validator 类的各项功能
 */

import { Validator } from '../utils/validator';

console.log('=== 时间戳验证测试 ===\n');

// 测试 1: 有效的 10 位时间戳
console.log('测试 1: 有效的 10 位时间戳');
const result1 = Validator.validateTimestamp('1708012800', '10');
console.log(`输入: "1708012800", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result1)}\n`);

// 测试 2: 有效的 13 位时间戳
console.log('测试 2: 有效的 13 位时间戳');
const result2 = Validator.validateTimestamp('1708012800000', '13');
console.log(`输入: "1708012800000", 格式: "13"`);
console.log(`结果: ${JSON.stringify(result2)}\n`);

// 测试 3: 空时间戳
console.log('测试 3: 空时间戳');
const result3 = Validator.validateTimestamp('', '10');
console.log(`输入: "", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result3)}\n`);

// 测试 4: 非数字时间戳
console.log('测试 4: 非数字时间戳');
const result4 = Validator.validateTimestamp('abc123', '10');
console.log(`输入: "abc123", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result4)}\n`);

// 测试 5: 位数不正确的时间戳
console.log('测试 5: 位数不正确的时间戳');
const result5 = Validator.validateTimestamp('12345', '10');
console.log(`输入: "12345", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result5)}\n`);

// 测试 6: 超出范围的时间戳
console.log('测试 6: 超出范围的时间戳');
const result6 = Validator.validateTimestamp('9999999999', '10');
console.log(`输入: "9999999999", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result6)}\n`);

console.log('=== 日期时间验证测试 ===\n');

// 测试 7: 有效的日期时间
console.log('测试 7: 有效的日期时间');
const result7 = Validator.validateDateTime('2024-02-15 22:00:00', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "2024-02-15 22:00:00", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result7)}\n`);

// 测试 8: 空日期时间
console.log('测试 8: 空日期时间');
const result8 = Validator.validateDateTime('', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result8)}\n`);

// 测试 9: 格式不匹配的日期时间
console.log('测试 9: 格式不匹配的日期时间');
const result9 = Validator.validateDateTime('2024/02/15 22:00:00', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "2024/02/15 22:00:00", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result9)}\n`);

// 测试 10: 无效的日期 (2月30日)
console.log('测试 10: 无效的日期 (2月30日)');
const result10 = Validator.validateDateTime('2024-02-30 22:00:00', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "2024-02-30 22:00:00", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result10)}\n`);

// 测试 11: 无效的时间 (25:00:00)
console.log('测试 11: 无效的时间 (25:00:00)');
const result11 = Validator.validateDateTime('2024-02-15 25:00:00', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "2024-02-15 25:00:00", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result11)}\n`);

// 测试 12: 超出范围的年份
console.log('测试 12: 超出范围的年份');
const result12 = Validator.validateDateTime('2150-02-15 22:00:00', 'YYYY-MM-DD HH:mm:ss');
console.log(`输入: "2150-02-15 22:00:00", 格式: "YYYY-MM-DD HH:mm:ss"`);
console.log(`结果: ${JSON.stringify(result12)}\n`);

console.log('=== 边界值测试 ===\n');

// 测试 13: 最小有效时间戳 (10位)
console.log('测试 13: 最小有效时间戳 (10位)');
const result13 = Validator.validateTimestamp('0000000000', '10');
console.log(`输入: "0000000000", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result13)}\n`);

// 测试 14: 最大有效时间戳 (10位)
console.log('测试 14: 最大有效时间戳 (10位)');
const result14 = Validator.validateTimestamp('4102444800', '10');
console.log(`输入: "4102444800", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result14)}\n`);

// 测试 15: 刚好超出最大范围 (10位)
console.log('测试 15: 刚好超出最大范围 (10位)');
const result15 = Validator.validateTimestamp('4102444801', '10');
console.log(`输入: "4102444801", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result15)}\n`);

// 测试 16: 负数时间戳
console.log('测试 16: 负数时间戳');
const result16 = Validator.validateTimestamp('-1', '10');
console.log(`输入: "-1", 格式: "10"`);
console.log(`结果: ${JSON.stringify(result16)}\n`);

// 测试 17: 最小有效时间戳 (13位)
console.log('测试 17: 最小有效时间戳 (13位)');
const result17 = Validator.validateTimestamp('0000000000000', '13');
console.log(`输入: "0000000000000", 格式: "13"`);
console.log(`结果: ${JSON.stringify(result17)}\n`);

// 测试 18: 最大有效时间戳 (13位)
console.log('测试 18: 最大有效时间戳 (13位)');
const result18 = Validator.validateTimestamp('4102444800000', '13');
console.log(`输入: "4102444800000", 格式: "13"`);
console.log(`结果: ${JSON.stringify(result18)}\n`);

console.log('=== 测试完成 ===');
