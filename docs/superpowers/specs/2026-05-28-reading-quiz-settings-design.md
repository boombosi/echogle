# 阅读设置 & 阅读理解测验布局切换 - 设计文档

## 背景

Echogle 当前文章阅读页只有文章内容和词汇翻译功能，缺少阅读理解测试。用户希望：
1. 新增阅读理解测验（选择题，文章末尾显示）
2. 新增"阅读设置"按钮，允许用户将测验切换到底部或右侧分栏，实现边读边做题

## 设计概览

### 新增文件

| 文件 | 作用 |
|------|------|
| `examples/quiz-data.json` | 阅读理解题目示例数据 |
| `apps/web/src/types/quiz.ts` | Quiz 类型定义 |
| `apps/web/src/components/quiz/ComprehensionQuiz.tsx` | 测验容器（题目列表 + 提交 + 得分展示） |
| `apps/web/src/components/quiz/QuizQuestion.tsx` | 单道选择题组件 |
| `apps/web/src/components/article/ReadingSettings.tsx` | 阅读设置按钮 + 下拉菜单 |

### 修改文件

| 文件 | 变更 |
|------|------|
| `apps/web/src/pages/article-detail/index.tsx` | 集成 Quiz + Settings，管理 `quizLayout` 状态 |

### 数据格式

```json
{
  "articleId": "1",
  "questions": [
    {
      "id": "q1",
      "question": "What is the main idea of the article?",
      "options": ["A. Option one", "B. Option two", "C. Option three", "D. Option four"],
      "correctIndex": 1,
      "explanation": "解析说明文字"
    }
  ]
}
```

### 布局逻辑

- **底部模式（默认）**：测验组件渲染在 `ArticleContent` 下方，单列 `max-w-3xl`
- **分栏模式**：`flex gap-6`，左侧文章（flex-1）右侧测验（w-80），lg 断点以上生效
- 移动端（< 1024px）自动回退到底部模式，无需用户手动切换
- 用户偏好存入 `localStorage`，key: `echogle-quiz-layout`

### 交互流程

1. 用户打开文章 → 加载测验数据 → 按 `localStorage` 偏好渲染布局
2. 点击"阅读设置"按钮 → 弹出下拉菜单（底部 / 右侧分栏）
3. 选择布局 → 即时切换 + 存入 localStorage
4. 选择题目选项 → 本地 state 记录
5. 点击"提交答案" → 比对正确答案 → 显示得分 + 每题解析

### 组件树

```
ArticleDetailPage
├── ArticleHeader
├── ReadingSettings          ← 新增（标题右侧）
├── [quizLayout === 'side' ? flex-row : block]
│   ├── ArticleContent
│   └── ComprehensionQuiz    ← 新增
│       └── QuizQuestion[]   ← 新增
└── FloatingTranslationCard
```

## 验证

1. 打开任意文章 → 文章末尾应有测验题目
2. 点击阅读设置 → 切换"右侧分栏" → 文章和测验左右并排
3. 选择题目选项并提交 → 显示得分和解析
4. 刷新页面 → 布局偏好保持
5. 缩小浏览器宽度到手机尺寸 → 自动回退到底部模式
6. `npm run lint` 通过，`npm run build` 成功
