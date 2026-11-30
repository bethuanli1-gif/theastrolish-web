import path from 'path';
import { fileURLToPath } from 'url';
import SwissEph from 'swisseph-wasm';
import {
  ELEMENTS,
  MODALITIES,
  ZODIAC_SIGNS,
  CELESTIAL_BODIES,
  CHART_ANGLES,
  ASPECT_DEFINITIONS,
  HOUSE_DESCRIPTIONS_VI
} from './constants.vi.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Singleton instance của Swiss Ephemeris WASM
let sweInstance = null;
let sweInitPromise = null;

/**
 * Khởi tạo Swiss Ephemeris (chỉ nạp WASM 1 lần và tái sử dụng lâu dài)
 */
export async function getSwissEph() {
  if (sweInstance) return sweInstance;
  if (!sweInitPromise) {
    sweInitPromise = (async () => {
      const swe = new SwissEph();
      // Đảm bảo tìm thấy file swisseph.data khi chạy từ bất kỳ thư mục nào
      const originalCwd = process.cwd();
      const wasmDir = path.resolve(__dirname, '../../node_modules/swisseph-wasm/wsam');
      try {
        await swe.initSwissEph();
      } catch (err) {
        process.chdir(wasmDir);
        try {
          await swe.initSwissEph();
        } finally {
          process.chdir(originalCwd);
        }
      }
      sweInstance = swe;
      return sweInstance;
    })();
  }
  return sweInitPromise;
}

/**
 * Chuẩn hóa góc về khoảng [0, 360)
 */
