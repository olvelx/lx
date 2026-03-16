from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 模型配置
MODEL_CONFIGS = {
    'nano_banana_2': {
        'name': 'Nano Banana 2',
        'base_url': 'https://generativelanguage.googleapis.com/v1/models',
        'model_id': 'gemini-3.1-flash-image-preview',
        'api_key_env': 'NANO_BANANA_API_KEY'
    },
    'seedream_4_5': {
        'name': 'Seedream 4.5',
        'base_url': 'https://ark.cn-beijing.volces.com/api/v3',
        'model_id': 'doubao-seedream-4-5-251128',
        'api_key_env': 'SEEDREAM_API_KEY'
    },
    'seedream_5_0': {
        'name': 'Seedream 5.0 Lite',
        'base_url': 'https://api.yibuapi.com/v1',
        'model_id': 'doubao-seedream-5-0-lite',
        'api_key_env': 'SEEDREAM_5_API_KEY'
    }
}

@app.route('/api/models', methods=['GET'])
def get_models():
    """获取支持的AI模型列表"""
    return jsonify({
        'success': True,
        'models': [
            {
                'id': key,
                'name': config['name'],
                'description': f'{config["name"]} AI图像生成模型'
            } for key, config in MODEL_CONFIGS.items()
        ]
    })

@app.route('/api/generate', methods=['POST'])
def generate_image():
    """生成图片"""
    try:
        data = request.json
        model_id = data.get('model_id')
        prompt = data.get('prompt')
        api_key = data.get('api_key')
        resolution = data.get('resolution', '1024x1024')
        
        if not model_id or not prompt or not api_key:
            return jsonify({
                'success': False,
                'error': '缺少必要参数：model_id, prompt, api_key'
            }), 400
        
        if model_id not in MODEL_CONFIGS:
            return jsonify({
                'success': False,
                'error': f'不支持的模型：{model_id}'
            }), 400
        
        config = MODEL_CONFIGS[model_id]
        
        # 根据不同模型调用对应的API
        if model_id == 'nano_banana_2':
            response = call_nano_banana_2(api_key, prompt, resolution)
        elif model_id == 'seedream_4_5':
            response = call_seedream_4_5(api_key, prompt, resolution)
        elif model_id == 'seedream_5_0':
            response = call_seedream_5_0(api_key, prompt, resolution)
        else:
            return jsonify({
                'success': False,
                'error': f'未实现的模型调用：{model_id}'
            }), 500
        
        return jsonify({
            'success': True,
            'data': response
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def call_nano_banana_2(api_key, prompt, resolution):
    """调用Nano Banana 2 API"""
    url = f"https://generativelanguage.googleapis.com/v1/models/gemini-3.1-flash-image-preview:generateContent?key={api_key}"
    
    # 处理分辨率
    width, height = map(int, resolution.split('x'))
    
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "topP": 0.95,
            "topK": 40,
            "maxOutputTokens": 8192,
            "responseMimeType": "application/json"
        },
        "safetySettings": [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_HATE_SPEECH",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            }
        ]
    }
    
    response = requests.post(url, json=payload)
    response.raise_for_status()
    
    result = response.json()
    
    # 解析图片URL
    if 'candidates' in result and len(result['candidates']) > 0:
        content = result['candidates'][0].get('content', {})
        parts = content.get('parts', [])
        if parts and 'inlineData' in parts[0]:
            image_data = parts[0]['inlineData']
            return {
                'image_url': f"data:{image_data['mimeType']};base64,{image_data['data']}",
                'model': 'nano_banana_2'
            }
    
    return {'error': '未生成图片'}

def call_seedream_4_5(api_key, prompt, resolution):
    """调用Seedream 4.5 API"""
    url = "https://ark.cn-beijing.volces.com/api/v3/images/generations"
    
    # 处理分辨率
    width, height = map(int, resolution.split('x'))
    
    payload = {
        "model": "doubao-seedream-4-5-251128",
        "prompt": prompt,
        "width": width,
        "height": height,
        "n": 1
    }
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(url, json=payload, headers=headers)
    response.raise_for_status()
    
    result = response.json()
    
    if 'data' in result and len(result['data']) > 0:
        return {
            'image_url': result['data'][0]['url'],
            'model': 'seedream_4_5'
        }
    
    return {'error': '未生成图片'}

def call_seedream_5_0(api_key, prompt, resolution):
    """调用Seedream 5.0 Lite API"""
    url = "https://api.yibuapi.com/v1/images/generations"
    
    # 处理分辨率
    width, height = map(int, resolution.split('x'))
    
    payload = {
        "model": "doubao-seedream-5-0-lite",
        "prompt": prompt,
        "width": width,
        "height": height,
        "n": 1
    }
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(url, json=payload, headers=headers)
    response.raise_for_status()
    
    result = response.json()
    
    if 'data' in result and len(result['data']) > 0:
        return {
            'image_url': result['data'][0]['url'],
            'model': 'seedream_5_0'
        }
    
    return {'error': '未生成图片'}

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查"""
    return jsonify({
        'success': True,
        'message': 'API服务正常运行',
        'models': list(MODEL_CONFIGS.keys())
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
