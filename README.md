# Bilibili Comment Data Analyzer (B站评论数据分析平台)

一站式 B站 视频评论数据采集、分析与可视化平台。支持评论爬取、多维度统计分析、用户关系图谱和大模型智能分析。

---

## 项目架构

```
an/data-analyzer/
├── bilibili/                        # 评论数据采集（爬虫）
│   └── main-bb-video-side.py       # B站评论爬虫脚本
├── backend/                         # 后端服务（Node.js + Express）
│   ├── server.js                   # API 服务入口（端口 5000）
│   ├── package.json
│   └── utils/
│       └── analyzeData.js          # CSV 数据分析逻辑
├── frontend/                        # 前端展示（React + TypeScript + Vite）
│   ├── src/
│   │   ├── App.tsx                 # 主应用（双页切换）
│   │   ├── pages/
│   │   │   ├── HomePage.tsx        # 首页：上传 + 分析仪表盘
│   │   │   └── NextPage.tsx        # 第二页：用户关系图 + AI 分析
│   │   ├── components/             # 图表组件
│   │   │   ├── BarChart.tsx        # 柱状图
│   │   │   ├── LineChart.tsx       # 折线图
│   │   │   ├── PieChart.tsx        # 饼图
│   │   │   ├── ScatterChart.tsx    # 散点图
│   │   │   ├── WordCloudChart.tsx  # 词云
│   │   │   ├── StackedBarChart.tsx # 堆积柱状图
│   │   │   ├── TableChart.tsx      # 排行榜表格
│   │   │   ├── MetricCard.tsx      # 指标卡片
│   │   │   ├── RootGroupGraph.tsx  # 用户关系力导向图
│   │   │   ├── RadialTreeChart.tsx # 辐射状关系图
│   │   │   ├── DrilldownModal.tsx  # 数据下钻弹窗
│   │   │   ├── UserInteractionsModal.tsx  # 用户互动详情弹窗
│   │   │   ├── TopicAnalysisModal.tsx     # AI 分析结果弹窗
│   │   │   └── ConversationChain.tsx      # 对话链组件
│   │   └── utils/
│   │       └── echartsTheme.ts     # ECharts 主题配置
│   ├── services/
│   │   └── api.ts                  # 后端 API 调用封装
│   └── package.json
└── README.md
```

---

## 功能特性

### 1. 评论数据采集（Python爬虫）
- 基于 **DrissionPage** 自动化浏览器操作
- 采集 B站 视频的**一级评论**和**二级评论**（回复）
- 自动处理「加载更多」和「翻页」按钮
- 多线程数据处理，结果保存为 CSV

### 2. 数据分析（Node.js 后端）
- **基础统计**：评论总数、总字数、平均点赞数、平均评论长度
- **用户参与度**：独立用户数、多次参与人数、参与率
- **排行榜**：评论数 TOP5、被回复数 TOP5、总字数 TOP5、总点赞数 TOP5
- **地区分布**：前十/后十地区评论数
- **时间分布**：按天评论趋势、按时分分布
- **用户画像**：等级分布、性别分布
- **评论长度分布直方图**
- **跨地区用户堆叠图**
- **对话链分析**：用户间互动关系
- **根评论关系图**：基于 rootid 的用户互动网络

### 3. 数据可视化（React + ECharts 前端）
- 指标卡片概览
- 多种图表展示（柱状图、饼图、折线图、散点图、词云、力导向图等）
- **数据下钻**：点击图表元素可查看明细数据
- **用户互动详情**：查询特定用户的所有回复与被回复记录
- **双页切换**：仪表盘页 + 关系图/分析页

### 4. AI 智能分析
- 集成 **火山引擎豆包大模型**
- 对指定讨论主题进行智能分析
- 分析维度：核心主题、主要观点、争议点、情绪判断

### 5. 分享功能
- 生成分享链接，有效期 24 小时
- 自动复制到剪贴板

---

## 快速开始

### 环境要求
- Python 3.8+
- Node.js 18+
- npm 或 pnpm

### 1. 后端启动

```bash
cd an/data-analyzer/backend
npm install
npm run dev     # 开发模式（热重载）
# 或
npm start       # 生产模式
```

后端运行在 `http://localhost:5000`

### 2. 前端启动

```bash
cd an/data-analyzer/frontend
npm install
npm run dev
```

前端运行在 `http://localhost:5173`

### 3. 数据采集（爬虫）

```bash
cd an/data-analyzer/bilibili
pip install DrissionPage
# 修改 main-bb-video-side.py 中的 videolist 为你想采集的视频链接
python main-bb-video-side.py
```

爬虫会在当前目录生成 CSV 文件，将其上传到前端即可开始分析。

### 4. AI 分析配置（可选）

如需使用 AI 主题分析功能，在 `backend/server.js` 中替换 API Key：

```javascript
'Authorization': 'Bearer 你的火山引擎API Key'
```

---

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/analyze` | 上传 CSV 文件进行分析 |
| POST | `/api/drilldown` | 数据下钻（按字段过滤） |
| POST | `/api/user-interactions` | 查询用户互动记录 |
| POST | `/api/analyze-topic` | 讨论主题 AI 分析 |
| POST | `/api/analyze-single-topic` | 单用户评论 AI 分析 |
| POST | `/api/share` | 生成分享链接 |
| GET | `/api/share/:id` | 通过 ID 获取分享内容 |

---

## 技术栈

| 层 | 技术 |
|----|------|
| 爬虫 | Python, DrissionPage |
| 后端 | Node.js, Express 5, multer, csv-parse |
| 前端 | React 19, TypeScript, Vite, ECharts 6, Axios |
| AI | 火山引擎豆包大模型（doubao-seed-1-6-flash） |

---

## 后端 API 文档

### 上传分析
```
POST /api/analyze
Content-Type: multipart/form-data
Body: file=@comments.csv
```

### 数据下钻
```json
POST /api/drilldown
Body: { "filter": { "user_id": "12345_" } }
```

### 用户互动查询
```json
POST /api/user-interactions
Body: { "userId": "12345_" }
```

### AI 主题分析
```json
POST /api/analyze-topic
Body: { "messages": [{ "author": "用户A", "comment": "评论内容" }] }
```

### 分享
```json
POST /api/share
Body: { "data": { ...分析结果... } }