export function normalizeDegree(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Chuyển đổi tọa độ thập phân (0-360°) sang Cung Hoàng Đạo + Độ, Phút, Giây
 * Giống định dạng chuẩn của Astrodienst (VD: "21 Ari 33'57"" và bản Tiếng Việt "21° Bạch Dương 33'57"")
 */
export function formatZodiacPosition(longitude, motionFlag = '') {
  const normLon = normalizeDegree(longitude);
  const signIndex = Math.floor(normLon / 30);
  const sign = ZODIAC_SIGNS[signIndex];
  const degInSignFloat = normLon - signIndex * 30;

  let totalArcSeconds = Math.round(degInSignFloat * 3600);
  let degree = Math.floor(totalArcSeconds / 3600);
  let rem = totalArcSeconds % 3600;
  let minute = Math.floor(rem / 60);
  let second = rem % 60;

  if (degree >= 30) {
    degree = 29;
    minute = 59;
    second = 59;
  }

  const degStr = String(degree).padStart(2, ' ');
  const minStr = String(minute).padStart(2, ' ');
  const secStr = String(second).padStart(2, ' ');
  const suffix = motionFlag ? `${motionFlag}` : '';

  // Làm tròn đến phút (dùng cho đỉnh nhà phụ 2, 3, 11, 12 giống astro.com: "22 Sco 18'")
  const totalRoundedMinutes = Math.round(degInSignFloat * 60);
  const shortDeg = Math.min(29, Math.floor(totalRoundedMinutes / 60));
  const shortMin = totalRoundedMinutes % 60;

  return {
    longitude: Number(normLon.toFixed(6)),
    signIndex,
    signId: sign.id,
    signNameVi: sign.nameVi,
    signNameEn: sign.nameEn,
    signAbbr: sign.abbr,
    signAbbrVi: sign.abbrVi,
    signSymbol: sign.symbol,
    element: ELEMENTS[sign.element],
    modality: MODALITIES[sign.modality],
    degree,
    minute,
    second,
    degreeInSign: Number(degInSignFloat.toFixed(6)),
    // Định dạng giống hệt bảng góc trái dưới của astro.com: "21 Ari 33'57"r"
    formattedAstroEn: `${degStr} ${sign.abbr} ${minStr}'${secStr}"${suffix}`.trim(),
    formattedShortAstroEn: `${String(shortDeg).padStart(2, ' ')} ${sign.abbr} ${String(shortMin).padStart(2, ' ')}'`.trim(),
    // Định dạng Tiếng Việt đầy đủ: "21° Bạch Dương 33'57" (r)"
    formattedVi: `${degree}° ${sign.nameVi} ${String(minute).padStart(2, '0')}'${String(second).padStart(2, '0')}"${motionFlag ? ` (${motionFlag})` : ''}`,
    // Định dạng ngắn làm tròn phút cho đỉnh nhà: "22° Bọ Cạp 18'"
    formattedShortVi: `${shortDeg}° ${sign.nameVi} ${String(shortMin).padStart(2, '0')}'`
  };
}

/**
 * Định dạng Giờ Sao (Sidereal Time) từ số giờ thập phân sang HH:MM:SS (VD: "7:29:54")
 */
export function formatHMS(hoursFloat) {
  const normHours = ((hoursFloat % 24) + 24) % 24;
  const totalSeconds = Math.round(normHours * 3600);
  const h = Math.floor(totalSeconds / 3600) % 24;
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Định dạng tọa độ địa lý theo chuẩn Chiêm tinh (VD: 107e48, 11n32)
 */
export function formatGeoCoordinates(latitude, longitude) {
  const lonDir = longitude >= 0 ? 'e' : 'w';
  const latDir = latitude >= 0 ? 'n' : 's';
  const absLon = Math.abs(longitude);
  const absLat = Math.abs(latitude);

  const lonDeg = Math.floor(absLon);
  const lonMin = Math.round((absLon - lonDeg) * 60);
  const latDeg = Math.floor(absLat);
  const latMin = Math.round((absLat - latDeg) * 60);

  return {
    astroFormat: `${lonDeg}${lonDir}${String(lonMin).padStart(2, '0')}, ${latDeg}${latDir}${String(latMin).padStart(2, '0')}`,
    viFormat: `${lonDeg}°${String(lonMin).padStart(2, '0')}' ${longitude >= 0 ? 'Đông' : 'Tây'}, ${latDeg}°${String(latMin).padStart(2, '0')}' ${latitude >= 0 ? 'Bắc' : 'Nam'}`
  };
}

/**
 * Gọi hàm C swe_calc_ut trực tiếp qua WebAssembly memory để lấy đủ 6 thông số:
 * [longitude, latitude, distance, longitudeSpeed, latitudeSpeed, distanceSpeed]
 */
function calcBodyUT(swe, julianDayUT, bodyId) {
  const M = swe.SweModule;
  const xxPtr = M._malloc(6 * Float64Array.BYTES_PER_ELEMENT);
  const serrPtr = M._malloc(256);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED;

  try {
    const ret = M.ccall(
      'swe_calc_ut',
      'number',
      ['number', 'number', 'number', 'pointer', 'pointer'],
      [julianDayUT, bodyId, flags, xxPtr, serrPtr]
    );

    // Nếu thiếu file phụ trợ cho tiểu hành tinh thì fallback sang Moshier ephemeris
    if (ret < 0) {
      M.ccall(
        'swe_calc_ut',
        'number',
        ['number', 'number', 'number', 'pointer', 'pointer'],
        [julianDayUT, bodyId, swe.SEFLG_MOSEPH | swe.SEFLG_SPEED, xxPtr, serrPtr]
      );
    }

    const view = new Float64Array(M.HEAPF64.buffer, xxPtr, 6);
    const values = Array.from(view);
    return {
      longitude: values[0],
      latitude: values[1],
      distance: values[2],
      longitudeSpeed: values[3],
      latitudeSpeed: values[4],
      distanceSpeed: values[5]
    };
  } finally {
    M._free(xxPtr);
    M._free(serrPtr);
  }
}

/**
 * Gọi hàm C swe_houses trực tiếp qua WebAssembly memory để tính 12 Đỉnh Nhà Placidus ('P') và các trục AC, MC, ARMC, Vertex
 */
function calcPlacidusHousesUT(swe, julianDayUT, latitude, longitude, houseSystemChar = 'P') {
  const M = swe.SweModule;
  const cuspsPtr = M._malloc(13 * Float64Array.BYTES_PER_ELEMENT);
  const ascmcPtr = M._malloc(10 * Float64Array.BYTES_PER_ELEMENT);
  const hsysCode = houseSystemChar.charCodeAt(0);

  try {
    M.ccall(
      'swe_houses',
      'number',
      ['number', 'number', 'number', 'number', 'pointer', 'pointer'],
      [julianDayUT, latitude, longitude, hsysCode, cuspsPtr, ascmcPtr]
    );

    const cuspsArr = Array.from(new Float64Array(M.HEAPF64.buffer, cuspsPtr, 13));
    const ascmcArr = Array.from(new Float64Array(M.HEAPF64.buffer, ascmcPtr, 10));

    return {
      // cusps[1..12] là kinh độ hoàng đạo của đỉnh nhà 1 đến nhà 12
      cusps: cuspsArr.slice(1, 13),
      ascendant: ascmcArr[0],
      mc: ascmcArr[1],
      armc: ascmcArr[2],
      vertex: ascmcArr[3],
      equatorialAscendant: ascmcArr[4]
    };
  } finally {
    M._free(cuspsPtr);
    M._free(ascmcPtr);
  }
}

/**
 * Xác định hành tinh nằm ở Nhà nào (1 - 12) dựa trên kinh độ đỉnh 12 nhà Placidus
 */
export function findHouseForLongitude(longitude, houseCusps) {
  const lon = normalizeDegree(longitude);
  for (let i = 0; i < 12; i++) {
    const start = normalizeDegree(houseCusps[i]);
    const end = normalizeDegree(houseCusps[(i + 1) % 12]);
    if (start < end) {
      if (lon >= start && lon < end) return i + 1;
    } else {
      // Qua mốc 360° -> 0° Bạch Dương
      if (lon >= start || lon < end) return i + 1;
    }
  }
  return 1;
}

/**
 * Tính khoảng cách góc ngắn nhất [0, 180] giữa 2 kinh độ
 */
function shortestAngularDistance(lon1, lon2) {
  const diff = Math.abs(normalizeDegree(lon1) - normalizeDegree(lon2)) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Tính toán danh sách Góc hợp (Aspects) và Ma trận Tam giác Góc hợp (Aspect Grid)
 * bao gồm trạng thái Applying ('A' - Đang tiến tới) / Separating ('S' - Đang tách ra)
 */
export function calculateAspects(pointsForAspects, includeMinorAspects = true) {
  const aspectsList = [];
  const aspectMatrix = {};

  // Khởi tạo ma trận rỗng
  for (const p of pointsForAspects) {
    aspectMatrix[p.id] = {};
  }

  const dtDays = 1 / 1440; // Bước nhảy 1 phút để xét Applying (A) hay Separating (S)

  for (let i = 0; i < pointsForAspects.length; i++) {
    for (let j = i + 1; j < pointsForAspects.length; j++) {
      const p1 = pointsForAspects[i];
      const p2 = pointsForAspects[j];

      const currentDist = shortestAngularDistance(p1.longitude, p2.longitude);
      const futureLon1 = p1.longitude + (p1.longitudeSpeed || 0) * dtDays;
      const futureLon2 = p2.longitude + (p2.longitudeSpeed || 0) * dtDays;
      const futureDist = shortestAngularDistance(futureLon1, futureLon2);

      for (const asp of ASPECT_DEFINITIONS) {
        if (!includeMinorAspects && !asp.isMajor) continue;

        const isPointInvolved =
          p1.category === 'angle' ||
          p2.category === 'angle' ||
          p1.category === 'point' ||
          p2.category === 'point' ||
          p1.category === 'asteroid' ||
          p2.category === 'asteroid';

        const baseMaxOrb = isPointInvolved ? asp.pointOrb : asp.defaultOrb;
        const bonusOrb = Math.max(p1.orbBonus || 0, p2.orbBonus || 0);
        const maxAllowedOrb = Math.max(1.5, baseMaxOrb + (asp.isMajor ? bonusOrb : 0));

        const currentOrb = Math.abs(currentDist - asp.angle);
        if (currentOrb <= maxAllowedOrb) {
          const futureOrb = Math.abs(futureDist - asp.angle);
          const isApplying = futureOrb < currentOrb;
          const stateCode = isApplying ? 'A' : 'S';
          const stateVi = isApplying ? 'Đang tiến tới (Applying)' : 'Đang tách ra (Separating)';

          // Giá trị số nguyên hiển thị trong ô tam giác giống astro.com
          const signedDiff = currentDist - asp.angle;
          const rawGridInt = Math.round(signedDiff);
          const astroGridOrbInt = Object.is(rawGridInt, -0) ? 0 : rawGridInt;

          const totalOrbMinutes = Math.round(currentOrb * 60);
          const orbDeg = Math.floor(totalOrbMinutes / 60);
          const orbMin = totalOrbMinutes % 60;

          const aspectRecord = {
            point1: {
              id: p1.id,
              nameVi: p1.nameVi,
              symbol: p1.symbol,
              longitude: p1.longitude,
              signNameVi: p1.signNameVi,
              house: p1.house
            },
            point2: {
              id: p2.id,
              nameVi: p2.nameVi,
              symbol: p2.symbol,
              longitude: p2.longitude,
              signNameVi: p2.signNameVi,
              house: p2.house
            },
            aspectId: asp.id,
            aspectNameVi: asp.nameVi,
            aspectNameEn: asp.nameEn,
            symbol: asp.symbol,
            exactAngle: asp.angle,
            actualAngle: Number(currentDist.toFixed(4)),
            orb: Number(currentOrb.toFixed(4)),
            orbFormatted: `${orbDeg}°${String(orbMin).padStart(2, '0')}'`,
            astroGridValue: astroGridOrbInt,
            stateCode, // 'A' hoặc 'S'
            stateVi,
            isMajor: asp.isMajor,
            nature: asp.nature,
            color: asp.color,
            // Chuỗi tóm tắt Tiếng Việt
            summaryVi: `${p1.nameVi} (${p1.symbol}) ${asp.nameVi} ${p2.nameVi} (${p2.symbol}) [Sai số: ${orbDeg}°${String(orbMin).padStart(2, '0')}' - ${stateCode}]`
          };

          aspectsList.push(aspectRecord);
          aspectMatrix[p2.id][p1.id] = {
            symbol: asp.symbol,
            aspectId: asp.id,
            aspectNameVi: asp.nameVi,
            orb: Number(currentOrb.toFixed(2)),
            gridOrb: astroGridOrbInt,
            state: stateCode,
            color: asp.color
          };
          break;
        }
      }
    }
  }

  return { aspectsList, aspectMatrix };
}

/**
 * Xây dựng Bảng Ma trận Nguyên tố (Lửa, Đất, Khí, Nước) x Phẩm chất (Thống lĩnh, Kiên định, Linh hoạt)
 * Giống bảng 4x3 ở góc dưới bên phải của ảnh mẫu Astrodienst
 */
export function buildElementModalityTable(planets, angles) {
  const grid = {
    F: { C: [], F: [], M: [], total: 0, nameVi: ELEMENTS.F.nameVi },
    E: { C: [], F: [], M: [], total: 0, nameVi: ELEMENTS.E.nameVi },
    A: { C: [], F: [], M: [], total: 0, nameVi: ELEMENTS.A.nameVi },
    W: { C: [], F: [], M: [], total: 0, nameVi: ELEMENTS.W.nameVi }
  };

  const modalityTotals = {
    C: { count: 0, nameVi: MODALITIES.C.nameVi, items: [] },
    F: { count: 0, nameVi: MODALITIES.F.nameVi, items: [] },
    M: { count: 0, nameVi: MODALITIES.M.nameVi, items: [] }
  };

  // Astrodienst đưa 10 hành tinh + Chiron + True Node + AC + MC vào bảng 4x3
  const itemsToClassify = [
    ...planets,
    angles.AC,
    angles.MC
  ];

  for (const item of itemsToClassify) {
    if (!item || !item.element || !item.modality) continue;
    const elCode = item.element.code;
    const modCode = item.modality.code;

    const entry = {
      id: item.id,
      nameVi: item.shortNameVi || item.nameVi,
      symbol: item.symbol,
      signNameVi: item.signNameVi
    };

    grid[elCode][modCode].push(entry);
    grid[elCode].total += 1;

    modalityTotals[modCode].count += 1;
    modalityTotals[modCode].items.push(entry);
  }

  return {
    grid,
    elementSummaryVi: {
      fire: { nameVi: 'Lửa (Fire)', count: grid.F.total },
      earth: { nameVi: 'Đất (Earth)', count: grid.E.total },
      air: { nameVi: 'Khí (Air)', count: grid.A.total },
      water: { nameVi: 'Nước (Water)', count: grid.W.total }
    },
    modalitySummaryVi: {
      cardinal: { nameVi: 'Thống lĩnh (Cardinal)', count: modalityTotals.C.count },
      fixed: { nameVi: 'Kiên định (Fixed)', count: modalityTotals.F.count },
      mutable: { nameVi: 'Linh hoạt (Mutable)', count: modalityTotals.M.count }
    }
  };
}

/**
 * Hàm chính: Tính toán toàn bộ dữ liệu Bản đồ sao (Natal Chart) hoặc Transit hiện tại
 * theo hệ Tropical Western Astrology & Hệ nhà Placidus
 *
 * @param {Object} options
 * @param {string} [options.name] - Họ và tên
 * @param {string} [options.gender] - Giới tính ('male' | 'female' | 'other')
 * @param {string} [options.placeName] - Tên nơi sinh (VD: 'Bảo Lộc, Việt Nam')
 * @param {number} options.year - Năm dương lịch (VD: 1993)
 * @param {number} options.month - Tháng dương lịch (1 - 12)
 * @param {number} options.day - Ngày dương lịch (1 - 31)
 * @param {number} options.hour - Giờ địa phương (0 - 23, VD: 18 cho 6:00 PM)
 * @param {number} [options.minute=0] - Phút (0 - 59)
 * @param {number} [options.second=0] - Giây (0 - 59)
 * @param {number} [options.timezone=7] - Múi giờ so với UTC (Việt Nam = +7)
 * @param {number} options.latitude - Vĩ độ (Bắc +, Nam -, VD: Bảo Lộc = 11.533333 tức 11°32'N)
 * @param {number} options.longitude - Kinh độ (Đông +, Tây -, VD: Bảo Lộc = 107.800000 tức 107°48'E)
 * @param {boolean} [options.includeMinorAspects=true] - Có tính các góc phụ (30°, 45°, 72°, 135°, 144°, 150°) hay không
 */
export async function calculateAstrologyChart(options = {}) {
  const swe = await getSwissEph();

  const now = new Date();
  const year = options.year ?? now.getUTCFullYear();
  const month = options.month ?? (now.getUTCMonth() + 1);
  const day = options.day ?? now.getUTCDate();
  const timezone = options.timezone ?? 7;

  // Nếu không truyền giờ thì mặc định lấy giờ hiện tại theo timezone
  let hour = options.hour;
  let minute = options.minute ?? 0;
  let second = options.second ?? 0;

  if (hour === undefined) {
    const localNow = new Date(now.getTime() + timezone * 3600 * 1000);
    hour = localNow.getUTCHours();
    minute = localNow.getUTCMinutes();
    second = localNow.getUTCSeconds();
  }

  // Mặc định tọa độ TP.HCM / Việt Nam nếu không truyền
  const latitude = options.latitude ?? 10.7769;
  const longitude = options.longitude ?? 106.7009;
  const includeMinorAspects = options.includeMinorAspects ?? true;

  // 1. Đổi giờ địa phương sang Universal Time (UTC) và Julian Day (JD_UT)
  const localDecimalHour = hour + minute / 60 + second / 3600;
  const utDecimalHour = localDecimalHour - timezone;
  const julianDayUT = swe.julday(year, month, day, utDecimalHour);

  // Lấy ngày giờ UTC chuẩn hóa từ julianDayUT
  const utcDateObj = swe.revjul(julianDayUT, swe.SE_GREG_CAL);
  const utHourNorm = ((utDecimalHour % 24) + 24) % 24;
  const utH = Math.floor(utHourNorm);
  const utM = Math.floor((utHourNorm - utH) * 60);
  const utS = Math.round(((utHourNorm - utH) * 60 - utM) * 60);

  // 2. Tính 12 Nhà theo phương pháp Placidus ('P') + các điểm AC, MC, ARMC
  const houseData = calcPlacidusHousesUT(swe, julianDayUT, latitude, longitude, 'P');

  // Giờ sao địa phương (Local Sidereal Time) chính là ARMC / 15 (giống dòng Sid. Time trên astro.com)
  const localSiderealTimeHours = houseData.armc / 15;
  const siderealTimeFormatted = formatHMS(localSiderealTimeHours);

  // 3. Tính 4 Trục Góc chính (AC, IC, DC, MC)
  const acPos = formatZodiacPosition(houseData.ascendant);
  const mcPos = formatZodiacPosition(houseData.mc);
  const dcPos = formatZodiacPosition(houseData.ascendant + 180);
  const icPos = formatZodiacPosition(houseData.mc + 180);

  const angles = {
    AC: {
      ...CHART_ANGLES[0],
      ...acPos,
      longitudeSpeed: 360, // Tốc độ quay biểu kiến hàng ngày của trục
      category: 'angle',
      orbBonus: 0
    },
    IC: {
      ...CHART_ANGLES[1],
      ...icPos,
      longitudeSpeed: 360,
      category: 'angle',
      orbBonus: 0
    },
    DC: {
      ...CHART_ANGLES[2],
      ...dcPos,
      longitudeSpeed: 360,
      category: 'angle',
      orbBonus: 0
    },
    MC: {
      ...CHART_ANGLES[3],
      ...mcPos,
      longitudeSpeed: 360,
      category: 'angle',
      orbBonus: 0
    }
  };

  // 4. Danh sách 12 Đỉnh Nhà Placidus
  const houses = houseData.cusps.map((cuspLon, idx) => {
    const houseNumber = idx + 1;
    const pos = formatZodiacPosition(cuspLon);
    let label = `Nhà ${houseNumber}`;
    if (houseNumber === 1) label = 'AC (Đỉnh Nhà 1 - Cung Mọc)';
    if (houseNumber === 4) label = 'IC (Đỉnh Nhà 4 - Thiên Đế)';
    if (houseNumber === 7) label = 'DC (Đỉnh Nhà 7 - Cung Lặn)';
    if (houseNumber === 10) label = 'MC (Đỉnh Nhà 10 - Thiên Đỉnh)';

    return {
      house: houseNumber,
      labelVi: label,
      descriptionVi: HOUSE_DESCRIPTIONS_VI[houseNumber],
      ...pos
    };
  });

  // 5. Tính tọa độ 12 Hành tinh & Điểm chiêm tinh như trong ảnh mẫu
  const bodyCodeMap = {
    Sun: swe.SE_SUN,
    Moon: swe.SE_MOON,
    Mercury: swe.SE_MERCURY,
    Venus: swe.SE_VENUS,
    Mars: swe.SE_MARS,
    Jupiter: swe.SE_JUPITER,
    Saturn: swe.SE_SATURN,
    Uranus: swe.SE_URANUS,
    Neptune: swe.SE_NEPTUNE,
    Pluto: swe.SE_PLUTO,
    TrueNode: swe.SE_TRUE_NODE,
    Chiron: swe.SE_CHIRON
  };

  const planets = CELESTIAL_BODIES.map((bodyMeta) => {
    const sweCode = bodyCodeMap[bodyMeta.id];
    const raw = calcBodyUT(swe, julianDayUT, sweCode);
    const isRetrograde = raw.longitudeSpeed < 0;

    // Trên astro.com: các hành tinh nghịch hành ghi 'r', riêng True Node khi thuận hành ghi 'd'
    let motionFlag = '';
    if (bodyMeta.id === 'TrueNode') {
      motionFlag = isRetrograde ? 'r' : 'd';
    } else if (isRetrograde) {
      motionFlag = 'r';
    }

    const pos = formatZodiacPosition(raw.longitude, motionFlag);
    const houseNumber = findHouseForLongitude(raw.longitude, houseData.cusps);

    return {
      id: bodyMeta.id,
      nameVi: bodyMeta.nameVi,
      shortNameVi: bodyMeta.shortNameVi || bodyMeta.nameVi,
      nameEn: bodyMeta.nameEn,
      symbol: bodyMeta.symbol,
      category: bodyMeta.category,
      orbBonus: bodyMeta.orbBonus,
      ...pos,
      latitude: Number(raw.latitude.toFixed(6)),
      distanceAU: Number(raw.distance.toFixed(6)),
      longitudeSpeed: Number(raw.longitudeSpeed.toFixed(6)),
      isRetrograde,
      motionFlag,
      motionStatusVi: isRetrograde ? 'Nghịch hành (Retrograde)' : 'Thuận hành (Direct)',
      house: houseNumber,
      houseNameVi: `Nhà ${houseNumber}`
    };
  });

  // 6. Tính Ma trận Góc hợp (Aspects) giữa 12 hành tinh/điểm + AC + MC (đúng thứ tự cột của astro.com)
  const pointsForAspects = [
    ...planets,
    angles.AC,
    angles.MC
  ];
  const { aspectsList, aspectMatrix } = calculateAspects(pointsForAspects, includeMinorAspects);

  // 7. Tính Bảng 4x3 Nguyên tố & Phẩm chất (góc dưới bên phải)
  const elementModality = buildElementModalityTable(planets, angles);

  // 8. Tổng hợp Metadata Tiếng Việt giống phần Header của ảnh mẫu
  const sunPlanet = planets.find((p) => p.id === 'Sun');
  const moonPlanet = planets.find((p) => p.id === 'Moon');
  const geoFormatted = formatGeoCoordinates(latitude, longitude);

  return {
    metadata: {
      name: options.name || 'Khách',
      gender: options.gender || null,
      placeName: options.placeName || 'Việt Nam',
      method: 'Tropical Western Astrology / Hệ nhà Placidus',
      zodiacSystem: 'Tropical (Hoàng Đạo Nhiệt Đới - Phương Tây)',
      houseSystem: 'Placidus',
      localDateTime: {
        year,
        month,
        day,
        hour,
        minute,
        second,
        timezone,
        formattedVi: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')} (GMT${timezone >= 0 ? '+' : ''}${timezone})`
      },
      universalTime: {
        year: utcDateObj.year,
        month: utcDateObj.month,
        day: utcDateObj.day,
        hour: utH,
        minute: utM,
        second: utS,
        formatted: `${String(utH).padStart(2, '0')}:${String(utM).padStart(2, '0')}`
      },
      siderealTime: siderealTimeFormatted,
      julianDayUT: Number(julianDayUT.toFixed(6)),
      coordinates: {
        latitude,
        longitude,
        astroFormat: geoFormatted.astroFormat,
        viFormat: geoFormatted.viFormat
      },
      summaryVi: {
        sunSignVi: sunPlanet.signNameVi,
        sunSignEn: sunPlanet.signNameEn,
        moonSignVi: moonPlanet.signNameVi,
        moonSignEn: moonPlanet.signNameEn,
        ascendantSignVi: angles.AC.signNameVi,
        ascendantSignEn: angles.AC.signNameEn,
        mcSignVi: angles.MC.signNameVi,
        mcSignEn: angles.MC.signNameEn
      }
    },
    planets,
    angles,
    houses,
    aspects: aspectsList,
    aspectMatrix,
    elementModality
  };
}

/**
 * Hàm tiện ích lấy nhanh tọa độ các hành tinh hiện tại (Current Planetary Transits)
 */
export async function getCurrentPlanetaryPositions(options = {}) {
  const now = new Date();
  const timezone = options.timezone ?? 7; // Mặc định giờ Việt Nam (GMT+7)
  const localTime = new Date(now.getTime() + timezone * 3600 * 1000);

  return calculateAstrologyChart({
    name: options.name || 'Bầu trời hiện tại (Current Transits)',
    placeName: options.placeName || 'Việt Nam',
    year: localTime.getUTCFullYear(),
    month: localTime.getUTCMonth() + 1,
    day: localTime.getUTCDate(),
    hour: localTime.getUTCHours(),
    minute: localTime.getUTCMinutes(),
    second: localTime.getUTCSeconds(),
    timezone,
    latitude: options.latitude ?? 10.7769,
    longitude: options.longitude ?? 106.7009,
    includeMinorAspects: options.includeMinorAspects ?? true
  });
}

// Cache dữ liệu lịch nghịch hành theo ngày để phản hồi tức thời
let retroCache = { key: null, data: null };

/**
 * Tính toán danh sách các Hành Tinh Nghịch Hành (Planets in Retrograde):
 * - Đang nghịch hành (Current Retrogrades)
 * - Sắp nghịch hành trong 6 tháng tới (Upcoming Retrogrades in 6 Months)
 * - Lịch trình nghịch hành 12 tháng kế tiếp (Retrograde Timeline: 12 Months)
 */
export async function getRetrogradeTimelineData(options = {}) {
  const swe = await getSwissEph();
  const timezone = options.timezone ?? 7;
  const now = options.referenceDate ? new Date(options.referenceDate) : new Date();

  const localNow = new Date(now.getTime() + timezone * 3600 * 1000);
  const curYear = localNow.getUTCFullYear();
  const curMonth = localNow.getUTCMonth() + 1;
  const curDay = localNow.getUTCDate();

  const cacheKey = `${curYear}-${curMonth}-${curDay}-tz${timezone}`;
  if (!options.referenceDate && retroCache.key === cacheKey && retroCache.data) {
    return retroCache.data;
  }

  const nowJd = swe.julday(
    now.getUTCFullYear(),
    now.getUTCMonth() + 1,
    now.getUTCDate(),
    now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600
  );

  // Khung 12 tháng: từ đầu tháng hiện tại đến cuối tháng thứ 12 kế tiếp (theo giờ địa phương)
  const timelineStartLocal = Date.UTC(curYear, curMonth - 1, 1, 0, 0, 0);
  const timelineEndLocal = Date.UTC(curYear, curMonth - 1 + 12, 1, 0, 0, 0); // đầu tháng thứ 13
  const timelineStartUtcMs = timelineStartLocal - timezone * 3600 * 1000;
  const timelineEndUtcMs = timelineEndLocal - timezone * 3600 * 1000;

  const jdFromUtcMs = (ms) => {
    const d = new Date(ms);
    return swe.julday(
      d.getUTCFullYear(),
      d.getUTCMonth() + 1,
      d.getUTCDate(),
      d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600
    );
  };
  const utcMsFromJd = (jd) => (jd - 2440587.5) * 86400000;

  const timelineStartJd = jdFromUtcMs(timelineStartUtcMs);
  const timelineEndJd = jdFromUtcMs(timelineEndUtcMs);
  const sixMonthsEndJd = nowJd + 183;

  // Quét rộng hơn 220 ngày trước và sau để lấy trọn vẹn ngày bắt đầu/kết thúc thật sự của các kỳ nghịch hành kéo dài (hành tinh vòng ngoài)
  const scanStartJd = Math.min(timelineStartJd, nowJd) - 220;
  const scanEndJd = Math.max(timelineEndJd, sixMonthsEndJd) + 220;

  // Danh sách 9 thiên thể có chu kỳ nghịch hành trên Timeline (giống bố cục chuẩn chiêm tinh)
  const RETRO_BODIES = [
    { id: 'Mercury', nameVi: 'Sao Thủy', nameEn: 'Mercury', symbol: '☿', sweCode: swe.SE_MERCURY },
    { id: 'Venus',   nameVi: 'Sao Kim',   nameEn: 'Venus',   symbol: '♀', sweCode: swe.SE_VENUS },
    { id: 'Mars',    nameVi: 'Sao Hỏa',   nameEn: 'Mars',    symbol: '♂', sweCode: swe.SE_MARS },
    { id: 'Jupiter', nameVi: 'Sao Mộc',   nameEn: 'Jupiter', symbol: '♃', sweCode: swe.SE_JUPITER },
    { id: 'Saturn',  nameVi: 'Sao Thổ',   nameEn: 'Saturn',  symbol: '♄', sweCode: swe.SE_SATURN },
    { id: 'Chiron',  nameVi: 'Chiron',    nameEn: 'Chiron',  symbol: '⚷', sweCode: swe.SE_CHIRON },
    { id: 'Uranus',  nameVi: 'Thiên Vương', nameEn: 'Uranus', symbol: '♅', sweCode: swe.SE_URANUS },
    { id: 'Neptune', nameVi: 'Hải Vương', nameEn: 'Neptune', symbol: '♆', sweCode: swe.SE_NEPTUNE },
    { id: 'Pluto',   nameVi: 'Diêm Vương', nameEn: 'Pluto',  symbol: '♇', sweCode: swe.SE_PLUTO }
  ];

  // Tìm nghiệm chính xác thời điểm tốc độ kinh độ đổi dấu (Station Retrograde / Station Direct) bằng chia đôi
  const refineStationJd = (sweCode, jd1, jd2) => {
    let a = jd1;
    let b = jd2;
    let speedA = calcBodyUT(swe, a, sweCode).longitudeSpeed;
    for (let iter = 0; iter < 18; iter++) {
      const mid = 0.5 * (a + b);
      const speedMid = calcBodyUT(swe, mid, sweCode).longitudeSpeed;
      if ((speedA < 0) === (speedMid < 0)) {
        a = mid;
        speedA = speedMid;
      } else {
        b = mid;
      }
    }
    return 0.5 * (a + b);
  };

  const formatLocalDateInfo = (jd) => {
    const utcMs = utcMsFromJd(jd);
    const localDate = new Date(utcMs + timezone * 3600 * 1000);
    const y = localDate.getUTCFullYear();
    const m = localDate.getUTCMonth() + 1;
    const d = localDate.getUTCDate();
    return {
      iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      year: y,
      month: m,
      day: d,
      formattedVi: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      shortVi: `${String(d).padStart(2, '0')} Thg ${m}, ${y}`
    };
  };

  const allIntervals = [];
  const stepDays = 2; // bước quét 2 ngày là đủ mịn vì kỳ nghịch hành ngắn nhất (Sao Thủy) kéo dài ~21 ngày

  for (const body of RETRO_BODIES) {
    let prevJd = scanStartJd;
    let prevRetro = calcBodyUT(swe, prevJd, body.sweCode).longitudeSpeed < 0;
    let currentStartJd = prevRetro ? prevJd : null;

    for (let jd = scanStartJd + stepDays; jd <= scanEndJd; jd += stepDays) {
      const isRetro = calcBodyUT(swe, jd, body.sweCode).longitudeSpeed < 0;
      if (!prevRetro && isRetro) {
        currentStartJd = refineStationJd(body.sweCode, prevJd, jd);
      } else if (prevRetro && !isRetro && currentStartJd !== null) {
        const endJd = refineStationJd(body.sweCode, prevJd, jd);
        allIntervals.push({ body, startJd: currentStartJd, endJd });
        currentStartJd = null;
      }
      prevJd = jd;
      prevRetro = isRetro;
    }
    if (currentStartJd !== null) {
      allIntervals.push({ body, startJd: currentStartJd, endJd: scanEndJd });
    }
  }

  const decorateInterval = ({ body, startJd, endJd }) => {
    const startRaw = calcBodyUT(swe, startJd, body.sweCode);
    const endRaw = calcBodyUT(swe, endJd, body.sweCode);
    const startPos = formatZodiacPosition(startRaw.longitude, 'r');
    const endPos = formatZodiacPosition(endRaw.longitude, '');
    const startDate = formatLocalDateInfo(startJd);
    const endDate = formatLocalDateInfo(endJd);
    const durationDays = Math.max(1, Math.round(endJd - startJd));
    const isCurrent = nowJd >= startJd && nowJd <= endJd;
    const daysRemaining = isCurrent ? Math.max(0, Math.ceil(endJd - nowJd)) : null;
    const daysUntilStart = !isCurrent && startJd > nowJd ? Math.max(1, Math.ceil(startJd - nowJd)) : null;

    // Tỷ lệ vị trí thanh trên khung 12 tháng [0..100%]
    const clampedStartJd = Math.max(timelineStartJd, Math.min(timelineEndJd, startJd));
    const clampedEndJd = Math.max(timelineStartJd, Math.min(timelineEndJd, endJd));
    const totalTimelineJd = timelineEndJd - timelineStartJd;
    const leftPct = Number((((clampedStartJd - timelineStartJd) / totalTimelineJd) * 100).toFixed(3));
    const widthPct = Number((((clampedEndJd - clampedStartJd) / totalTimelineJd) * 100).toFixed(3));

    const signRangeVi =
      startPos.signNameVi === endPos.signNameVi
        ? `${startPos.degree}° → ${endPos.degree}° ${startPos.signNameVi}`
        : `${startPos.degree}° ${startPos.signNameVi} → ${endPos.degree}° ${endPos.signNameVi}`;

    return {
      planetId: body.id,
      planetKey: body.id.toLowerCase(),
      nameVi: body.nameVi,
      nameEn: body.nameEn,
      symbol: body.symbol,
      startJd: Number(startJd.toFixed(4)),
      endJd: Number(endJd.toFixed(4)),
      startDate,
      endDate,
      durationDays,
      isCurrent,
      daysRemaining,
      daysUntilStart,
      startPos: {
        degree: startPos.degree,
        minute: startPos.minute,
        signNameVi: startPos.signNameVi,
        signSymbol: startPos.signSymbol,
        formattedShortVi: startPos.formattedShortVi
      },
      endPos: {
        degree: endPos.degree,
        minute: endPos.minute,
        signNameVi: endPos.signNameVi,
        signSymbol: endPos.signSymbol,
        formattedShortVi: endPos.formattedShortVi
      },
      signRangeVi,
      timelineBar: {
        leftPct,
        widthPct,
        clippedStart: startJd < timelineStartJd,
        clippedEnd: endJd > timelineEndJd
      }
    };
  };

  const decorated = allIntervals.map(decorateInterval);

  // 1. Đang nghịch hành ngay lúc này
  const currentRetrogrades = decorated
    .filter((it) => it.isCurrent)
    .sort((a, b) => a.endJd - b.endJd);

  // 2. Sắp nghịch hành trong 6 tháng tới (bắt đầu sau thời điểm hiện tại và trong vòng 183 ngày)
  const upcomingRetrogrades = decorated
    .filter((it) => it.startJd > nowJd && it.startJd <= sixMonthsEndJd)
    .sort((a, b) => a.startJd - b.startJd);

  // 3. Danh sách 12 tháng hiển thị trên trục ngang
  const months = [];
  for (let i = 0; i < 12; i++) {
    const mDate = new Date(Date.UTC(curYear, curMonth - 1 + i, 1));
    const y = mDate.getUTCFullYear();
    const m = mDate.getUTCMonth() + 1;
    months.push({
      index: i,
      year: y,
      month: m,
      labelVi: `THG ${m}`,
      fullLabelVi: `Tháng ${m}/${y}`
    });
  }

  // 4. Dữ liệu từng hàng hành tinh trên Timeline 12 tháng
  const timelineRows = RETRO_BODIES.map((body) => {
    const periods = decorated.filter(
      (it) => it.planetId === body.id && it.endJd > timelineStartJd && it.startJd < timelineEndJd
    );
    return {
      planetId: body.id,
      planetKey: body.id.toLowerCase(),
      nameVi: body.nameVi,
      nameEn: body.nameEn,
      symbol: body.symbol,
      isCurrentlyRetrograde: currentRetrogrades.some((c) => c.planetId === body.id),
      periods
    };
  });

  const firstM = months[0];
  const lastM = months[months.length - 1];
  const todayProgressPct = Number(
    (Math.max(0, Math.min(1, (nowJd - timelineStartJd) / (timelineEndJd - timelineStartJd))) * 100).toFixed(3)
  );

  const result = {
    generatedAt: now.toISOString(),
    todayVi: `${String(curDay).padStart(2, '0')}/${String(curMonth).padStart(2, '0')}/${curYear}`,
    rangeTitleVi: `Tháng ${firstM.month}/${firstM.year} – Tháng ${lastM.month}/${lastM.year}`,
    todayProgressPct,
    months,
    currentRetrogrades,
    upcomingRetrogrades,
    timelineRows
  };

  if (!options.referenceDate) {
    retroCache = { key: cacheKey, data: result };
  }
  return result;
}

