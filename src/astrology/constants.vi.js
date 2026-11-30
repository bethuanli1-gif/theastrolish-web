/**
 * Từ điển hằng số Chiêm tinh học Phương Tây (Tropical Western Astrology - Placidus)
 * Phiên bản Tiếng Việt (chuẩn hóa theo bảng thông tin của Astrodienst / astro.com)
 */

export const ELEMENTS = {
  F: { code: 'F', key: 'fire', nameVi: 'Lửa', nameEn: 'Fire' },
  E: { code: 'E', key: 'earth', nameVi: 'Đất', nameEn: 'Earth' },
  A: { code: 'A', key: 'air', nameVi: 'Khí', nameEn: 'Air' },
  W: { code: 'W', key: 'water', nameVi: 'Nước', nameEn: 'Water' }
};

export const MODALITIES = {
  C: { code: 'C', key: 'cardinal', nameVi: 'Thống lĩnh (Cardinal)', shortVi: 'Thống lĩnh', nameEn: 'Cardinal' },
  F: { code: 'F', key: 'fixed', nameVi: 'Kiên định (Fixed)', shortVi: 'Kiên định', nameEn: 'Fixed' },
  M: { code: 'M', key: 'mutable', nameVi: 'Linh hoạt (Mutable)', shortVi: 'Linh hoạt', nameEn: 'Mutable' }
};

export const ZODIAC_SIGNS = [
  {
    index: 0,
    id: 'aries',
    abbr: 'Ari',
    abbrVi: 'BD',
    nameVi: 'Bạch Dương',
    nameEn: 'Aries',
    symbol: '♈',
    element: 'F',
    modality: 'C',
    startDegree: 0
  },
  {
    index: 1,
    id: 'taurus',
    abbr: 'Tau',
    abbrVi: 'KN',
    nameVi: 'Kim Ngưu',
    nameEn: 'Taurus',
    symbol: '♉',
    element: 'E',
    modality: 'F',
    startDegree: 30
  },
  {
    index: 2,
    id: 'gemini',
    abbr: 'Gem',
    abbrVi: 'STu',
    nameVi: 'Song Tử',
    nameEn: 'Gemini',
    symbol: '♊',
    element: 'A',
    modality: 'M',
    startDegree: 60
  },
  {
    index: 3,
    id: 'cancer',
    abbr: 'Can',
    abbrVi: 'CG',
    nameVi: 'Cự Giải',
    nameEn: 'Cancer',
    symbol: '♋',
    element: 'W',
    modality: 'C',
    startDegree: 90
  },
  {
    index: 4,
    id: 'leo',
    abbr: 'Leo',
    abbrVi: 'ST',
    nameVi: 'Sư Tử',
    nameEn: 'Leo',
    symbol: '♌',
    element: 'F',
    modality: 'F',
    startDegree: 120
  },
  {
    index: 5,
    id: 'virgo',
    abbr: 'Vir',
    abbrVi: 'XN',
    nameVi: 'Xử Nữ',
    nameEn: 'Virgo',
    symbol: '♍',
    element: 'E',
    modality: 'M',
    startDegree: 150
  },
  {
    index: 6,
    id: 'libra',
    abbr: 'Lib',
    abbrVi: 'TB',
    nameVi: 'Thiên Bình',
    nameEn: 'Libra',
    symbol: '♎',
    element: 'A',
    modality: 'C',
    startDegree: 180
  },
  {
    index: 7,
    id: 'scorpio',
    abbr: 'Sco',
    abbrVi: 'BC',
    nameVi: 'Bọ Cạp',
    altNameVi: 'Thiên Yết',
    nameEn: 'Scorpio',
    symbol: '♏',
    element: 'W',
    modality: 'F',
    startDegree: 210
  },
  {
    index: 8,
    id: 'sagittarius',
    abbr: 'Sag',
    abbrVi: 'NM',
    nameVi: 'Nhân Mã',
    nameEn: 'Sagittarius',
    symbol: '♐',
    element: 'F',
    modality: 'M',
    startDegree: 240
  },
  {
    index: 9,
    id: 'capricorn',
    abbr: 'Cap',
    abbrVi: 'MK',
    nameVi: 'Ma Kết',
    nameEn: 'Capricorn',
    symbol: '♑',
    element: 'E',
    modality: 'C',
    startDegree: 270
  },
  {
    index: 10,
    id: 'aquarius',
    abbr: 'Aqu',
    abbrVi: 'BB',
    nameVi: 'Bảo Bình',
    nameEn: 'Aquarius',
    symbol: '♒',
    element: 'A',
    modality: 'F',
    startDegree: 300
  },
  {
    index: 11,
    id: 'pisces',
    abbr: 'Pis',
    abbrVi: 'SN',
    nameVi: 'Song Ngư',
    nameEn: 'Pisces',
    symbol: '♓',
    element: 'W',
    modality: 'M',
    startDegree: 330
  }
];

