import React, { useState, useEffect } from 'react';
import { Layout, Menu, ConfigProvider, theme, Button, Input, Select, Card, Upload, message, Image } from 'antd';
import { 
  HomeOutlined, 
  SettingOutlined, 
  UploadOutlined, 
  PictureOutlined, 
  ApiOutlined,
  LoadingOutlined
} from '@ant-design/icons';
import { UploadProps } from 'antd';
import axios from 'axios';

const { Header, Content, Sider } = Layout;
const { Option } = Select;

// 定义模型类型
interface Model {
  id: string;
  name: string;
  description: string;
}

// 定义生成结果类型
interface GenerationResult {
  image_url: string;
  model: string;
}

const App: React.FC = () => {
  // 状态管理
  const [collapsed, setCollapsed] = useState(false);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [resolution, setResolution] = useState<string>('1024x1024');
  const [loading, setLoading] = useState<boolean>(false);
  const [generatedImages, setGeneratedImages] = useState<GenerationResult[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string>('');

  // 获取主题配置
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 初始化获取模型列表
  useEffect(() => {
    fetchModels();
  }, []);

  // 获取支持的AI模型列表
  const fetchModels = async () => {
    try {
      const response = await axios.get('/api/models');
      if (response.data.success) {
        setModels(response.data.models);
        if (response.data.models.length > 0) {
          setSelectedModel(response.data.models[0].id);
        }
      }
    } catch (error) {
      message.error('获取模型列表失败，请检查后端服务是否正常');
      console.error('获取模型列表失败:', error);
    }
  };

  // 生成图片
  const generateImage = async () => {
    if (!apiKey.trim()) {
      message.error('请输入API密钥');
      return;
    }

    if (!prompt.trim()) {
      message.error('请输入图片描述');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/generate', {
        model_id: selectedModel,
        prompt: prompt,
        api_key: apiKey,
        resolution: resolution
      });

      if (response.data.success) {
        const result = response.data.data;
        if (result.image_url) {
          setGeneratedImages(prev => [result, ...prev]);
          message.success('图片生成成功');
        } else {
          message.error('图片生成失败：' + (result.error || '未知错误'));
        }
      } else {
        message.error('图片生成失败：' + response.data.error);
      }
    } catch (error) {
      message.error('图片生成失败，请检查网络连接和API密钥是否正确');
      console.error('图片生成失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 图片上传处理
  const handleUpload: UploadProps['beforeUpload'] = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('请上传图片文件');
      return false;
    }

    // 读取图片并显示预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    return false; // 阻止自动上传
  };

  // 保存API密钥到本地存储
  const saveApiKey = () => {
    localStorage.setItem('ai_api_key', apiKey);
    message.success('API密钥已保存到本地');
  };

  // 从本地存储加载API密钥
  useEffect(() => {
    const savedApiKey = localStorage.getItem('ai_api_key');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  return (
    <ConfigProvider>
      <Layout style={{ minHeight: '100vh' }}>
        {/* 侧边栏 */}
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          style={{
            background: colorBgContainer,
          }}
        >
          <div className="logo" style={{
            height: 32,
            margin: 16,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold'
          }}>
            {collapsed ? 'AI工具' : 'AI工具调用平台'}
          </div>
          <Menu theme="dark" defaultSelectedKeys={['1']} mode="inline">
            <Menu.Item key="1" icon={<HomeOutlined />}>
              图像生成
            </Menu.Item>
            <Menu.Item key="2" icon={<PictureOutlined />}>
              历史记录
            </Menu.Item>
            <Menu.Item key="3" icon={<SettingOutlined />}>
              设置
            </Menu.Item>
            <Menu.Item key="4" icon={<ApiOutlined />}>
              API文档
            </Menu.Item>
          </Menu>
        </Sider>

        {/* 主内容区域 */}
        <Layout>
          {/* 顶部导航 */}
          <Header style={{
            padding: '0 24px',
            background: colorBgContainer,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>
              AI图像生成工具
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Input
                placeholder="API密钥"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={{ width: 300 }}
                type="password"
              />
              <Button onClick={saveApiKey} type="primary">
                保存密钥
              </Button>
            </div>
          </Header>

          {/* 主要内容 */}
          <Content style={{
            margin: '24px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            minHeight: 280
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {/* 左侧：生成配置 */}
              <Card title="生成配置" bordered={false} style={{ height: 'fit-content' }}>
                <div style={{ marginBottom: 16 }}>
                  <Select
                    value={selectedModel}
                    onChange={(value) => setSelectedModel(value)}
                    style={{ width: '100%' }}
                    placeholder="选择AI模型"
                  >
                    {models.map(model => (
                      <Option key={model.id} value={model.id}>
                        {model.name}
                      </Option>
                    ))}
                  </Select>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Select
                    value={resolution}
                    onChange={(value) => setResolution(value)}
                    style={{ width: '100%' }}
                    placeholder="选择分辨率"
                  >
                    <Option value="512x512">512x512</Option>
                    <Option value="1024x1024">1024x1024</Option>
                    <Option value="2048x2048">2048x2048</Option>
                    <Option value="1920x1080">1920x1080 (16:9)</Option>
                    <Option value="1080x1920">1080x1920 (9:16)</Option>
                  </Select>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Input.TextArea
                    placeholder="请输入图片描述（例如：一只可爱的小猫在草地上玩耍，阳光明媚，水彩风格）"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={6}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Upload
                    beforeUpload={handleUpload}
                    fileList={[]}
                    accept="image/*"
                  >
                    <Button icon={<UploadOutlined />}>上传参考图片</Button>
                  </Upload>
                  {uploadedImage && (
                    <div style={{ marginTop: 12 }}>
                      <Image
                        src={uploadedImage}
                        alt="参考图片"
                        style={{ width: 200, height: 200, objectFit: 'cover', borderRadius: 8 }}
                      />
                    </div>
                  )}
                </div>

                <Button
                  type="primary"
                  onClick={generateImage}
                  loading={loading}
                  icon={loading ? <LoadingOutlined /> : null}
                  style={{ width: '100%', height: 48, fontSize: 16 }}
                >
                  {loading ? '生成中...' : '生成图片'}
                </Button>
              </Card>

              {/* 右侧：生成结果 */}
              <Card title="生成结果" bordered={false}>
                {generatedImages.length > 0 ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: 16,
                    maxHeight: 'calc(100vh - 200px)',
                    overflowY: 'auto'
                  }}>
                    {generatedImages.map((image, index) => (
                      <div key={index} style={{ position: 'relative' }}>
                        <Image
                          src={image.image_url}
                          alt={`生成图片 ${index + 1}`}
                          style={{
                            width: '100%',
                            height: 200,
                            objectFit: 'cover',
                            borderRadius: 8,
                            cursor: 'pointer'
                          }}
                          preview={{ src: image.image_url }}
                        />
                        <div style={{
                          position: 'absolute',
                          bottom: 8,
                          left: 8,
                          background: 'rgba(0, 0, 0, 0.7)',
                          color: '#fff',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 12
                        }}>
                          {models.find(m => m.id === image.model)?.name || image.model}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 400,
                    color: '#999',
                    border: '2px dashed #e8e8e8',
                    borderRadius: 8
                  }}>
                    <PictureOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                    <p>还没有生成图片，点击左侧"生成图片"按钮开始创作</p>
                  </div>
                )}
              </Card>
            </div>
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default App;
