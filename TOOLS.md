# TOOLS.md - Local Notes

## 文档处理能力

- **PDF**: 使用 `pdf` 工具，支持分析本地/在线 PDF（最多10个），提取文本和图片
- **Word/Docx**: 
  - 飞书云文档（.docx）: 使用 `feishu_fetch_doc` 读取
  - 本地 .docx: 推荐 `mammoth`（docx→HTML）或 `python-docx`（读写 docx）
- **文件下载**: 飞书消息中的文件可下载到 /tmp/openclaw/

### 推荐库
- `python-docx` - 读写 .docx 文件
- `mammoth` - .docx 转 HTML（语义转换，输出干净 HTML）
- `pypdf` - PDF 处理（分割、合并、提取）
- `PyMuPDF` - 高性能 PDF 提取/转换
- `pdf2docx` - PDF 转 DOCX

---

## 记忆系统

### Memory-Like-A-Tree (已部署)
- **位置**: `~/.memory-like-a-tree/`
- **工作区**: `~/.memory-like-a-tree/workspace/`
- **记忆文件**: `MEMORY.md` (P0核心) + `memory/` 目录

### 信心度机制
| 状态 | 置信度 | 说明 |
|------|--------|------|
| 🌿 绿叶 | ≥0.8 | 常用知识 |
| 🍂 黄叶 | 0.5-0.8 | 衰减中 |
| 🍁 枯叶 | 0.3-0.5 | 即将归档 |
| 🪨 土壤 | <0.3 | 已归档 |

### 优先级标签
- `[P0]` - 永不衰减（医学核心原则）
- `[P1]` - 90天（病历规范）
- `[P2]` - 30天（临时笔记）

### 命令
```bash
# 索引新知识
cd ~/.memory-like-a-tree/core && python3 indexer.py --scan-all

# 可视化
python3 memory_tree.py visualize

# 搜索
python3 knowledge_flow.py search "关键词"

# 衰减（需定时任务）
python3 decayer.py --run

# 清理归档
python3 cleaner.py --auto-cleanup
```

### 与 OpenClaw 共享的目录
- OpenClaw: `/root/.openclaw/workspace/memory/`
- MLAT: `~/.memory-like-a-tree/workspace/memory/`
- 同步命令: `cp /root/.openclaw/workspace/memory/*.md ~/.memory-like-a-tree/workspace/memory/`

---

## OCR 识别

### 已安装：Tesseract.js (Node.js)
- **NPM**: tesseract.js (7.0.0)
- **支持**: 多语言 OCR
- **注意**: 需要下载语言包，首次运行较慢

### 备选方案
1. **飞书自带 OCR**: 飞书消息中的图片可下载后分析
2. **模型分析**: 使用 `image` 工具让 AI 直接分析图片（推荐用于检验单）

### 医疗图片处理流程
```javascript
// 方案1: Tesseract.js OCR
const Tesseract = require('tesseract.js');
const result = await Tesseract.recognize('image.jpg', 'chi_sim');

// 方案2: AI 直接分析（推荐）
// 使用 image 工具分析检验单图片，AI 会提取关键信息
```

### 安装 PaddleOCR（需要 pip）
```bash
# 后续如有 pip 环境
pip install paddlepaddle paddleocr
```

---

## 医疗文档处理（已部署）

### 工具
- `pdf-parse` - 纯 JS PDF 解析器（GitHub: mehmet-kozan/pdf-parse）
- `docx` - 生成 Word 文档
- `tesseract.js` - OCR 识别（扫描件）
- `medical-processor.js` - 主处理脚本

### 处理流程
1. **读取 PDF** → 逐页提取文本（解决多页漏页问题）
2. **隐私过滤** → 去除患者姓名、医师签名、电话、身份证等
3. **保留信息** → 住院号、性别、年龄、入院日期
4. **输出 Docx** → 脱敏后的文档

### 使用
```bash
node medical-processor.js 输入.pdf 输出目录/
```

### 隐私过滤规则
| 移除 | 保留 |
|------|------|
| 患者姓名 | 住院号 |
| 医师/护士签名 | 性别 |
| 联系电话 | 年龄 |
| 身份证号 | 入院日期 |
| 家庭地址 | |

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.
