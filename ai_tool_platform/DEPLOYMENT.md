# 部署指南

## 后端部署 (Render平台)

### 1. 准备工作
- 注册Render账号：https://render.com
- 将代码上传到GitHub仓库

### 2. 部署步骤
1. 登录Render控制台
2. 点击"New" -> "Web Service"
3. 连接GitHub仓库并选择项目
4. 配置部署设置：
   - Name: ai-tool-platform-backend
   - Environment: Python
   - Build Command: pip install -r requirements.txt
   - Start Command: gunicorn app:app
5. 添加环境变量：
   - PORT: 5000
   - DEBUG: False
6. 点击"Create Web Service"

### 3. 注意事项
- 部署完成后会获得一个公共URL，如：https://ai-tool-platform-backend.onrender.com
- 免费版服务会在15分钟无流量时休眠，首次访问可能需要几秒启动时间

## 前端部署 (Vercel平台)

### 1. 准备工作
- 注册Vercel账号：https://vercel.com
- 确保后端已经部署完成

### 2. 部署步骤
1. 登录Vercel控制台
2. 点击"New Project"
3. 导入GitHub仓库
4. 配置部署设置：
   - Framework Preset: Create React App
   - Build Command: npm run build
   - Output Directory: build
5. 添加环境变量：
   - REACT_APP_API_URL: https://ai-tool-platform-backend.onrender.com/api
6. 点击"Deploy"

### 3. 自定义域名
- 部署完成后可以在Vercel中配置自定义域名
- 免费版提供自动HTTPS证书

## 本地开发环境搭建

### 1. 后端开发
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 2. 前端开发
```bash
cd frontend
npm install
npm start
```

### 3. 开发环境说明
- 后端运行在 http://localhost:5000
- 前端运行在 http://localhost:3000
- 前端通过代理访问后端API

## API使用说明

### 1. 获取模型列表
```bash
GET /api/models
```

### 2. 生成图片
```bash
POST /api/generate
Content-Type: application/json

{
  "model_id": "nano_banana_2",
  "prompt": "一只可爱的小猫在草地上玩耍",
  "api_key": "your_api_key_here",
  "resolution": "1024x1024"
}
```

### 3. 响应格式
```json
{
  "success": true,
  "data": {
    "image_url": "data:image/png;base64,...",
    "model": "nano_banana_2"
  }
}
```

## 安全注意事项

1. **API密钥安全**：
   - 不要在代码中硬编码API密钥
   - 使用环境变量存储敏感信息
   - 前端仅在客户端存储API密钥，不会发送到服务器

2. **数据安全**：
   - 所有API调用都使用HTTPS加密
   - 不会存储用户的API密钥和生成的图片

3. **使用限制**：
   - 每个用户应遵守各AI模型的使用条款
   - 建议设置API密钥的使用额度限制
