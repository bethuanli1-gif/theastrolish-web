import express from 'express';
import cors from 'cors';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';
import {
  calculateAstrologyChart,
  getCurrentPlanetaryPositions,
  getRetrogradeTimelineData,
  ELEMENTS,
  MODALITIES,
  ZODIAC_SIGNS,
  CELESTIAL_BODIES,
  CHART_ANGLES,
  ASPECT_DEFINITIONS,
  HOUSE_DESCRIPTIONS_VI
} from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '../public');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

/**
 * 1. Endpoint kiểm tra trạng thái & hướng dẫn sử dụng API
 */
app.get('/api/astrology/health', (req, res) => {
  res.json({
    success: true,
    service: 'The Astrolish - Astrology Engine API (Tiếng Việt)',
    method: 'Tropical Western Astrology / Placidus Houses (Swiss Ephemeris)',
    endpoints: {
      natalChartPost: 'POST /api/astrology/natal-chart',
      natalChartGet: 'GET /api/astrology/natal-chart?name=...&year=1993&month=4&day=11&hour=18&minute=0&timezone=7&latitude=11.5333&longitude=107.8',
      currentTransits: 'GET /api/astrology/current-transits?latitude=10.7769&longitude=106.7009&timezone=7',
      constants: 'GET /api/astrology/constants'
    }
  });
});

/**
 * 2. Endpoint lấy danh mục hằng số Tiếng Việt (12 Cung, Hành tinh, Góc hợp, Nguyên tố, Phẩm chất)
 */
app.get('/api/astrology/constants', (req, res) => {
  res.json({
    success: true,
    data: {
      elements: ELEMENTS,
      modalities: MODALITIES,
      zodiacSigns: ZODIAC_SIGNS,
      celestialBodies: CELESTIAL_BODIES,
      chartAngles: CHART_ANGLES,
      aspectDefinitions: ASPECT_DEFINITIONS,
      houseDescriptionsVi: HOUSE_DESCRIPTIONS_VI
    }
  });
});

/**
 * 3. Endpoint lấy tọa độ các hành tinh hiện tại (Current Transits) + Nhà Placidus + Góc hợp hiện tại
 */
app.get('/api/astrology/current-transits', async (req, res) => {
  try {
    const latitude = req.query.latitude !== undefined ? Number(req.query.latitude) : 10.7769;
    const longitude = req.query.longitude !== undefined ? Number(req.query.longitude) : 106.7009;
    const timezone = req.query.timezone !== undefined ? Number(req.query.timezone) : 7;
    const placeName = req.query.placeName || 'TP. Hồ Chí Minh, Việt Nam';
    const includeMinorAspects = req.query.includeMinorAspects !== 'false';

    const data = await getCurrentPlanetaryPositions({
      placeName,
      latitude,
      longitude,
      timezone,
      includeMinorAspects
    });

    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 3b. Endpoint lấy Lịch trình các hành tinh Nghịch Hành (Đang nghịch hành, Sắp nghịch hành 6 tháng tới, Timeline 12 tháng)
 */
app.get('/api/astrology/retrogrades', async (req, res) => {
  try {
    const timezone = req.query.timezone !== undefined ? Number(req.query.timezone) : 7;
    const data = await getRetrogradeTimelineData({ timezone });
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 4. Endpoint tính toán Bản đồ sao cá nhân (Natal Chart) qua POST hoặc GET
 * Hỗ trợ đầy đủ: Tọa độ hành tinh, 12 Nhà Placidus, 4 Trục (AC/IC/DC/MC), Ma trận Góc hợp (Aspects), Bảng 4x3 Nguyên tố/Phẩm chất
 */
async function handleNatalChartRequest(params, res) {
  try {
    const year = Number(params.year);
    const month = Number(params.month);
    const day = Number(params.day);
    const hour = Number(params.hour ?? 12);
    const minute = Number(params.minute ?? 0);
    const second = Number(params.second ?? 0);
    const timezone = Number(params.timezone ?? 7);
    const latitude = Number(params.latitude);
    const longitude = Number(params.longitude);

    if (!year || !month || !day || Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({
        success: false,
        error: 'Vui lòng cung cấp đầy đủ: year, month, day, latitude (vĩ độ), longitude (kinh độ).'
      });
    }

    const chart = await calculateAstrologyChart({
      name: params.name || 'Khách',
      gender: params.gender || null,
      placeName: params.placeName || 'Việt Nam',
      year,
      month,
      day,
      hour,
      minute,
      second,
      timezone,
      latitude,
      longitude,
      includeMinorAspects: params.includeMinorAspects !== false && params.includeMinorAspects !== 'false'
    });

    return res.json({
      success: true,
      data: chart
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

app.post('/api/astrology/natal-chart', async (req, res) => {
  await handleNatalChartRequest(req.body || {}, res);
});

app.get('/api/astrology/natal-chart', async (req, res) => {
  await handleNatalChartRequest(req.query || {}, res);
});

// Phục vụ trang chủ cho đường dẫn gốc '/'
app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

function startServer(portToTry) {
  const server = app.listen(portToTry, () => {
    const url = `http://localhost:${portToTry}`;
    console.log('================================================================');
    console.log(` * THE ASTROLISH - Website & Astrology Engine dang chay!`);
    console.log(` * Truy cap Website tai : ${url}`);
    console.log(` * API Natal Chart      : ${url}/api/astrology/natal-chart`);
    console.log(` * API Current Transits : ${url}/api/astrology/current-transits`);
    console.log('================================================================');

    if (process.argv.includes('--open')) {
      exec(`start "" "${url}"`);
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[!] Cong ${portToTry} dang duoc su dung, chuyen sang cong ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error('[!] Loi khi khoi dong server:', err);
    }
  });
}

// Chỉ listen khi chạy trực tiếp file server.js
if (process.argv[1] && process.argv[1].toLowerCase().endsWith('server.js')) {
  startServer(Number(PORT));
}

export default app;

