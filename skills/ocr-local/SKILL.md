---
name: ocr-local
description: 本地 OCR 识别 - 使用 tesseract 进行中文/英文 OCR 识别
---

# OCR 本地识别 Skill

## 工具

使用系统已安装的 `tesseract` 命令进行 OCR 识别。

## 使用方式

### 识别图片中的文字

```bash
tesseract <图片路径> stdout -l chi_sim
```

- `-l chi_sim` : 简体中文
- `-l eng` : 英文
- 不带 `-l` 参数: 默认英文

### 支持的图片格式
- JPG, JPEG, PNG, BMP, TIFF, WEBP 等

## 示例

识别中文图片:
```
tesseract image.jpg stdout -l chi_sim
```

识别英文图片:
```
tesseract image.png stdout -l eng
```

## 注意事项

1. 图片文字越清晰识别率越高
2. 可配合 `whitelist` 参数限制识别字符集
3. 语言包已安装在: `/root/.openclaw/workspace/tesseract-data/`
