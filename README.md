# 智感工作室 - AI 求职助手

一个现代化的 AI 求职全生命周期助手，帮助求职者进行深度诊断、简历优化和模拟面试。

## 功能特性

### 01 深度诊断
- 聚合分析多个职位描述（JD）
- 提取核心技能、软素质和隐性需求
- 加权评分系统：硬技能(×4) + 项目经验(×3) + 综合素质(×2) + 亮点(×1)
- 生成个性化的 4 周原子化学习计划

### 02 简历重铸
- 4 步向导式简历优化流程
- 基于 STAR 结构（Situation, Task, Action, Result）
- 六大核心原则：镜像匹配、数字化成果、强动词驱动、去废话、倒金字塔
- AI 简历教练对话式修改
- Markdown 编辑器 + A4 纸感预览

### 03 模拟面试
- 四阶段面试官角色：
  - TA (招聘专员) - 基本背景与求职动机
  - HM (业务经理) - 技术深度与项目经验
  - Director (部门总监) - 战略思维与领导潜力
  - HRBP (资深 HRBP) - 文化契合与价值观
- 智能追问（最多两轮深度追问）
- 面试官状态描述（如："面试官推了推眼镜"）
- 全面评估报告：0-100 评分、Gap Map、盲点提醒、行为建议

## 技术栈

- **前端框架**: React 18 (通过 CDN)
- **样式**: Tailwind CSS
- **图标**: Lucide Icons
- **AI 服务**: DeepSeek API (OpenAI 兼容格式)
- **状态管理**: React Context + LocalStorage
- **构建方式**: 无需构建，直接在浏览器中运行

## 快速开始

### 前置要求

1. 现代浏览器（Chrome、Firefox、Edge 等）
2. DeepSeek API Key（从 https://platform.deepseek.com 获取）
3. 本地 Web 服务器（可选，用于开发）

### 运行应用

#### 方法 1: 使用 Python 内置服务器

```bash
# 在项目根目录运行
python -m http.server 8000
```

然后在浏览器中访问 `http://localhost:8000`

#### 方法 2: 使用 Node.js http-server

```bash
# 安装 http-server（如果尚未安装）
npm install -g http-server

# 在项目根目录运行
http-server -p 8000
```

然后在浏览器中访问 `http://localhost:8000`

#### 方法 3: 直接打开文件

在某些浏览器中，您可以直接双击 `index.html` 文件打开应用。但推荐使用本地服务器以避免 CORS 问题。

### 配置 API Key

1. 打开应用后，进入任一功能模块
2. 在左侧配置面板中输入您的 DeepSeek API Key
3. API Key 将安全地存储在浏览器的 LocalStorage 中

## 使用流程

### 推荐工作流程

1. **深度诊断**
   - 输入 1-10 个目标职位描述
   - 上传您的简历 PDF
   - 设置备战天数和日均学习时长
   - 获取评分报告和学习计划

2. **简历重铸**
   - 确认从诊断中提取的优势
   - 输入根据学习计划新获得的技能和成果
   - 与 AI 教练对话优化各个部分
   - 下载 Markdown 格式简历或打印为 PDF

3. **模拟面试**
   - 依次与 4 位面试官进行对话
   - 使用 STAR 法则回答问题
   - 完成后查看详细评估报告
   - 根据 Gap Map 和建议继续提升

## 设计理念

### 视觉设计
- **配色方案**: 珍珠灰背景 (#F8F9FB)，纯白卡片，深靛蓝标题 (#1E1B4B)
- **布局风格**: Bento Box（便当盒）布局，30px 圆角，微弱阴影
- **无表情包**: 全站严格禁用 Emoji，使用字重和颜色对比体现层次
- **现代极简**: 受 AI 编辑风格启发的现代极简主义设计

### 核心原则
- **本地优先**: 所有数据存储在浏览器 LocalStorage，确保隐私
- **中文界面**: 全站使用专业简体中文
- **专业深度**: 严格遵循行业最佳实践（STAR、镜像匹配等）
- **丝滑体验**: 流畅的动画和转场效果

## 项目结构

```
spatial-crater/
├── index.html              # 主 HTML 文件
├── src/
│   ├── services.js         # 核心服务（Storage, DeepSeek API, PDF）
│   ├── context.js          # React Context 状态管理
│   ├── components.js       # 可复用 UI 组件
│   ├── app.js             # 主应用入口
│   └── pages/
│       ├── hero.js        # 首页
│       ├── diagnostic.js  # 深度诊断模块
│       ├── refinement.js  # 简历重铸模块
│       └── interview.js   # 模拟面试模块
└── README.md              # 本文件
```

## 注意事项

### API 使用
- DeepSeek API 调用需要网络连接
- 建议在稳定的网络环境下使用
- API 调用可能产生费用，请查看 DeepSeek 定价

### 浏览器兼容性
- 推荐使用最新版本的 Chrome、Firefox 或 Edge
- 需要支持 ES6+ 和 LocalStorage

### 数据隐私
- 所有数据仅存储在本地浏览器中
- 清除浏览器数据会导致所有进度丢失
- 建议定期导出重要内容（如简历）

## 常见问题

**Q: PDF 上传后无法解析？**
A: 当前版本的 PDF 解析功能为占位符。在生产环境中需要集成 PDF.js 库。您可以手动复制简历文本到诊断模块。

**Q: API 调用失败？**
A: 请检查：
1. API Key 是否正确
2. 网络连接是否正常
3. DeepSeek 服务是否可用

**Q: 刷新页面后数据丢失？**
A: 请确保浏览器允许 LocalStorage。如果使用隐私模式，数据可能无法持久化。

**Q: 如何导出完整的学习计划和报告？**
A: 目前支持简历的 Markdown 导出。其他内容可以通过浏览器的打印功能保存为 PDF。

## 未来计划

- [ ] 集成完整的 PDF.js 支持
- [ ] 添加简历模板库
- [ ] 支持多语言（英文简历）
- [ ] 导出完整的诊断报告和面试评估
- [ ] 添加进度追踪和数据可视化
- [ ] 支持自定义面试题库上传

## 许可证

本项目仅供学习和个人使用。

## 致谢

- React 团队
- Tailwind CSS
- Lucide Icons
- DeepSeek AI

---

**智感工作室** - Build Your Future without Limits