export const CELESTIAL_BODIES = [
  { id: 'Sun', nameVi: 'Mặt Trời', nameEn: 'Sun', symbol: '☉', category: 'personal', orbBonus: 2 },
  { id: 'Moon', nameVi: 'Mặt Trăng', nameEn: 'Moon', symbol: '☽', category: 'personal', orbBonus: 2 },
  { id: 'Mercury', nameVi: 'Sao Thủy', nameEn: 'Mercury', symbol: '☿', category: 'personal', orbBonus: 0 },
  { id: 'Venus', nameVi: 'Sao Kim', nameEn: 'Venus', symbol: '♀', category: 'personal', orbBonus: 0 },
  { id: 'Mars', nameVi: 'Sao Hỏa', nameEn: 'Mars', symbol: '♂', category: 'personal', orbBonus: 0 },
  { id: 'Jupiter', nameVi: 'Sao Mộc', nameEn: 'Jupiter', symbol: '♃', category: 'social', orbBonus: 0 },
  { id: 'Saturn', nameVi: 'Sao Thổ', nameEn: 'Saturn', symbol: '♄', category: 'social', orbBonus: 0 },
  { id: 'Uranus', nameVi: 'Sao Thiên Vương', nameEn: 'Uranus', symbol: '♅', category: 'outer', orbBonus: 0 },
  { id: 'Neptune', nameVi: 'Sao Hải Vương', nameEn: 'Neptune', symbol: '♆', category: 'outer', orbBonus: 0 },
  { id: 'Pluto', nameVi: 'Sao Diêm Vương', nameEn: 'Pluto', symbol: '♇', category: 'outer', orbBonus: 0 },
  { id: 'TrueNode', nameVi: 'La Hầu (Bắc Giao Điểm Thực)', shortNameVi: 'La Hầu', nameEn: 'True Node', symbol: '☊', category: 'point', orbBonus: -2 },
  { id: 'Chiron', nameVi: 'Chiron', shortNameVi: 'Chiron', nameEn: 'Chiron', symbol: '⚷', category: 'asteroid', orbBonus: -2 }
];

export const CHART_ANGLES = [
  { id: 'AC', nameVi: 'Cung Mọc (AC)', shortNameVi: 'AC', nameEn: 'Ascendant', symbol: 'AC', house: 1 },
  { id: 'IC', nameVi: 'Thiên Đế (IC)', shortNameVi: 'IC', nameEn: 'Imum Coeli', symbol: 'IC', house: 4 },
  { id: 'DC', nameVi: 'Cung Lặn (DC)', shortNameVi: 'DC', nameEn: 'Descendant', symbol: 'DC', house: 7 },
  { id: 'MC', nameVi: 'Thiên Đỉnh (MC)', shortNameVi: 'MC', nameEn: 'Medium Coeli', symbol: 'MC', house: 10 }
];

/**
 * Các loại góc hợp (Aspects) theo tiêu chuẩn Astrodienst (Web Style)
 */
