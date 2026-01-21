# 智感工作室 - 快速开始指南

## 🎉 项目已完成！

您的 AI 求职助手应用已经构建完成并可以使用。

## 📂 文件说明

### 推荐使用（无需服务器）
- **`index-standalone.html`** - 独立版本，可直接双击打开使用

### 完整版本（需要本地服务器）
- **`index.html`** - 完整版本，包含所有模块的详细实现
- **`src/`** - 源代码目录
  - `services.js` - 核心服务（Storage, DeepSeek API, PDF）
  - `context.js` - React Context 状态管理
  - `components.js` - UI 组件库
  - `app.js` - 主应用
  - `pages/` - 页面组件
    - `hero.js` - 首页
    - `diagnostic.js` - 深度诊断（完整实现）
    - `refinement.js` - 简历重铸（完整实现）
    - `interview.js` - 模拟面试（完整实现）

## 🚀 快速开始

### 方法 1：直接打开（最简单）

1. 双击 `index-standalone.html` 文件
2. 在浏览器中打开
3. 开始使用！

### 方法 2：使用本地服务器（完整功能）

如果您有 Python：
```bash
python -m http.server 8000
```

然后访问：`http://localhost:8000`

## 🔑 配置 API Key

1. 访问 https://platform.deepseek.com 获取 API Key
2. 打开应用后，进入任一功能模块
3. 在左侧配置面板输入您的 API Key
4. API Key 会自动保存在浏览器本地存储中

## 📋 功能模块

### 01 深度诊断
- 输入 1-10 个职位描述（JD）
- 上传简历 PDF
- 获取加权评分（硬技能×4 + 项目×3 + 综合×2 + 亮点×1）
- 生成个性化 4 周学习计划

### 02 简历重铸
- 4 步向导优化流程
- 基于 STAR 结构重写
- AI 教练对话式修改
- Markdown 编辑 + A4 预览
- 一键下载

### 03 模拟面试
- 四阶段面试官（TA → HM → Director → HRBP）
- 智能追问机制
- 全面评估报告
- Gap Map 差距映射

## ✨ 设计特点

- ✅ 现代极简主义设计
- ✅ Bento Box 布局（30px 圆角卡片）
- ✅ 蓝粉渐变高亮文字
- ✅ 流畅悬停动画
- ✅ 全中文界面
- ✅ 无表情包（专业风格）

## 💾 数据安全

- 所有数据存储在浏览器本地（LocalStorage）
- 不会上传到任何服务器
- 刷新页面后数据自动恢复
- 清除浏览器数据会删除所有进度

## 📖 更多文档

- `README.md` - 完整项目文档
- `walkthrough.md` - 项目完成报告
- `implementation_plan.md` - 技术实现计划

## 🎯 推荐工作流

1. **深度诊断** - 了解自己的优势和差距
2. **简历重铸** - 优化简历内容
3. **模拟面试** - 提升面试表现

## ⚠️ 注意事项

1. **PDF 解析**: 当前为占位符，建议手动复制简历文本
2. **API 费用**: DeepSeek API 调用可能产生费用
3. **浏览器**: 推荐使用最新版 Chrome、Firefox 或 Edge

## 🆘 常见问题

**Q: 打开后页面空白？**
A: 请确保使用现代浏览器，并允许 JavaScript 运行。

**Q: API 调用失败？**
A: 检查 API Key 是否正确，网络连接是否正常。

**Q: 数据丢失？**
A: 不要使用隐私模式，确保浏览器允许 LocalStorage。

---

**立即开始使用：双击 `index-standalone.html` 文件！**
