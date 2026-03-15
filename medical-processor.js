/**
 * 医疗文档处理工具
 * 1. 读取多页 PDF
 * 2. OCR 识别（扫描件）
 * 3. 隐私处理：去除患者姓名、医师签名，只保留住院号、性别、年龄
 * 4. 输出为 .docx
 */

const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } = require('docx');
const Tesseract = require('tesseract.js');

// 配置
const CONFIG = {
  // 需要移除的敏感信息模式
  removePatterns: [
    /患者[姓名名]+[：:\s]*[^\s，,]+/g,
    /医师[签名签名]*[：:\s]*[^\s，,]+/g,
    /医生[签名]*[：:\s]*[^\s，,]+/g,
    /护士[签名]*[：:\s]*[^\s，,]+/g,
    /[\u4e00-\u9fa5]{2,4}（[^\）]+）/g,  // 中文姓名模式
    /电话[：:\s]*\d{11}/g,
    /地址[：:\s]*[^\n]{5,}/g,
    /身份证[号碼]*[：:\s]*\d{17}[\dXx]*/g,
  ],
  // 需要保留的信息（住院号、性别、年龄）
  keepPatterns: [
    /住院号[：:\s]*[\w-]+/gi,
    /性别[：:\s]*[男女]/g,
    /年龄[：:\s]*\d+[岁]/g,
    /入院日期[：:\s]*\d+[年日月]/g,
  ]
};

/**
 * 从 PDF 提取文本（逐页）
 * @param {string} pdfPath - PDF 文件路径
 * @returns {Promise<{pages: string[], totalPages: number}>}
 */
async function extractPDFText(pdfPath) {
  console.log(`📄 正在读取 PDF: ${pdfPath}`);
  
  const dataBuffer = fs.readFileSync(pdfPath);
  const pdfData = await pdf(dataBuffer);
  
  const pages = pdfData.text.split(/\n\s*\n/).filter(p => p.trim());
  
  console.log(`✅ 共 ${pdfData.numpages} 页，提取完成`);
  
  return {
    pages: pages,
    totalPages: pdfData.numpages,
    fullText: pdfData.text
  };
}

/**
 * OCR 识别图片（用于扫描件 PDF）
 * @param {string} imagePath - 图片路径
 * @returns {Promise<string>}
 */
async function ocrImage(imagePath) {
  console.log(`🔍 正在 OCR 识别: ${imagePath}`);
  
  const result = await Tesseract.recognize(imagePath, 'chi_sim+eng', {
    logger: m => {
      if (m.status === 'recognizing text') {
        process.stdout.write(`\r   进度: ${Math.round(m.progress * 100)}%`);
      }
    }
  });
  
  console.log('\n✅ OCR 完成');
  return result.data.text;
}

/**
 * 隐私处理：去除敏感信息
 * @param {string} text - 原始文本
 * @returns {Object} 处理后的文本和移除的信息列表
 */
function privacyFilter(text) {
  let filteredText = text;
  const removed = [];
  
  // 移除敏感信息
  for (const pattern of CONFIG.removePatterns) {
    const matches = filteredText.match(pattern);
    if (matches) {
      removed.push(...matches);
      filteredText = filteredText.replace(pattern, '[已脱敏]');
    }
  }
  
  // 保留必要信息
  const kept = [];
  for (const pattern of CONFIG.keepPatterns) {
    const matches = filteredText.match(pattern);
    if (matches) {
      kept.push(...matches);
    }
  }
  
  return {
    text: filteredText,
    removed: removed,
    kept: kept
  };
}

/**
 * 转换为 Docx
 * @param {string} text - 处理后的文本
 * @param {string} outputPath - 输出路径
 */
async function textToDocx(text, outputPath) {
  console.log(`📝 正在生成 Docx: ${outputPath}`);
  
  // 将文本按段落分割
  const paragraphs = text.split('\n').filter(p => p.trim());
  
  const docChildren = paragraphs.map(p => 
    new Paragraph({
      children: [new TextRun(p)],
      spacing: { after: 200 }
    })
  );
  
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: "医疗文档（已脱敏）",
          heading: HeadingLevel.TITLE,
          spacing: { after: 400 }
        }),
        ...docChildren
      ]
    }]
  });
  
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outputPath, buffer);
  
  console.log(`✅ Docx 已保存: ${outputPath}`);
}

/**
 * 主处理流程
 * @param {string} inputPath - 输入 PDF 路径
 * @param {string} outputDir - 输出目录
 */
async function processMedicalDocument(inputPath, outputDir) {
  const basename = path.basename(inputPath, path.extname(inputPath));
  const timestamp = new Date().toISOString().slice(0, 10);
  
  console.log('\n========== 医疗文档处理 ==========\n');
  
  // 1. 提取 PDF 文本
  const pdfResult = await extractPDFText(inputPath);
  let fullText = pdfResult.fullText;
  
  // 检查提取是否完整（如果页数多但文本少，可能是扫描件）
  const avgCharsPerPage = fullText.length / pdfResult.totalPages;
  const isScanned = avgCharsPerPage < 500; // 每页少于 500 字符可能是扫描件
  
  if (isScanned) {
    console.log('⚠️ 检测到可能是扫描件，建议使用图片 OCR');
    // 这里可以添加 PDF 转图片 + OCR 的逻辑
  }
  
  // 2. 隐私过滤
  console.log('\n🔒 正在进行隐私处理...');
  const filtered = privacyFilter(fullText);
  console.log(`   已移除: ${filtered.removed.length} 项敏感信息`);
  console.log(`   已保留: ${filtered.kept.length} 项必要信息`);
  
  // 3. 生成 Docx
  const outputPath = path.join(outputDir, `${basename}_${timestamp}_脱敏.docx`);
  await textToDocx(filtered.text, outputPath);
  
  console.log('\n========== 处理完成 ==========');
  
  return {
    inputPath,
    outputPath,
    totalPages: pdfResult.totalPages,
    removedCount: filtered.removed.length,
    keptInfo: filtered.kept
  };
}

// CLI 使用
if (require.main === module) {
  const inputPath = process.argv[2] || 'medical.pdf';
  const outputDir = process.argv[3] || '.';
  
  if (!fs.existsSync(inputPath)) {
    console.error('❌ 文件不存在:', inputPath);
    process.exit(1);
  }
  
  processMedicalDocument(inputPath, outputDir)
    .then(result => {
      console.log('\n📋 处理结果:');
      console.log(JSON.stringify(result, null, 2));
    })
    .catch(err => {
      console.error('❌ 处理失败:', err);
    });
}

module.exports = { 
  extractPDFText, 
  ocrImage, 
  privacyFilter, 
  textToDocx,
  processMedicalDocument 
};
