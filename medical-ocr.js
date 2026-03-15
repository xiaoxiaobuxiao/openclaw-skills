/**
 * 医学 OCR 工具
 * 用于识别检验单、检查报告等医学图片
 * 优先使用 Tesseract.js
 */

const Tesseract = require('tesseract.js');

/**
 * 识别医学图片中的文字
 * @param {string} imagePath - 图片路径或 URL
 * @param {string} lang - 语言: 'chi_sim'(中文), 'eng'(英文), 'chi_sim+eng'(混合)
 * @returns {Promise<string>} 识别结果
 */
async function recognizeMedicalImage(imagePath, lang = 'chi_sim+eng') {
  console.log(`🔍 正在识别医学图片: ${imagePath}`);
  console.log(`   使用语言: ${lang}`);
  
  const result = await Tesseract.recognize(imagePath, lang, {
    logger: m => {
      if (m.status === 'recognizing text') {
        console.log(`   识别进度: ${Math.round(m.progress * 100)}%`);
      }
    }
  });
  
  return result.data.text;
}

/**
 * 解析检验单关键信息
 * @param {string} ocrText - OCR 识别后的文本
 * @returns {Object} 结构化的检验结果
 */
function parseLabResults(ocrText) {
  const lines = ocrText.split('\n').filter(line => line.trim());
  const results = [];
  
  // 常见检验项目模式匹配
  const patterns = [
    /([\u4e00-\u9fa5a-zA-Z]+)[\s:：]*/,
    /([A-Z][a-zA-Z]{2,})[\s:]*/
  ];
  
  // 数值模式
  const valuePattern = /(\d+\.?\d*)\s*(↑|↓|H|L)?/;
  
  for (const line of lines) {
    const valueMatch = line.match(valuePattern);
    if (valueMatch) {
      const value = valueMatch[1];
      const flag = valueMatch[2]; // ↑↓H=L=异常标记
      const name = line.replace(valueMatch[0], '').trim();
      
      if (name && name.length > 1) {
        results.push({
          项目: name,
          数值: value,
          异常: flag ? true : false,
          标记: flag || ''
        });
      }
    }
  }
  
  return {
    原始文本: ocrText,
    解析结果: results,
    异常项目: results.filter(r => r.异常)
  };
}

// CLI 测试
if (require.main === module) {
  const imagePath = process.argv[2] || 'test.jpg';
  
  recognizeMedicalImage(imagePath)
    .then(text => {
      console.log('\n📝 识别结果:');
      console.log(text);
      console.log('\n📊 解析结果:');
      console.log(JSON.stringify(parseLabResults(text), null, 2));
    })
    .catch(err => {
      console.error('❌ 识别失败:', err.message);
    });
}

module.exports = { recognizeMedicalImage, parseLabResults };
