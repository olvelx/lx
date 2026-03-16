# AI工具调用平台

这是一个可以调用市面上主流AI工具（如Nano Banana 2、Seedream 4.5、Seedream 5.0）的网站，支持API密钥管理和多种AI模型调用。

## 技术栈

- **前端**: React + TypeScript + Tailwind CSS + Ant Design
- **后端**: Python Flask + Flask-CORS + Requests
- **部署**: Render (后端) + Vercel (前端)

## 功能特点

- 支持多种AI模型调用（Nano Banana 2、Seedream 4.5、Seedream 5.0）
- API密钥管理和安全存储
- 图片生成和编辑功能
- 响应式设计，支持移动端和桌面端
- 现代化UI设计，参考Nano Banana官网风格

## 项目结构

```
ai_tool_platform/
├── frontend/          # React前端项目
├── backend/           # Flask后端项目
├── docs/             # 文档
└── README.md         # 项目说明
```

## 部署说明

### 后端部署
1. 部署到Render平台
2. 设置环境变量
3. 配置域名

### 前端部署
1. 部署到Vercel平台
2. 设置后端API地址
3. 配置自定义域名

## 使用说明

1. 注册/登录账号
2. 在设置页面添加API密钥
3. 选择AI模型
4. 输入提示词或上传图片
5. 生成或编辑图片
