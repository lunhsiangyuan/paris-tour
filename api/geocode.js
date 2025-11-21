/**
 * Vercel Serverless Function: 地址轉換座標
 * 使用 Google Geocoding API 將地址轉換為經緯度
 */

export default async function handler(req, res) {
  // 只允許 GET 請求
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // 設定 CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 處理 OPTIONS 預檢請求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({ error: '請提供地址' });
    }

    // 從環境變數取得 API Key
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google Maps API Key 未設定' });
    }

    // 呼叫 Google Geocoding API
    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

    const response = await fetch(geocodeUrl);

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Google Geocoding API 錯誤' });
    }

    const data = await response.json();

    if (data.status !== 'OK') {
      return res.status(400).json({
        error: '無法找到該地址',
        status: data.status
      });
    }

    // 提取座標和格式化地址
    const result = data.results[0];
    const location = result.geometry.location;
    const formattedAddress = result.formatted_address;

    return res.status(200).json({
      success: true,
      data: {
        latitude: location.lat,
        longitude: location.lng,
        formattedAddress: formattedAddress,
        placeId: result.place_id
      }
    });

  } catch (error) {
    console.error('Geocoding Error:', error);
    return res.status(500).json({
      error: '處理請求時發生錯誤',
      message: error.message
    });
  }
}
