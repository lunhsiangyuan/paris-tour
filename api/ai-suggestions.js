/**
 * Vercel Serverless Function: AI 景點建議
 * 呼叫 OpenAI GPT-4o-mini API 取得旅遊景點建議
 */

export default async function handler(req, res) {
  // 只允許 POST 請求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // 設定 CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 處理 OPTIONS 預檢請求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { city, query, language = 'zh-TW' } = req.body;

    if (!city) {
      return res.status(400).json({ error: '請提供城市名稱' });
    }

    // 從環境變數取得 API Key
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API Key 未設定' });
    }

    // 建立 prompt
    const prompt = `
你是一個專業的旅遊規劃助手。使用者想要探索 ${city}。

使用者需求：${query || '推薦必去景點和美食'}

請以 JSON 格式推薦 8-10 個景點，每個景點包含：
- name: 景點名稱（包含中英文，格式：中文名稱 English Name）
- category: 分類（只能是以下之一：landmark, museum, food, shopping, nature）
- address: 完整地址
- description: 簡短描述（50-80字）
- visitTime: 建議停留時間（例如：2-3 小時）
- openHours: 營業/開放時間（例如：09:00-18:00）
- highlights: 陣列，包含 3-4 個必看亮點或特色
- tips: 旅遊小提示（30-50字）
- estimatedCost: 預估花費（例如：免費、€10-15、$$$）

請確保：
1. 景點具有代表性和多樣性
2. 涵蓋不同類別（地標、博物館、美食、購物等）
3. 資訊準確且實用
4. 地址完整可用於地圖定位

格式範例：
{
  "city": "${city}",
  "totalAttractions": 10,
  "attractions": [
    {
      "name": "艾菲爾鐵塔 Eiffel Tower",
      "category": "landmark",
      "address": "Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France",
      "description": "巴黎最具代表性的地標建築，高達 330 公尺，提供城市全景視野",
      "visitTime": "2-3 小時",
      "openHours": "09:30-23:45",
      "highlights": ["登頂觀景台欣賞巴黎全景", "夜間燈光秀（每晚整點）", "塞納河畔野餐拍照", "參觀歷史展覽"],
      "tips": "建議提前線上購票避免排隊，日落時分景色最美",
      "estimatedCost": "€26-33"
    }
  ]
}

請只返回 JSON，不要其他說明文字。
`;

    // 呼叫 OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '你是一個專業的旅遊規劃助手，精通世界各地的景點資訊，能提供準確且實用的旅遊建議。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 3000,
        response_format: { type: "json_object" }
      })
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error('OpenAI API Error:', errorData);
      return res.status(openaiResponse.status).json({
        error: 'OpenAI API 錯誤',
        details: errorData
      });
    }

    const data = await openaiResponse.json();
    const content = data.choices[0].message.content;
    const suggestions = JSON.parse(content);

    // 返回結果
    return res.status(200).json({
      success: true,
      data: suggestions,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      }
    });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: '處理請求時發生錯誤',
      message: error.message
    });
  }
}
