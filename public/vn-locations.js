/* ==========================================================================
   THE ASTROLISH — CƠ SỞ DỮ LIỆU TỌA ĐỘ 63 TỈNH / THÀNH PHỐ & ĐÔ THỊ VIỆT NAM
   Hỗ trợ tìm kiếm có dấu & không dấu, trả về tức thời Vĩ độ (Bắc) & Kinh độ (Đông)
   ========================================================================== */

(function () {
  'use strict';

  const VN_LOCATIONS = [
    // ======================== MIỀN NAM ========================
    { name: 'TP. Hồ Chí Minh', region: 'Miền Nam', lat: 10.7769, lon: 106.7009, aliases: 'tphcm sai gon saigon hcm ho chi minh' },
    { name: 'TP. Thủ Đức (TP. Hồ Chí Minh)', region: 'Miền Nam', lat: 10.8494, lon: 106.7537, aliases: 'thu duc' },
    { name: 'Cần Thơ', region: 'Miền Nam', lat: 10.0452, lon: 105.7469, aliases: 'can tho ninh kieu' },
    { name: 'Bà Rịa - Vũng Tàu (TP. Vũng Tàu)', region: 'Miền Nam', lat: 10.3460, lon: 107.0843, aliases: 'vung tau ba ria' },
    { name: 'Bà Rịa (Bà Rịa - Vũng Tàu)', region: 'Miền Nam', lat: 10.4963, lon: 107.1685, aliases: 'tp ba ria' },
    { name: 'Côn Đảo (Bà Rịa - Vũng Tàu)', region: 'Miền Nam', lat: 8.6833, lon: 106.6000, aliases: 'con dao' },
    { name: 'Bình Dương (Thủ Dầu Một)', region: 'Miền Nam', lat: 10.9804, lon: 106.6519, aliases: 'binh duong thu dau mot di an thuan an' },
    { name: 'Bình Phước (Đồng Xoài)', region: 'Miền Nam', lat: 11.5350, lon: 106.8832, aliases: 'binh phuoc dong xoai' },
    { name: 'Đồng Nai (Biên Hòa)', region: 'Miền Nam', lat: 10.9574, lon: 106.8426, aliases: 'dong nai bien hoa long khanh' },
    { name: 'Tây Ninh', region: 'Miền Nam', lat: 11.3100, lon: 106.0983, aliases: 'tay ninh' },
    { name: 'Long An (Tân An)', region: 'Miền Nam', lat: 10.5359, lon: 106.4137, aliases: 'long an tan an' },
    { name: 'Tiền Giang (Mỹ Tho)', region: 'Miền Nam', lat: 10.3600, lon: 106.3600, aliases: 'tien giang my tho go cong' },
    { name: 'Bến Tre', region: 'Miền Nam', lat: 10.2434, lon: 106.3756, aliases: 'ben tre' },
    { name: 'Trà Vinh', region: 'Miền Nam', lat: 9.9347, lon: 106.3453, aliases: 'tra vinh' },
    { name: 'Vĩnh Long', region: 'Miền Nam', lat: 10.2537, lon: 105.9722, aliases: 'vinh long' },
    { name: 'Đồng Tháp (Cao Lãnh)', region: 'Miền Nam', lat: 10.4593, lon: 105.6329, aliases: 'dong thap cao lanh' },
    { name: 'Sa Đéc (Đồng Tháp)', region: 'Miền Nam', lat: 10.2922, lon: 105.7567, aliases: 'sa dec' },
    { name: 'An Giang (Long Xuyên)', region: 'Miền Nam', lat: 10.3864, lon: 105.4352, aliases: 'an giang long xuyen' },
    { name: 'Châu Đốc (An Giang)', region: 'Miền Nam', lat: 10.7011, lon: 105.1119, aliases: 'chau doc' },
    { name: 'Kiên Giang (Rạch Giá)', region: 'Miền Nam', lat: 10.0125, lon: 105.0809, aliases: 'kien giang rach gia' },
    { name: 'Phú Quốc (Kiên Giang)', region: 'Miền Nam', lat: 10.2289, lon: 103.9572, aliases: 'phu quoc dao phu quoc' },
    { name: 'Hà Tiên (Kiên Giang)', region: 'Miền Nam', lat: 10.3831, lon: 104.4875, aliases: 'ha tien' },
    { name: 'Hậu Giang (Vị Thanh)', region: 'Miền Nam', lat: 9.7845, lon: 105.4701, aliases: 'hau giang vi thanh nga bay' },
    { name: 'Sóc Trăng', region: 'Miền Nam', lat: 9.6025, lon: 105.9739, aliases: 'soc trang' },
    { name: 'Bạc Liêu', region: 'Miền Nam', lat: 9.2941, lon: 105.7278, aliases: 'bac lieu' },
    { name: 'Cà Mau', region: 'Miền Nam', lat: 9.1768, lon: 105.1524, aliases: 'ca mau' },

    // ======================== MIỀN BẮC ========================
    { name: 'Hà Nội', region: 'Miền Bắc', lat: 21.0285, lon: 105.8542, aliases: 'ha noi hanoi thu do' },
    { name: 'Hải Phòng', region: 'Miền Bắc', lat: 20.8449, lon: 106.6881, aliases: 'hai phong' },
    { name: 'Quảng Ninh (Hạ Long)', region: 'Miền Bắc', lat: 20.9599, lon: 107.0425, aliases: 'quang ninh ha long' },
    { name: 'Cẩm Phả (Quảng Ninh)', region: 'Miền Bắc', lat: 21.0167, lon: 107.2667, aliases: 'cam pha' },
    { name: 'Móng Cái (Quảng Ninh)', region: 'Miền Bắc', lat: 21.5247, lon: 107.9664, aliases: 'mong cai' },
    { name: 'Uông Bí (Quảng Ninh)', region: 'Miền Bắc', lat: 21.0333, lon: 106.7667, aliases: 'uong bi' },
    { name: 'Bắc Ninh', region: 'Miền Bắc', lat: 21.1861, lon: 106.0763, aliases: 'bac ninh tu son' },
    { name: 'Bắc Giang', region: 'Miền Bắc', lat: 21.2731, lon: 106.1946, aliases: 'bac giang' },
    { name: 'Hải Dương', region: 'Miền Bắc', lat: 20.9373, lon: 106.3146, aliases: 'hai duong chi linh' },
    { name: 'Hưng Yên', region: 'Miền Bắc', lat: 20.6464, lon: 106.0511, aliases: 'hung yen' },
    { name: 'Vĩnh Phúc (Vĩnh Yên)', region: 'Miền Bắc', lat: 21.3089, lon: 105.6049, aliases: 'vinh phuc vinh yen phuc yen' },
    { name: 'Thái Bình', region: 'Miền Bắc', lat: 20.4463, lon: 106.3366, aliases: 'thai binh' },
    { name: 'Hà Nam (Phủ Lý)', region: 'Miền Bắc', lat: 20.5411, lon: 105.9139, aliases: 'ha nam phu ly' },
    { name: 'Nam Định', region: 'Miền Bắc', lat: 20.4388, lon: 106.1621, aliases: 'nam dinh' },
    { name: 'Ninh Bình', region: 'Miền Bắc', lat: 20.2506, lon: 105.9745, aliases: 'ninh binh tam diep' },
    { name: 'Thái Nguyên', region: 'Miền Bắc', lat: 21.5942, lon: 105.8482, aliases: 'thai nguyen song cong' },
    { name: 'Phú Thọ (Việt Trì)', region: 'Miền Bắc', lat: 21.3227, lon: 105.4020, aliases: 'phu tho viet tri' },
    { name: 'Tuyên Quang', region: 'Miền Bắc', lat: 21.8236, lon: 105.2142, aliases: 'tuyen quang' },
    { name: 'Hà Giang', region: 'Miền Bắc', lat: 22.8233, lon: 104.9836, aliases: 'ha giang' },
    { name: 'Cao Bằng', region: 'Miền Bắc', lat: 22.6657, lon: 106.2579, aliases: 'cao bang' },
    { name: 'Bắc Kạn', region: 'Miền Bắc', lat: 22.1470, lon: 105.8348, aliases: 'bac kan bac can' },
    { name: 'Lạng Sơn', region: 'Miền Bắc', lat: 21.8537, lon: 106.7615, aliases: 'lang son' },
    { name: 'Lào Cai', region: 'Miền Bắc', lat: 22.4856, lon: 103.9707, aliases: 'lao cai' },
    { name: 'Sa Pa (Lào Cai)', region: 'Miền Bắc', lat: 22.3364, lon: 103.8438, aliases: 'sa pa sapa' },
    { name: 'Yên Bái', region: 'Miền Bắc', lat: 21.7051, lon: 104.8753, aliases: 'yen bai nghia lo' },
    { name: 'Điện Biên (Điện Biên Phủ)', region: 'Miền Bắc', lat: 21.3860, lon: 103.0169, aliases: 'dien bien dien bien phu' },
    { name: 'Lai Châu', region: 'Miền Bắc', lat: 22.3964, lon: 103.4582, aliases: 'lai chau' },
    { name: 'Sơn La', region: 'Miền Bắc', lat: 21.3256, lon: 103.9188, aliases: 'son la moc chau' },
    { name: 'Hòa Bình', region: 'Miền Bắc', lat: 20.8172, lon: 105.3376, aliases: 'hoa binh' },

    // ======================== MIỀN TRUNG ========================
    { name: 'Đà Nẵng', region: 'Miền Trung', lat: 16.0544, lon: 108.2022, aliases: 'da nang danang' },
    { name: 'Thừa Thiên Huế (TP. Huế)', region: 'Miền Trung', lat: 16.4637, lon: 107.5909, aliases: 'hue thua thien hue' },
    { name: 'Thanh Hóa', region: 'Miền Trung', lat: 19.8067, lon: 105.7852, aliases: 'thanh hoa sam son bim son' },
    { name: 'Nghệ An (TP. Vinh)', region: 'Miền Trung', lat: 18.6796, lon: 105.6813, aliases: 'nghe an vinh cua lo' },
    { name: 'Hà Tĩnh', region: 'Miền Trung', lat: 18.3428, lon: 105.9057, aliases: 'ha tinh hong linh' },
    { name: 'Quảng Bình (Đồng Hới)', region: 'Miền Trung', lat: 17.4689, lon: 106.6223, aliases: 'quang binh dong hoi' },
    { name: 'Quảng Trị (Đông Hà)', region: 'Miền Trung', lat: 16.8163, lon: 107.1003, aliases: 'quang tri dong ha' },
    { name: 'Quảng Nam (Tam Kỳ)', region: 'Miền Trung', lat: 15.5736, lon: 108.4740, aliases: 'quang nam tam ky' },
    { name: 'Hội An (Quảng Nam)', region: 'Miền Trung', lat: 15.8801, lon: 108.3380, aliases: 'hoi an' },
    { name: 'Quảng Ngãi', region: 'Miền Trung', lat: 15.1205, lon: 108.7923, aliases: 'quang ngai' },
    { name: 'Bình Định (Quy Nhơn)', region: 'Miền Trung', lat: 13.7820, lon: 109.2197, aliases: 'binh dinh quy nhon' },
    { name: 'Phú Yên (Tuy Hòa)', region: 'Miền Trung', lat: 13.0955, lon: 109.3209, aliases: 'phu yen tuy hoa' },
    { name: 'Khánh Hòa (Nha Trang)', region: 'Miền Trung', lat: 12.2388, lon: 109.1967, aliases: 'khanh hoa nha trang' },
    { name: 'Cam Ranh (Khánh Hòa)', region: 'Miền Trung', lat: 11.9214, lon: 109.1591, aliases: 'cam ranh' },
    { name: 'Ninh Thuận (Phan Rang - Tháp Chàm)', region: 'Miền Trung', lat: 11.5643, lon: 108.9886, aliases: 'ninh thuan phan rang thap cham' },
    { name: 'Bình Thuận (Phan Thiết)', region: 'Miền Trung', lat: 10.9289, lon: 108.1021, aliases: 'binh thuan phan thiet la gi' },

    // ======================== TÂY NGUYÊN ========================
    { name: 'Lâm Đồng (Đà Lạt)', region: 'Tây Nguyên', lat: 11.9404, lon: 108.4583, aliases: 'lam dong da lat dalat' },
    { name: 'Bảo Lộc (Lâm Đồng)', region: 'Tây Nguyên', lat: 11.5479, lon: 107.8077, aliases: 'bao loc' },
    { name: 'Đắk Lắk (Buôn Ma Thuột)', region: 'Tây Nguyên', lat: 12.6667, lon: 108.0500, aliases: 'dak lak dac lac buon ma thuot bmt' },
    { name: 'Gia Lai (Pleiku)', region: 'Tây Nguyên', lat: 13.9833, lon: 108.0000, aliases: 'gia lai pleiku' },
    { name: 'Kon Tum', region: 'Tây Nguyên', lat: 14.3545, lon: 108.0076, aliases: 'kon tum' },
    { name: 'Đắk Nông (Gia Nghĩa)', region: 'Tây Nguyên', lat: 12.0042, lon: 107.6907, aliases: 'dak nong dac nong gia nghia' }
  ];

  function removeVietnameseTones(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function formatCoordVi(lat, lon) {
    const latNum = Number(lat) || 0;
    const lonNum = Number(lon) || 0;
    const latAbs = Math.abs(latNum);
    const lonAbs = Math.abs(lonNum);
    const latDeg = Math.floor(latAbs);
    const latMin = Math.round((latAbs - latDeg) * 60);
    const lonDeg = Math.floor(lonAbs);
    const lonMin = Math.round((lonAbs - lonDeg) * 60);
    const latDir = latNum >= 0 ? 'B' : 'N';
    const lonDir = lonNum >= 0 ? 'Đ' : 'T';
    return {
      shortDms: `${latDeg}°${String(latMin).padStart(2, '0')}'${latDir}, ${lonDeg}°${String(lonMin).padStart(2, '0')}'${lonDir}`,
      fullText: `${latDeg}°${String(latMin).padStart(2, '0')}' ${latNum >= 0 ? 'Bắc' : 'Nam'}, ${lonDeg}°${String(lonMin).padStart(2, '0')}' ${lonNum >= 0 ? 'Đông' : 'Tây'} (${latNum.toFixed(4)}°N, ${lonNum.toFixed(4)}°E)`
    };
  }

  // Chuẩn bị dữ liệu kèm chuỗi tìm kiếm không dấu
  const PREPARED_LOCATIONS = VN_LOCATIONS.map((loc, idx) => {
    const coordInfo = formatCoordVi(loc.lat, loc.lon);
    const searchNorm = removeVietnameseTones(`${loc.name} ${loc.region} ${loc.aliases || ''}`);
    return {
      ...loc,
      id: `vn-loc-${idx}`,
      shortDms: coordInfo.shortDms,
      fullCoordText: coordInfo.fullText,
      optionValue: `${loc.lat.toFixed(4)},${loc.lon.toFixed(4)},${loc.name}`,
      searchNorm
    };
  });

  /**
   * Tìm kiếm danh sách vùng theo từ khóa (có dấu hoặc không dấu)
   */
  function searchVietnamLocations(query) {
    const q = removeVietnameseTones(query);
    if (!q) return PREPARED_LOCATIONS;
    return PREPARED_LOCATIONS.filter((loc) => loc.searchNorm.includes(q));
  }

  /**
   * Tìm chính xác hoặc gần đúng 1 địa điểm từ tên hoặc tọa độ
   */
  function findVietnamLocation(queryOrName) {
    const q = removeVietnameseTones(queryOrName);
    if (!q) return PREPARED_LOCATIONS[0];
    return (
      PREPARED_LOCATIONS.find((l) => removeVietnameseTones(l.name) === q) ||
      PREPARED_LOCATIONS.find((l) => l.searchNorm.includes(q)) ||
      PREPARED_LOCATIONS[0]
    );
  }

  /**
   * Nâng cấp <select id="inputPresetPlace"> thành bộ chọn 63 tỉnh thành kèm ô tìm kiếm nhanh & hiển thị tọa độ tức thời
   */
  function enhanceSelectWithVietnamSearch(selectId, latInputId, lonInputId, placeNameInputId) {
    const selectEl = document.getElementById(selectId);
    if (!selectEl || selectEl.dataset.vnEnhanced === 'true') return;
    selectEl.dataset.vnEnhanced = 'true';

    const latInput = document.getElementById(latInputId);
    const lonInput = document.getElementById(lonInputId);
    const placeNameInput = document.getElementById(placeNameInputId);
    const fieldWrap = selectEl.closest('.gc-field') || selectEl.parentElement;

    // Tạo ô gõ tìm kiếm nhanh ngay phía trên thẻ select
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'vn-loc-search-input';
    searchInput.placeholder = '🔍 Gõ nhanh tên tỉnh / thành phố (VD: Đà Lạt, Quảng Ninh, Cần Thơ...)';
    searchInput.setAttribute('aria-label', 'Tìm nhanh tỉnh thành Việt Nam');

    // Tạo thanh hiển thị tọa độ chính xác ngay bên dưới
    const coordBadge = document.createElement('div');
    coordBadge.className = 'vn-loc-coord-badge';

    // Khu vực nhập tọa độ thủ công khi chọn "custom"
    const customRow = document.createElement('div');
    customRow.className = 'vn-loc-custom-row';
    customRow.hidden = true;
    customRow.innerHTML = `
      <input type="text" class="vn-custom-place" placeholder="Tên địa điểm (VD: Tokyo, Paris...)" />
      <input type="number" step="0.0001" class="vn-custom-lat" placeholder="Vĩ độ (VD: 10.7769)" />
      <input type="number" step="0.0001" class="vn-custom-lon" placeholder="Kinh độ (VD: 106.7009)" />
    `;

    selectEl.parentNode.insertBefore(searchInput, selectEl);
    fieldWrap.appendChild(coordBadge);
    fieldWrap.appendChild(customRow);

    function renderOptions(filterQuery = '', preserveValue = '') {
      const matches = searchVietnamLocations(filterQuery);
      const regions = ['Miền Nam', 'Miền Bắc', 'Miền Trung', 'Tây Nguyên'];
      let html = '';

      regions.forEach((reg) => {
        const items = matches.filter((m) => m.region === reg);
        if (!items.length) return;
        html += `<optgroup label="✦ ${reg.toUpperCase()} (${items.length})">`;
        items.forEach((loc) => {
          html += `<option value="${loc.optionValue}">${loc.name} (${loc.shortDms})</option>`;
        });
        html += `</optgroup>`;
      });

      html += `<optgroup label="✦ TỌA ĐỘ QUỐC TẾ / TỰ NHẬP">`;
      html += `<option value="custom">Tự nhập tọa độ địa điểm khác...</option>`;
      html += `</optgroup>`;

      selectEl.innerHTML = html;

      if (preserveValue && Array.from(selectEl.options).some((o) => o.value === preserveValue)) {
        selectEl.value = preserveValue;
      } else if (matches.length > 0) {
        selectEl.value = matches[0].optionValue;
      }
      applyCurrentSelection();
    }

    function applyCurrentSelection() {
      const val = selectEl.value;
      if (val === 'custom') {
        customRow.hidden = false;
        const cPlace = customRow.querySelector('.vn-custom-place')?.value?.trim() || 'Địa điểm tùy chỉnh';
        const cLat = Number(customRow.querySelector('.vn-custom-lat')?.value || latInput?.value || 10.7769);
        const cLon = Number(customRow.querySelector('.vn-custom-lon')?.value || lonInput?.value || 106.7009);
        if (latInput) latInput.value = cLat.toFixed(4);
        if (lonInput) lonInput.value = cLon.toFixed(4);
        if (placeNameInput) placeNameInput.value = cPlace;
        const fmt = formatCoordVi(cLat, cLon);
        coordBadge.innerHTML = `✦ Tọa độ định vị: <strong>${fmt.fullText}</strong> · Múi giờ GMT+7`;
        return;
      }

      customRow.hidden = true;
      const parts = val.split(',');
      if (parts.length >= 3) {
        const lat = Number(parts[0]);
        const lon = Number(parts[1]);
        const name = parts.slice(2).join(',').trim();
        if (latInput) latInput.value = lat.toFixed(4);
        if (lonInput) lonInput.value = lon.toFixed(4);
        if (placeNameInput) placeNameInput.value = `${name}, Việt Nam`;
        const fmt = formatCoordVi(lat, lon);
        coordBadge.innerHTML = `✦ Tọa độ định vị: <strong>${fmt.fullText}</strong> · Múi giờ GMT+7`;
      }
    }

    searchInput.addEventListener('input', () => {
      renderOptions(searchInput.value, selectEl.value);
    });

    selectEl.addEventListener('change', applyCurrentSelection);

    customRow.addEventListener('input', () => {
      if (selectEl.value === 'custom') applyCurrentSelection();
    });

    // Khởi tạo danh sách lần đầu và đồng bộ giá trị sẵn có trong hidden inputs
    renderOptions();
    if (placeNameInput && placeNameInput.value) {
      const cleanName = placeNameInput.value.replace(', Việt Nam', '').trim();
      const matched = findVietnamLocation(cleanName);
      if (matched) {
        selectEl.value = matched.optionValue;
        applyCurrentSelection();
      }
    }
  }

  /**
   * Nâng cấp ô Nơi Sinh dạng <input type="text"> (trên trang Đăng Ký) thành Combobox tìm kiếm tức thời 63 tỉnh thành + tọa độ
   */
  function enhanceTextInputWithVietnamAutocomplete(inputId, latInputId, lonInputId) {
    const inputEl = document.getElementById(inputId);
    if (!inputEl || inputEl.dataset.vnAutocomplete === 'true') return;
    inputEl.dataset.vnAutocomplete = 'true';

    const latInput = document.getElementById(latInputId);
    const lonInput = document.getElementById(lonInputId);
    const fieldWrap = inputEl.closest('.gc-field') || inputEl.parentElement;
    fieldWrap.style.position = 'relative';

    const dropdown = document.createElement('div');
    dropdown.className = 'vn-loc-dropdown';
    dropdown.hidden = true;

    const coordBadge = document.createElement('div');
    coordBadge.className = 'vn-loc-coord-badge';

    fieldWrap.appendChild(dropdown);
    fieldWrap.appendChild(coordBadge);

    function selectLocation(loc) {
      if (!loc) return;
      inputEl.value = `${loc.name}, Việt Nam`;
      inputEl.dataset.lat = loc.lat.toFixed(4);
      inputEl.dataset.lon = loc.lon.toFixed(4);
      inputEl.dataset.coordSummary = loc.fullCoordText;
      if (latInput) latInput.value = loc.lat.toFixed(4);
      if (lonInput) lonInput.value = loc.lon.toFixed(4);
      coordBadge.innerHTML = `✦ Tọa độ: <strong>${loc.fullCoordText}</strong>`;
      dropdown.hidden = true;
    }

    function renderDropdown(query) {
      const list = searchVietnamLocations(query);
      if (!list.length) {
        dropdown.innerHTML = `<div class="vn-loc-dropdown__empty">Không tìm thấy trong danh mục Việt Nam — hệ thống sẽ giữ nguyên địa danh bạn nhập.</div>`;
        dropdown.hidden = false;
        return;
      }

      dropdown.innerHTML = list
        .slice(0, 25)
        .map(
          (loc) => `
          <button type="button" class="vn-loc-dropdown__item" data-id="${loc.id}">
            <span class="vn-loc-dropdown__name">${loc.name} <small>(${loc.region})</small></span>
            <span class="vn-loc-dropdown__coord">${loc.shortDms}</span>
          </button>`
        )
        .join('');
      dropdown.hidden = false;
    }

    inputEl.addEventListener('focus', () => {
      renderDropdown(inputEl.value.replace(', Việt Nam', ''));
    });

    inputEl.addEventListener('input', () => {
      const q = inputEl.value.trim();
      renderDropdown(q);
      // Nếu người dùng gõ khớp một tỉnh thành thì cập nhật luôn tọa độ ngay lập tức
      const matched = searchVietnamLocations(q)[0];
      if (matched && q.length >= 2) {
        inputEl.dataset.lat = matched.lat.toFixed(4);
        inputEl.dataset.lon = matched.lon.toFixed(4);
        inputEl.dataset.coordSummary = matched.fullCoordText;
        if (latInput) latInput.value = matched.lat.toFixed(4);
        if (lonInput) lonInput.value = matched.lon.toFixed(4);
        coordBadge.innerHTML = `✦ Tọa độ: <strong>${matched.fullCoordText}</strong>`;
      }
    });

    dropdown.addEventListener('mousedown', (e) => {
      const btn = e.target.closest('.vn-loc-dropdown__item');
      if (!btn) return;
      e.preventDefault();
      const loc = PREPARED_LOCATIONS.find((l) => l.id === btn.dataset.id);
      if (loc) selectLocation(loc);
    });

    document.addEventListener('click', (e) => {
      if (!fieldWrap.contains(e.target)) {
        dropdown.hidden = true;
      }
    });

    // Khởi tạo giá trị ban đầu
    const initialVal = inputEl.value.replace(', Việt Nam', '').trim() || 'TP. Hồ Chí Minh';
    const initialLoc = findVietnamLocation(initialVal);
    if (initialLoc) {
      if (!inputEl.value.trim()) {
        selectLocation(initialLoc);
      } else {
        inputEl.dataset.lat = initialLoc.lat.toFixed(4);
        inputEl.dataset.lon = initialLoc.lon.toFixed(4);
        inputEl.dataset.coordSummary = initialLoc.fullCoordText;
        if (latInput) latInput.value = initialLoc.lat.toFixed(4);
        if (lonInput) lonInput.value = initialLoc.lon.toFixed(4);
        coordBadge.innerHTML = `✦ Tọa độ: <strong>${initialLoc.fullCoordText}</strong>`;
      }
    }
  }

  // Xuất API toàn cục
  window.AstrolishVNLocations = {
    locations: PREPARED_LOCATIONS,
    search: searchVietnamLocations,
    find: findVietnamLocation,
    formatCoordVi,
    enhanceSelect: enhanceSelectWithVietnamSearch,
    enhanceAutocomplete: enhanceTextInputWithVietnamAutocomplete
  };

  // Tự động kích hoạt khi DOM sẵn sàng nếu trang có chứa các ô Nơi Sinh
  function autoInitLocationControls() {
    if (document.getElementById('inputPresetPlace')) {
      enhanceSelectWithVietnamSearch('inputPresetPlace', 'inputLatitude', 'inputLongitude', 'inputPlaceName');
    }
    if (document.getElementById('regBirthPlace')) {
      enhanceTextInputWithVietnamAutocomplete('regBirthPlace', 'regBirthLat', 'regBirthLon');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInitLocationControls);
  } else {
    autoInitLocationControls();
  }
})();
