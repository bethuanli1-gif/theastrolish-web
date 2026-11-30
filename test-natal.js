import { calculateAstrologyChart, getCurrentPlanetaryPositions } from './src/astrology/calculator.js';

async function runTest() {
  console.log('================================================================================');
  console.log('1. KIỂM THỬ BẢN ĐỒ SAO GỐC (NATAL CHART) - ĐỐI CHIẾU VỚI ẢNH MẪU ASTRO.COM');
  console.log('================================================================================');

  // Thông số từ ảnh đính kèm:
  // Name: Nguyễn Hoàng Việt | Born: Su., 11 April 1993, 6:00 p.m.
  // Location: Bao-Loc, VIET (107e48, 11n32)
  const natalChart = await calculateAstrologyChart({
    name: 'Nguyễn Hoàng Việt',
    gender: 'male',
    placeName: 'Bảo Lộc, Việt Nam',
    year: 1993,
    month: 4,
    day: 11,
    hour: 18,
    minute: 0,
    second: 0,
    timezone: 7,
    longitude: 107 + 48 / 60, // 107e48 = 107.8°
    latitude: 11 + 32 / 60    // 11n32  = 11.533333°
  });

  const { metadata, planets, houses, angles, aspects, elementModality } = natalChart;

  console.log(`Họ tên         : ${metadata.name}`);
  console.log(`Ngày giờ sinh  : ${metadata.localDateTime.formattedVi}`);
  console.log(`Giờ Quốc tế UT : ${metadata.universalTime.formatted} (Ảnh mẫu: 11:00)`);
  console.log(`Giờ Sao (Sid.) : ${metadata.siderealTime} (Ảnh mẫu: 7:29:54)`);
  console.log(`Tọa độ nơi sinh: ${metadata.placeName} (${metadata.coordinates.astroFormat} | ${metadata.coordinates.viFormat})`);
  console.log(`Phương pháp    : ${metadata.method}`);
  console.log(`Cung Mặt Trời  : ${metadata.summaryVi.sunSignVi} (${metadata.summaryVi.sunSignEn})`);
  console.log(`Cung Mọc (AC)  : ${metadata.summaryVi.ascendantSignVi} (${metadata.summaryVi.ascendantSignEn})`);
  console.log(`Cung Mặt Trăng : ${metadata.summaryVi.moonSignVi} (${metadata.summaryVi.moonSignEn})`);

  console.log('\n--- BẢNG TỌA ĐỘ CÁC HÀNH TINH & ĐIỂM CHIÊM TINH ---');
  for (const p of planets) {
    console.log(
      `${p.symbol} ${p.nameVi.padEnd(28, ' ')} | ${p.formattedVi.padEnd(28, ' ')} | [Chuẩn Astro: ${p.formattedAstroEn.padEnd(16, ' ')}] | ${p.houseNameVi}`
    );
  }

  console.log('\n--- BẢNG ĐỈNH 12 NHÀ PLACIDUS & 4 TRỤC GÓC ---');
  console.log(`AC (Nhà 1) : ${angles.AC.formattedVi}  | [Astro: ${angles.AC.formattedAstroEn}]`);
  console.log(`Nhà 2      : ${houses[1].formattedShortVi} (${houses[1].formattedVi}) | [Astro: ${houses[1].formattedShortAstroEn}]`);
  console.log(`Nhà 3      : ${houses[2].formattedShortVi} (${houses[2].formattedVi}) | [Astro: ${houses[2].formattedShortAstroEn}]`);
  console.log(`MC (Nhà 10): ${angles.MC.formattedVi}  | [Astro: ${angles.MC.formattedAstroEn}]`);
  console.log(`Nhà 11     : ${houses[10].formattedShortVi} (${houses[10].formattedVi}) | [Astro: ${houses[10].formattedShortAstroEn}]`);
  console.log(`Nhà 12     : ${houses[11].formattedShortVi} (${houses[11].formattedVi}) | [Astro: ${houses[11].formattedShortAstroEn}]`);

  console.log('\n--- BẢNG MA TRẬN NGUYÊN TỐ (F/E/A/W) x PHẨM CHẤT (C/F/M) ---');
  for (const elKey of ['F', 'E', 'A', 'W']) {
    const row = elementModality.grid[elKey];
    const cStr = row.C.map((x) => `${x.symbol}${x.nameVi}`).join(', ') || '-';
    const fStr = row.F.map((x) => `${x.symbol}${x.nameVi}`).join(', ') || '-';
    const mStr = row.M.map((x) => `${x.symbol}${x.nameVi}`).join(', ') || '-';
    console.log(
      `${elKey} (${row.nameVi.padEnd(4, ' ')}) [Tổng: ${row.total}] => Thống lĩnh (C): [${cStr}] | Kiên định (F): [${fStr}] | Linh hoạt (M): [${mStr}]`
    );
  }

  console.log(`\n--- DANH SÁCH GÓC HỢP (ASPECTS) [Tổng cộng: ${aspects.length} góc hợp] ---`);
  for (const asp of aspects) {
    console.log(` - ${asp.summaryVi} (Grid: ${asp.symbol} ${asp.astroGridValue}${asp.stateCode})`);
  }

  console.log('\n================================================================================');
  console.log('2. KIỂM THỬ TỌA ĐỘ HÀNH TINH HIỆN TẠI (CURRENT TRANSITS)');
  console.log('================================================================================');
  const currentTransits = await getCurrentPlanetaryPositions({
    placeName: 'TP. Hồ Chí Minh, Việt Nam',
    latitude: 10.7769,
    longitude: 106.7009
  });
  console.log(`Thời điểm hiện tại: ${currentTransits.metadata.localDateTime.formattedVi}`);
  for (const p of currentTransits.planets.slice(0, 10)) {
    console.log(` - ${p.symbol} ${p.nameVi.padEnd(18, ' ')}: ${p.formattedVi} (${p.houseNameVi})`);
  }
}

runTest().catch((err) => {
  console.error('Lỗi khi chạy kiểm thử:', err);
  process.exit(1);
});
