#!/usr/bin/env node
/**
 * OCR 识别工具
 * 用法: node ocr.js <图片路径> [语言]
 * 示例: node ocr.js test.jpg chi_sim
 */

const { execSync } = require('child_process');
const path = require('path');

const imagePath = process.argv[2] || 'test.jpg';
const lang = process.argv[3] || 'chi_sim';

if (!imagePath) {
  console.error('用法: node ocr.js <图片路径> [语言]');
  console.error('语言: chi_sim (默认), eng');
  process.exit(1);
}

try {
  const fullPath = path.resolve(imagePath);
  console.log(`识别图片: ${fullPath}`);
  console.log(`使用语言: ${lang}`);
  console.log('---');
  
  const result = execSync(`tesseract "${fullPath}" stdout -l ${lang} 2>&1`, {
    encoding: 'utf-8',
    timeout: 60000
  });
  
  console.log(result);
} catch (err) {
  console.error('识别失败:', err.message);
  process.exit(1);
}