export const ASPECT_DEFINITIONS = [
  {
    id: 'conjunction',
    nameVi: 'Trùng tụ',
    nameEn: 'Conjunction',
    symbol: '☌',
    angle: 0,
    defaultOrb: 9,
    pointOrb: 8,
    isMajor: true,
    nature: 'neutral',
    color: '#e53935'
  },
  {
    id: 'opposition',
    nameVi: 'Xung đối',
    nameEn: 'Opposition',
    symbol: '☍',
    angle: 180,
    defaultOrb: 9,
    pointOrb: 8,
    isMajor: true,
    nature: 'challenging',
    color: '#e53935'
  },
  {
    id: 'trine',
    nameVi: 'Tam hợp',
    nameEn: 'Trine',
    symbol: '△',
    angle: 120,
    defaultOrb: 8,
    pointOrb: 8,
    isMajor: true,
    nature: 'harmonious',
    color: '#1e88e5'
  },
  {
    id: 'square',
    nameVi: 'Vuông góc',
    nameEn: 'Square',
    symbol: '□',
    angle: 90,
    defaultOrb: 8,
    pointOrb: 8,
    isMajor: true,
    nature: 'challenging',
    color: '#e53935'
  },
  {
    id: 'sextile',
    nameVi: 'Lục hợp',
    nameEn: 'Sextile',
    symbol: '⚹',
    angle: 60,
    defaultOrb: 6,
    pointOrb: 6,
    isMajor: true,
    nature: 'harmonious',
    color: '#1e88e5'
  },
  {
    id: 'quincunx',
    nameVi: 'Bất hợp (Ngũ lục phân)',
    shortNameVi: 'Bất hợp',
    nameEn: 'Quincunx',
    symbol: '⚻',
    angle: 150,
    defaultOrb: 3,
    pointOrb: 2.5,
    isMajor: false,
    nature: 'minor',
    color: '#43a047'
  },
  {
    id: 'semisextile',
    nameVi: 'Bán lục hợp',
    nameEn: 'Semi-sextile',
    symbol: '⚺',
    angle: 30,
    defaultOrb: 3,
    pointOrb: 2,
    isMajor: false,
    nature: 'minor',
    color: '#43a047'
  },
  {
    id: 'semisquare',
    nameVi: 'Bán vuông góc',
    nameEn: 'Semi-square',
    symbol: '∠',
    angle: 45,
    defaultOrb: 2,
    pointOrb: 2,
    isMajor: false,
    nature: 'challenging',
    color: '#e53935'
  },
  {
    id: 'sesquiquadrate',
    nameVi: 'Một rưỡi vuông góc',
    nameEn: 'Sesquiquadrate',
    symbol: '⚼',
    angle: 135,
    defaultOrb: 2,
    pointOrb: 2,
    isMajor: false,
    nature: 'challenging',
    color: '#e53935'
  },
  {
    id: 'quintile',
    nameVi: 'Ngũ phân',
    nameEn: 'Quintile',
    symbol: 'Q',
    angle: 72,
    defaultOrb: 2,
    pointOrb: 1.5,
    isMajor: false,
    nature: 'creative',
    color: '#1e88e5'
  },
  {
    id: 'biquintile',
    nameVi: 'Song ngũ phân',
    nameEn: 'Biquintile',
    symbol: 'bQ',
    angle: 144,
    defaultOrb: 2,
    pointOrb: 1.5,
    isMajor: false,
    nature: 'creative',
    color: '#1e88e5'
  }
];

export const HOUSE_DESCRIPTIONS_VI = {
  1: 'Nhà 1 (Bản ngã, ngoại hình, cách tiếp cận cuộc sống - Cung Mọc/AC)',
  2: 'Nhà 2 (Tài chính cá nhân, giá trị bản thân, tài sản)',
  3: 'Nhà 3 (Giao tiếp, tư duy, học tập ngắn hạn, anh chị em)',
  4: 'Nhà 4 (Gia đình, cội nguồn, nội tâm, nhà cửa - Thiên Đế/IC)',
  5: 'Nhà 5 (Sáng tạo, tình yêu lãng mạn, niềm vui, con cái)',
  6: 'Nhà 6 (Công việc hàng ngày, sức khỏe, thói quen, phụng sự)',
  7: 'Nhà 7 (Đối tác, hôn nhân, các mối quan hệ 1-1 - Cung Lặn/DC)',
  8: 'Nhà 8 (Sự chuyển hóa, tài sản chung, chiều sâu tâm lý, bí ẩn)',
  9: 'Nhà 9 (Triết lý, giáo dục đại học, du lịch xa, đức tin)',
  10: 'Nhà 10 (Sự nghiệp, danh tiếng, địa vị xã hội - Thiên Đỉnh/MC)',
  11: 'Nhà 11 (Cộng đồng, bạn bè, lý tưởng, ước mơ tương lai)',
  12: 'Nhà 12 (Tiềm thức, tâm linh, sự ẩn dật, nghiệp quả)'
};
