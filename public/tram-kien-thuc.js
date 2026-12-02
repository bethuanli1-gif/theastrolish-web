/* ==========================================================================
   THE ASTROLISH — TRẠM KIẾN THỨC CHIÊM TINH (/tram-kien-thuc.html)
   - Đồng bộ Star Diamond Cursor & Live Sky Ephemeris Ticker
   - Lọc chuyên mục & Tìm kiếm tức thời (hỗ trợ tiếng Việt không dấu)
   - Đường dẫn riêng cho từng bài (?bai=<slug>), tự mở khung đọc khi vào link đích
   - Nút Sao chép link 1 chạm trên từng thẻ bài viết & trong khung đọc chi tiết
   ========================================================================== */

(function () {
  'use strict';

  const MONO = '\uFE0E';
  const DEFAULT_PAGE_TITLE = document.title || 'TRẠM KIẾN THỨC CHIÊM TINH — THE ASTROLISH';
  const $ = (id) => document.getElementById(id);

  /* ==========================================================================
   * 1. DỮ LIỆU NỘI DUNG CHI TIẾT TỪNG BÀI ĐĂNG (THEO SLUG LINK RIÊNG)
   * ========================================================================== */
  const ARTICLE_DETAILS = {
    '4-nhom-nguyen-to': {
      code: '#01',
      cat: '12 Cung Hoàng Đạo',
      title: '4 Nhóm Nguyên Tố & Bức Tranh Năng Lượng Đa Sắc',
      lead:
        'Trong chiêm tinh học phương Tây (Tropical Astrology), 12 cung hoàng đạo được dệt nên từ 4 nguyên tố cốt lõi: Lửa, Đất, Khí và Nước. Tỷ lệ phân bổ các hành tinh vào 4 nguyên tố này cho thấy nguồn nhiên liệu tự nhiên vận hành bên trong bạn.',
      sections: [
        {
          heading: '1. Lửa (Bạch Dương · Sư Tử · Nhân Mã) & Khí (Song Tử · Thiên Bình · Bảo Bình)',
          body:
            'Nhóm Lửa đại diện cho nhiệt huyết tiên phong, trực giác hành động và ngọn đuốc sáng tạo tự thân. Trong khi đó, nhóm Khí đóng vai trò như luồng oxy nuôi dưỡng ngọn lửa ấy thông qua tư duy logic, ngôn ngữ, kết nối xã hội và góc nhìn khách quan đa chiều.'
        },
        {
          heading: '2. Đất (Kim Ngưu · Xử Nữ · Ma Kết) & Nước (Cự Giải · Bọ Cạp · Song Ngư)',
          body:
            'Nhóm Đất mang năng lượng hiện thực hóa: bền bỉ, thực tế và tạo dựng cấu trúc vật chất vững chãi. Ngược lại, nhóm Nước thấm sâu vào tầng vô thức, nuôi dưỡng lòng thấu cảm, trực giác tâm linh và khả năng chữa lành những tổn thương thầm lặng.'
        },
        {
          heading: '3. Nhận diện nguyên tố trội và nguyên tố khuyết trong lá số',
          body:
            'Khi một nguyên tố chiếm ưu thế, bạn vận hành phẩm chất đó gần như bản năng. Ngược lại, nguyên tố vắng bóng không phải là khuyết điểm cố định mà là lời mời gọi bạn chủ động rèn luyện thông qua thói quen sống, môi trường làm việc và những người đồng hành quanh mình.'
        }
      ],
      takeaways: [
        'Thiếu Lửa nên ưu tiên vận động thể chất và đặt mục tiêu nhỏ mỗi ngày để giữ nhịp hứng khởi.',
        'Thiếu Đất cần rèn thói quen quản lý tài chính, lịch trình cụ thể và kết nối với thiên nhiên.',
        'Thiếu Khí hoặc Nước hãy tập viết nhật ký phản tư để cân bằng giữa lý trí phân tích và cảm xúc nội tâm.'
      ],
      tags: '#ElementModality · #4NguyenTo · #CanBangNangLuong',
      ctaText: '✦ KIỂM TRA CÂN BẰNG NGUYÊN TỐ CỦA BẠN',
      ctaHref: '/ban-do-sao.html'
    },

    'nha-10-midheaven': {
      code: '#02',
      cat: '12 Nhà Chiêm Tinh',
      title: 'Nhà 10 (Midheaven) — La Bàn Danh Vọng & Đỉnh Cao Sự Nghiệp',
      lead:
        'Midheaven (MC — Thiên Đỉnh) là điểm cao nhất trên bầu trời phương Nam tại đúng thời khắc và tọa độ bạn chào đời. Nếu Cung Mọc (Ascendant) là chiếc áo năng lượng cá nhân, thì MC chính là ngọn hải đăng định vị sự nghiệp, danh tiếng và di sản xã hội của bạn.',
      sections: [
        {
          heading: '1. Phân biệt Nhà 2, Nhà 6 và Nhà 10 trong định hướng nghề nghiệp',
          body:
            'Nhà 2 cho biết cách bạn tạo ra thu nhập và quản trị giá trị cá nhân; Nhà 6 phản ánh nhịp độ công việc hàng ngày và kỹ năng chuyên môn; còn Nhà 10 (MC) mở ra bức tranh lớn về sứ mệnh nghề nghiệp lâu dài, vị thế xã hội và hình mẫu lãnh đạo bạn hướng tới.'
        },
        {
          heading: '2. Ý nghĩa cung hoàng đạo nằm tại đỉnh MC và Chủ tinh Nhà 10',
          body:
            'Cung hoàng đạo trên đỉnh Nhà 10 tiết lộ phong thái chuyên nghiệp mà cộng đồng nhìn nhận ở bạn. Để giải mã sâu hơn, các chiêm tinh gia luôn truy tìm Chủ tinh của MC đang bay về Ngôi Nhà nào — đó chính là lĩnh vực thực tế nơi sự nghiệp của bạn đơm hoa kết trái.'
        },
        {
          heading: '3. Khi có hành tinh tọa thủ gần Thiên Đỉnh (MC)',
          body:
            'Những hành tinh nằm trong Nhà 10 hoặc trùng tụ với trục MC thường hoạt động như những ngôi sao dẫn đường mạnh mẽ. Mặt Trời hay Sao Mộc tại đây mang lại tầm ảnh hưởng rộng mở, trong khi Sao Thổ đòi hỏi sự rèn giũa kỷ luật bền bỉ trước khi chạm tới đỉnh cao vững chắc.'
        }
      ],
      takeaways: [
        'MC phụ thuộc chặt chẽ vào giờ và phút sinh chính xác theo hệ nhà Placidus.',
        'Kết hợp xem đồng thời đỉnh Nhà 10, Chủ tinh Nhà 10 và các hành tinh trong Nhà 2 – 6 – 10 để có lộ trình nghề nghiệp toàn diện.'
      ],
      tags: '#CareerMC · #House10 · #Midheaven',
      ctaText: '✦ TRA CỨU ĐỈNH NHÀ 10 (MC) TRÊN LÁ SỐ',
      ctaHref: '/ban-do-sao.html'
    },

    'tam-hop-va-vuong-goc': {
      code: '#03',
      cat: 'Góc Chiếu Thiên Thể',
      title: 'Tam Hợp (Trine) & Vuông Góc (Square): Dòng Chảy & Đòn Bẩy',
      lead:
        'Các hành tinh trên bản đồ sao không đứng tách rời mà luôn trò chuyện với nhau qua khoảng cách độ số hình học gọi là Góc chiếu (Aspects). Trong đó, Tam Hợp (120°) và Vuông Góc (90°) là hai thái cực kiến tạo nên cả thiên phú lẫn bản lĩnh con người.',
      sections: [
        {
          heading: '1. Góc Tam Hợp (Trine — 120°): Món quà thuận dòng của tự nhiên',
          body:
            'Tam Hợp thường kết nối hai hành tinh cùng chung nguyên tố (như Lửa với Lửa, Khí với Khí), tạo ra sự hòa quyện trơn tru và năng khiếu bẩm sinh. Tuy nhiên, vì mọi thứ diễn ra quá tự nhiên, chủ nhân lá số đôi khi dễ chủ quan hoặc bỏ quên tiềm năng quý giá này nếu thiếu mục tiêu rõ ràng.'
        },
        {
          heading: '2. Góc Vuông (Square — 90°): Lực ma sát rèn nên kim cương',
          body:
            'Góc Vuông đặt hai hành tinh vào thế giằng co đòi hỏi phải hành động. Dù mang lại cảm giác trăn trở hoặc thử thách nội tâm ở giai đoạn đầu đời, chính lực ma sát của góc 90° lại là động cơ mạnh mẽ nhất thôi thúc con người bứt phá giới hạn và đạt được thành tựu thực chất.'
        },
        {
          heading: '3. Nghệ thuật cân bằng giữa Dòng Chảy và Đòn Bẩy',
          body:
            'Một lá số đẹp không phải là lá số hoàn toàn vắng bóng góc vuông. Khi biết mượn điểm tựa êm dịu của góc Tam Hợp để giải tỏa áp lực và dẫn hướng cho nguồn năng lượng dồi dào của góc Vuông, bạn sẽ làm chủ được nhịp điệu trưởng thành của riêng mình.'
        }
      ],
      takeaways: [
        'Đừng sợ góc Vuông (90°) — hầu hết những nhà kiến tạo xuất sắc đều sở hữu các góc chiếu động lực mạnh.',
        'Hãy chủ động đặt thử thách mới cho các hành tinh có góc Tam Hợp (120°) để đánh thức tài năng sẵn có.'
      ],
      tags: '#Aspects · #TrineSquare · #GocHopChiemTinh',
      ctaText: '✦ XEM CÁC GÓC HỢP CHÍNH CỦA BẠN',
      ctaHref: '/ban-do-sao.html'
    },

    'he-nha-placidus-gio-sinh': {
      code: '#04',
      cat: 'Nhập Môn Chiêm Tinh',
      title: 'Hệ Nhà Placidus & Tropical Astrology: Tại Sao Giờ Sinh Lại Quyết Định?',
      lead:
        'Nhiều người thắc mắc vì sao hai người sinh cùng ngày, cùng tháng, cùng năm lại có tính cách và hành trình sống khác biệt hoàn toàn. Câu trả lời nằm ở chuyển động tự quay của Trái Đất và phép chia không gian – thời gian của Hệ Nhà Placidus.',
      sections: [
        {
          heading: '1. Hoàng Đạo Nhiệt Đới (Tropical Zodiac) & Nhịp điệu bốn mùa',
          body:
            'Hệ Tropical lấy thời điểm Xuân Phân ở Bắc Bán Cầu làm mốc 0° Bạch Dương, gắn liền mối tương quan giữa Trái Đất và Mặt Trời theo chu kỳ mùa. Nhờ đó, hệ thống này phản ánh sắc nét tâm lý học phát triển và nhịp sinh học tự nhiên của con người.'
        },
        {
          heading: '2. Quy tắc 4 phút = 1 độ dịch chuyển của đường chân trời',
          body:
            'Trái Đất tự quay một vòng 360° trong 24 giờ, nghĩa là cứ mỗi 4 phút đồng hồ trôi qua, đường chân trời phía Đông (Ascendant — Cung Mọc) lại nhích thêm 1° trên vòng hoàng đạo. Chỉ cần lệch 1–2 tiếng đồng hồ, toàn bộ 10 hành tinh có thể chuyển sang những Ngôi Nhà đời sống hoàn toàn khác.'
        },
        {
          heading: '3. Vì sao The Astrolish sử dụng Swiss Ephemeris & Placidus?',
          body:
            'Hệ nhà Placidus chia cung ngày và cung đêm theo thời gian thực tế tại đúng vĩ độ – kinh độ nơi sinh, kết hợp cùng bộ lịch thiên văn chuẩn xác Swiss Ephemeris giúp định vị tọa độ từng phút cung của các thiên thể.'
        }
      ],
      takeaways: [
        'Luôn đối chiếu giờ sinh trên giấy khai sinh hoặc hỏi kỹ người thân để đạt độ chính xác cao nhất.',
        'Kinh độ và vĩ độ tỉnh/thành phố nơi sinh quyết định trực tiếp góc nghiêng của trục Cung Mọc (AC) và Thiên Đỉnh (MC).'
      ],
      tags: '#Placidus · #TropicalZodiac · #SwissEphemeris',
      ctaText: '✦ LẬP LÁ SỐ PLACIDUS THEO GIỜ SINH',
      ctaHref: '/ban-do-sao.html'
    },

    'bo-cap-kha-nang-tai-sinh': {
      code: '#05',
      cat: '12 Cung Hoàng Đạo',
      title: 'Bọ Cạp (Scorpio) & Khả Năng Tái Sinh Từ Đống Tro Tàn',
      lead:
        'Thuộc nhóm Nước Kiên Định (Fixed Water) dưới sự đồng cai quản của Sao Hỏa cổ điển và Diêm Vương Tinh (Pluto) hiện đại, năng lượng Bọ Cạp trên bản đồ sao là biểu tượng của chiều sâu tâm lý, lòng trung thành tuyệt đối và sức mạnh hồi sinh kỳ diệu.',
      sections: [
        {
          heading: '1. Ba tầng tiến hóa của năng lượng Scorpio',
          body:
            'Trong truyền thống chiêm tinh chiều sâu, năng lượng Bọ Cạp trải qua ba hình tượng tiến hóa: từ Bọ Cạp phản vệ để tự bảo vệ vùng an toàn, vươn lên thành Đại Bàng có tầm nhìn thấu suốt từ trên cao, và cuối cùng chạm tới Phượng Hoàng — dám buông bỏ cái cũ để tái sinh rực rỡ hơn.'
        },
        {
          heading: '2. Ngôi nhà có Bọ Cạp trên lá số của bạn nằm ở đâu?',
          body:
            'Ngay cả khi bạn không mang cung Mặt Trời Bọ Cạp, bất cứ ai cũng có cung Bọ Cạp trấn giữ ít nhất một Ngôi Nhà trên bản đồ sao. Đó chính là lĩnh vực bạn không bao giờ chấp nhận sự hời hợt và luôn trải qua những cuộc lột xác sâu sắc nhất trong đời.'
        },
        {
          heading: '3. Chuyển hóa nỗi sợ mất kiểm soát thành nội lực chữa lành',
          body:
            'Bài học lớn nhất của Bọ Cạp và Diêm Vương Tinh là niềm tin vào quy luật tự nhiên của sự thay đổi. Khi ngừng kìm nén cảm xúc và cho phép sự tổn thương được lắng nghe, năng lượng này trở thành nguồn thấu cảm và chữa lành vô giá.'
        }
      ],
      takeaways: [
        'Kiểm tra xem cung Bọ Cạp (♏) và Diêm Vương Tinh (♇) nằm ở Nhà nào trong lá số để biết nơi bạn sở hữu nội lực tái sinh mạnh nhất.',
        'Sự chân thành sâu sắc và ranh giới lành mạnh là chìa khóa giúp năng lượng Nước Kiên Định tỏa sáng.'
      ],
      tags: '#Scorpio · #Pluto · #Transformation',
      ctaText: '✦ TÌM VỊ TRÍ BỌ CẠP & PLUTO TRONG LÁ SỐ',
      ctaHref: '/ban-do-sao.html'
    },

    'nghich-hanh-retrograde-la-gi': {
      code: '#06',
      cat: 'Nhập Môn Chiêm Tinh',
      title: 'Nghịch Hành (Retrograde) Là Gì? Đừng Lo Lắng, Đó Là Cơ Hội Tự Soi Rọi',
      lead:
        'Mỗi khi nghe đến cụm từ "Sao Thủy Nghịch Hành", không ít người lo ngại về trục trặc giao tiếp hay trì hoãn kế hoạch. Thế nhưng dưới lăng kính thiên văn và tâm lý chiêm tinh, nghịch hành là nhịp nghỉ quý giá không thể thiếu của vũ trụ.',
      sections: [
        {
          heading: '1. Bản chất thiên văn: Hiệu ứng vượt mặt trên quỹ đạo',
          body:
            'Không có hành tinh nào thực sự quay ngược chiều trên quỹ đạo của nó quanh Mặt Trời. Hiện tượng nghịch hành (ký hiệu ℞) xảy ra do sự chênh lệch vận tốc giữa Trái Đất và hành tinh khác khi di chuyển trên quỹ đạo elip, tạo nên chuyển động lùi biểu kiến trên nền trời hoàng đạo.'
        },
        {
          heading: '2. Ý nghĩa của tiền tố "RE-" trong mùa nghịch hành',
          body:
            'Khi một hành tinh nghịch hành, năng lượng của nó hướng vào bên trong thay vì phóng chiếu ồ ạt ra bên ngoài. Đây là thời điểm vàng cho các hoạt động mang tiền tố "Re-": Review (rà soát lại), Reflect (chiêm nghiệm), Reconnect (kết nối lại) và Restructure (tái cấu trúc nền tảng).'
        },
        {
          heading: '3. Hành tinh nghịch hành bẩm sinh (Natal Retrograde)',
          body:
            'Nếu bạn sinh ra vào lúc một hành tinh đang nghịch hành, phẩm chất của hành tinh đó trong bạn thường mang sắc thái độc lập, sâu sắc và tự chiêm nghiệm rất riêng, không dễ bị cuốn theo khuôn mẫu đám đông.'
        }
      ],
      takeaways: [
        'Sao Thủy nghịch hành: kiểm tra kỹ dữ liệu, hợp đồng và lắng nghe nhiều hơn trước khi phản hồi.',
        'Sao Kim / Sao Hỏa nghịch hành: nhìn nhận lại giá trị tình cảm, tài chính và cách phân bổ năng lượng hành động.',
        'Sao Thổ trở ra ngoài nghịch hành hằng năm vài tháng như nhịp bảo dưỡng định kỳ cho định hướng dài hạn.'
      ],
      tags: '#Retrograde · #ChuKyNghichHanh · #Mindfulness',
      ctaText: '℞ XEM LỊCH NGHỊCH HÀNH TRỰC TIẾP HÔM NAY',
      ctaHref: '/nghich-hanh.html'
    }
  };

  /* ==========================================================================
   * 2. TIỆN ÍCH ĐƯỜNG DẪN RIÊNG TỪNG BÀI & SAO CHÉP CLIPBOARD
   * ========================================================================== */
  function buildArticleUrl(slug) {
    const url = new URL(window.location.pathname || '/tram-kien-thuc.html', window.location.origin);
    url.searchParams.set('bai', slug);
    return url.toString();
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    document.body.removeChild(ta);
    return ok;
  }

  function flashCopiedButton(btn, copiedText, defaultHtml) {
    if (!btn) return;
    clearTimeout(btn._copyTimer);
    btn.classList.add('is-copied');
    btn.innerHTML = copiedText;
    btn._copyTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      btn.innerHTML = defaultHtml;
    }, 2200);
  }

  /* ==========================================================================
   * 3. CON TRỎ NGÔI SAO HÌNH THOI NHỌN (STAR DIAMOND CURSOR)
   * ========================================================================== */
  function initStarCursor() {
    const cursor = $('starCursor');
    if (!cursor || cursor.dataset.cursorBound || window.matchMedia('(hover: none)').matches) return;
    cursor.dataset.cursorBound = '1';

    window.addEventListener(
      'mousemove',
      (e) => {
        cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        if (!cursor.classList.contains('is-visible')) {
          cursor.classList.add('is-visible');
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

    const hoverTargets =
      'a, button, input, select, textarea, [role="button"], .ks-card, .ks-tab, .gc-footer-link';
    document.addEventListener(
      'mouseover',
      (e) => {
        if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
      },
      { passive: true }
    );
    document.addEventListener(
      'mouseout',
      (e) => {
        if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
      },
      { passive: true }
    );
  }

  /* ==========================================================================
   * 4. THANH TICKER MARQUEE ĐỒNG BỘ LIVE SKY EPHEMERIS
   * ========================================================================== */
  const FALLBACK_TICKER_PLANETS = [
    { symbol: '☉', degree: 10, minute: 24, signSymbol: '♐' },
    { symbol: '☽', degree: 18, minute: 42, signSymbol: '♋' },
    { symbol: '☿', degree: 22, minute: 15, signSymbol: '♐' },
    { symbol: '♀', degree: 26, minute: 8, signSymbol: '♑' },
    { symbol: '♂', degree: 5, minute: 51, signSymbol: '♌' },
    { symbol: '♃', degree: 16, minute: 33, signSymbol: '♊' },
    { symbol: '♄', degree: 13, minute: 12, signSymbol: '♓' },
    { symbol: '♅', degree: 24, minute: 40, signSymbol: '♉' },
    { symbol: '♆', degree: 27, minute: 14, signSymbol: '♓' },
    { symbol: '♇', degree: 0, minute: 35, signSymbol: '♒' }
  ];

  function renderTicker(planets) {
    const track = $('gcTickerTrack');
    if (!track || !Array.isArray(planets) || !planets.length) return;

    const html =
      planets
        .map(
          (p, i) =>
            `<span class="gc-ticker__item"><b>${p.symbol}${MONO}</b> ${p.degree}°${String(
              p.minute
            ).padStart(2, '0')}' <b>${p.signSymbol}${MONO}</b></span>` +
            (i < planets.length - 1 ? `<span class="gc-ticker__sep">✦${MONO}</span>` : '')
        )
        .join('') + `<span class="gc-ticker__sep">✦${MONO}</span>`;

    const probe = document.createElement('div');
    probe.style.display = 'flex';
    probe.innerHTML = html;
    track.innerHTML = '';
    track.appendChild(probe);

    const unitWidth = probe.getBoundingClientRect().width || 1;
    const repeats = Math.max(2, Math.ceil(window.innerWidth / unitWidth) + 1);
    const fullSequence = html.repeat(repeats);

    track.innerHTML = `
      <div style="display:flex">${fullSequence}</div>
      <div style="display:flex" aria-hidden="true">${fullSequence}</div>
    `;
    track.style.animationDuration = `${Math.max(65, (unitWidth * repeats) / 35)}s`;
  }

  async function loadSkyTicker() {
    try {
      const res = await fetch('/api/astrology/current-transits');
      const json = await res.json();
      if (json && json.success && json.data && Array.isArray(json.data.planets)) {
        renderTicker(json.data.planets);
        return;
      }
    } catch (_) {}
    renderTicker(FALLBACK_TICKER_PLANETS);
  }

  /* ==========================================================================
   * 5. LỌC CHUYÊN MỤC & TÌM KIẾM KHÔNG DẤU TIẾNG VIỆT
   * ========================================================================== */
  function normalizeVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function initFilterAndSearch() {
    const tabs = Array.from(document.querySelectorAll('.ks-tab'));
    const cards = Array.from(document.querySelectorAll('.ks-card'));
    const searchInput = $('knowledgeSearchInput');
    const clearBtn = $('ksSearchClear');
    const resultMeta = $('ksResultMeta');
    const emptyState = $('ksEmptyState');
    const resetBtn = $('ksResetFilterBtn');
    const totalStat = $('ksTotalCountStat');

    const total = cards.length;
    if (totalStat) {
      totalStat.textContent = String(total).padStart(2, '0');
    }

    const catCounts = { all: total };
    cards.forEach((card) => {
      const c = card.dataset.cat || 'other';
      catCounts[c] = (catCounts[c] || 0) + 1;

      const artId = card.dataset.articleId;
      const detail = artId && ARTICLE_DETAILS[artId];
      const detailText = detail
        ? [
            detail.title,
            detail.lead,
            detail.tags,
            ...(detail.sections || []).map((s) => `${s.heading} ${s.body}`),
            ...(detail.takeaways || [])
          ].join(' ')
        : '';
      card.dataset.searchIndex = normalizeVi(`${card.textContent} ${detailText}`);
    });

    document.querySelectorAll('[data-count-for]').forEach((badge) => {
      const key = badge.getAttribute('data-count-for');
      badge.textContent = String(catCounts[key] ?? 0);
    });

    let activeCat = 'all';

    function applyFilters() {
      const rawQuery = searchInput ? searchInput.value : '';
      const normQuery = normalizeVi(rawQuery);

      if (clearBtn) {
        clearBtn.hidden = rawQuery.length === 0;
      }

      let visibleCount = 0;
      cards.forEach((card) => {
        const matchCat = activeCat === 'all' || card.dataset.cat === activeCat;
        const matchQuery = !normQuery || (card.dataset.searchIndex || '').includes(normQuery);
        const isShown = matchCat && matchQuery;
        card.hidden = !isShown;
        if (isShown) visibleCount++;
      });

      if (resultMeta) {
        resultMeta.innerHTML = `HIỂN THỊ <strong>${String(visibleCount).padStart(
          2,
          '0'
        )} / ${String(total).padStart(2, '0')}</strong> BÀI VIẾT KIẾN THỨC`;
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCat = tab.dataset.cat || 'all';
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.focus();
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCat = 'all';
        tabs.forEach((t) => {
          const on = t.dataset.cat === 'all';
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (searchInput) searchInput.value = '';
        applyFilters();
      });
    }

    applyFilters();
  }

  /* ==========================================================================
   * 6. KHUNG ĐỌC BÀI VIẾT CHI TIẾT + ĐỒNG BỘ URL RIÊNG (?bai=...) + COPY LINK
   * ========================================================================== */
  function initArticleReaderAndLinks() {
    const modal = $('ksReaderModal');
    const closeBtn = $('ksReaderClose');
    const modalCopyBtn = $('ksReaderCopyBtn');
    if (!modal) return;

    const codeEl = $('ksReaderCode');
    const catEl = $('ksReaderCat');
    const titleEl = $('ksReaderTitle');
    const leadEl = $('ksReaderLead');
    const bodyEl = $('ksReaderBody');
    const takeawaysEl = $('ksReaderTakeaways');
    const tagsEl = $('ksReaderTags');
    const actionLink = $('ksReaderActionLink');

    let currentOpenSlug = null;

    function openArticle(slug, { updateUrl = true } = {}) {
      const data = ARTICLE_DETAILS[slug];
      if (!data) return false;

      currentOpenSlug = slug;

      if (codeEl) codeEl.textContent = data.code;
      if (catEl) catEl.textContent = data.cat;
      if (titleEl) titleEl.textContent = data.title;
      if (leadEl) leadEl.textContent = data.lead;

      if (bodyEl) {
        bodyEl.innerHTML = (data.sections || [])
          .map((sec) => `<div><h3>${sec.heading}</h3><p>${sec.body}</p></div>`)
          .join('');
      }

      if (takeawaysEl) {
        takeawaysEl.innerHTML = (data.takeaways || []).map((item) => `<li>${item}</li>`).join('');
      }

      if (tagsEl) tagsEl.textContent = data.tags || '';
      if (actionLink) {
        actionLink.href = data.ctaHref || '/ban-do-sao.html';
        actionLink.innerHTML = `<span>${data.ctaText || '✦ ĐỐI CHIẾU LÁ SỐ CỦA BẠN'}</span>`;
      }

      if (modalCopyBtn) {
        clearTimeout(modalCopyBtn._copyTimer);
        modalCopyBtn.classList.remove('is-copied');
        modalCopyBtn.innerHTML = '<span>🔗 SAO CHÉP LINK BÀI VIẾT</span>';
      }

      document.title = `${data.title} — Trạm Kiến Thức | THE ASTROLISH`;

      if (updateUrl && window.history && window.history.pushState) {
        const nextUrl = `${window.location.pathname}?bai=${encodeURIComponent(slug)}`;
        if (window.location.search !== `?bai=${encodeURIComponent(slug)}`) {
          window.history.pushState({ articleSlug: slug }, '', nextUrl);
        }
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      modal.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      return true;
    }

    function closeArticle({ updateUrl = true } = {}) {
      currentOpenSlug = null;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      document.title = DEFAULT_PAGE_TITLE;

      if (updateUrl && window.history && window.history.pushState && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('bai')) {
          params.delete('bai');
          const qs = params.toString();
          const cleanUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
          window.history.pushState({}, '', cleanUrl);
        }
      }
    }

    // Nút Sao chép link ngay trên từng thẻ bài viết
    document.querySelectorAll('.ks-copy-btn[data-copy-slug]').forEach((btn) => {
      const defaultHtml = btn.innerHTML;
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const slug = btn.getAttribute('data-copy-slug');
        if (!slug) return;
        const fullUrl = buildArticleUrl(slug);
        await copyTextToClipboard(fullUrl);
        flashCopiedButton(btn, '✓ ĐÃ SAO CHÉP LINK', defaultHtml);
      });
    });

    // Nút Sao chép link bên trong khung đọc chi tiết
    if (modalCopyBtn) {
      const defaultModalCopyHtml = '<span>🔗 SAO CHÉP LINK BÀI VIẾT</span>';
      modalCopyBtn.addEventListener('click', async () => {
        if (!currentOpenSlug) return;
        const fullUrl = buildArticleUrl(currentOpenSlug);
        await copyTextToClipboard(fullUrl);
        flashCopiedButton(
          modalCopyBtn,
          '<span>✓ ĐÃ SAO CHÉP LINK BÀI VIẾT</span>',
          defaultModalCopyHtml
        );
      });
    }

    // Click vào nút "XEM THÊM" hoặc toàn bộ thẻ bài viết để mở khung đọc (giữ nguyên hành vi mở tab mới khi Ctrl/Cmd+Click)
    document.querySelectorAll('.ks-card[data-article-id]').forEach((card) => {
      const slug = card.dataset.articleId;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.ks-copy-btn')) return;
        const link = e.target.closest('a[data-open-slug]');
        if (link && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) {
          return; // Cho phép người dùng mở bài viết trong tab mới bằng đường dẫn riêng
        }
        if (link) e.preventDefault();
        openArticle(slug, { updateUrl: true });
      });

      card.addEventListener('keydown', (e) => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openArticle(slug, { updateUrl: true });
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeArticle({ updateUrl: true }));
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeArticle({ updateUrl: true });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeArticle({ updateUrl: true });
      }
    });

    // Đồng bộ nút Back / Forward của trình duyệt
    window.addEventListener('popstate', () => {
      const slug = new URLSearchParams(window.location.search).get('bai');
      if (slug && ARTICLE_DETAILS[slug]) {
        openArticle(slug, { updateUrl: false });
      } else if (modal.classList.contains('is-open')) {
        closeArticle({ updateUrl: false });
      }
    });

    // Khi người đọc truy cập trực tiếp từ link chia sẻ (?bai=...) -> mở thẳng bài viết đích
    const initialSlug =
      new URLSearchParams(window.location.search).get('bai') ||
      window.location.hash.replace(/^#/, '');
    if (initialSlug && ARTICLE_DETAILS[initialSlug]) {
      openArticle(initialSlug, { updateUrl: false });
    }
  }

  /* ==========================================================================
   * 7. HIỆU ỨNG SCROLL REVEAL & CURTAIN FOOTER PARALLAX
   * ========================================================================== */
  function initRevealAndCurtainFooter() {
    const revealItems = document.querySelectorAll('.rp-reveal');
    document.querySelectorAll('.ks-card.rp-reveal').forEach((card, idx) => {
      card.style.setProperty('--rp-delay', `${(idx % 3) * 85}ms`);
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealItems.forEach((el) => io.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add('is-inview'));
    }

    const curtain = document.querySelector('.gc-page-curtain');
    const footer = $('gcRevealFooter');
    const footerPanel = $('gcFooterPanel');

    if (curtain && footer) {
      const syncFooterSpace = () => {
        if (window.innerWidth <= 980) {
          curtain.style.removeProperty('--footer-reveal-h');
          if (footerPanel) {
            footerPanel.style.transform = '';
            footerPanel.style.opacity = '';
          }
          return;
        }
        const fh = footer.offsetHeight || 500;
        curtain.style.setProperty('--footer-reveal-h', `${fh}px`);
      };

      const updateFooterParallax = () => {
        if (window.innerWidth <= 980 || !footerPanel) return;
        const fh = footer.offsetHeight || 500;
        const rect = curtain.getBoundingClientRect();
        const uncovered = Math.max(0, Math.min(fh, window.innerHeight - rect.bottom));
        const progress = fh > 0 ? uncovered / fh : 1;
        const yOffset = (1 - progress) * 72;
        const scale = 0.94 + progress * 0.06;
        footerPanel.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        footerPanel.style.opacity = String((0.35 + progress * 0.65).toFixed(3));
      };

      syncFooterSpace();
      updateFooterParallax();
      window.addEventListener(
        'resize',
        () => {
          syncFooterSpace();
          updateFooterParallax();
        },
        { passive: true }
      );
      window.addEventListener('scroll', updateFooterParallax, { passive: true });
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
          syncFooterSpace();
          updateFooterParallax();
        }).observe(footer);
      }
    }
  }

  /* ==========================================================================
   * 8. KHỞI CHẠY
   * ========================================================================== */
  initStarCursor();
  initFilterAndSearch();
  initArticleReaderAndLinks();
  initRevealAndCurtainFooter();
  loadSkyTicker();
  setInterval(loadSkyTicker, 60000);
})();
