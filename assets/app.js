const CHAPTERS_PER_PAGE = 10;

// ============================================================
// HỒ SƠ KÝ CHỦ — sửa thông tin hiển thị ngay tại đây
// Chỉ số / tiến độ bên dưới là minh họa phong cách hệ thống,
// bạn đổi số tùy ý, trang tự vẽ lại.
// ============================================================
const OWNER_PROFILE = {
    name: 'Lê Văn Cường',
    avatarLetter: 'C',
    level: 31, // sửa tay khi lên cấp, không lưu ngày sinh trong code
    expPercent: 22,
    title: 'Lập trình viên · Người tu luyện công nghệ',
    realm: 'Không thể dò xét',
    status: 'Đang ẩn mình tu luyện',
    quote: 'Thiên Đạo Thù Cần ắt sẽ ban cho người chăm chỉ quả ngọt xứng đáng.',
    info: [
        ['Họ và tên', 'Lê Văn Cường'],
        ['Thân phận', 'Không thể dò xét'],
        ['Thiên phú', '???'],
        ['Nghề nghiệp', 'Lập trình viên'],
        ['Khu vực', 'Việt Nam'],
        ['Chủ tu', 'Fullstack + AI ứng dụng'],
        ['Phó tu', 'Vọc phần cứng, motor, BLE'],
        ['Sở thích', 'Đọc truyện'],
        ['Phong cách', 'Kiếm khách áo trắng dưới trăng']
    ],
    stats: [
        ['Lập trình', 86],
        ['AI ứng dụng', 68],
        ['Tiên hiệp / truyện chữ', 94],
        ['Phần cứng / điện tử', 74],
        ['Kiên trì cày cuốc', 92],
        ['Tiếng Anh', 42]
    ],
    skills: [
        ['Thiên Đạo Thù Cần', 'SSS', 'Càng chăm chỉ càng mạnh, không bình cảnh'],
        ['Pipeline dịch truyện', 'S', 'Tải truyện, dịch, xuất bản web, gen audio'],
        ['Chẩn đoán motor', 'A', 'Đo đạc tách lỗi từng bước, không đoán mò'],
        ['BLE / Bluetooth LE', 'A', 'Giải mã giao thức thiết bị, dựng app thay thế'],
        ['Tự động hoá', 'S', 'Tool Python, script, workflow một chạm']
    ],
    equipment: [
        ['💻', 'Laptop Ubuntu', 'Pháp bảo chủ tu, chạy pipeline và tool'],
        ['📱', 'iPhone 14 Pro', 'Máy đọc / nghe truyện hằng ngày'],
        ['⌚', 'Huawei Watch GT6', 'Đang nghiên cứu app chỉ đường tự làm'],
        ['📖', 'Tàng Kinh Các', 'Web đọc truyện cá nhân, 1.200+ chương']
    ],
    quests: [
        ['Lộ trình 6 tháng Fullstack + AI ứng dụng', 35],
        ['Pipeline truyện tiên hiệp: dịch → web → audio', 62],
        ['App thay thế chống trộm xe Pitech Fox', 78],
        ['App chỉ đường tự làm cho Watch GT6', 20]
    ],
    achievements: [
        '🏆 Dựng Tàng Kinh Các từ con số 0',
        '⚔️ Giải mã giao thức khoá chống trộm xe',
        '🎧 Audio Studio gen truyện song song nhiều luồng',
        '🛠️ Hồi sinh máy bơm, quạt, motor đủ loại',
        '🌙 Đọc truyện hệ thống tới chương nghìn'
    ]
};

let ownerImagesPromise = null;
function ensureOwnerImages() {
    if (window.OWNER_IMAGES) return Promise.resolve(window.OWNER_IMAGES);
    if (!ownerImagesPromise) {
        ownerImagesPromise = new Promise(resolve => {
            const script = document.createElement('script');
            script.src = './assets/owner-images.js?v=20261219q';
            script.onload = () => resolve(window.OWNER_IMAGES || {});
            script.onerror = () => resolve({});
            document.head.appendChild(script);
        });
    }
    return ownerImagesPromise;
}
function applyOwnerImages() {
    const images = window.OWNER_IMAGES || {};
    const wrap = document.querySelector('.sys-dragon-wrap');
    if (!wrap) return;
    if (images.dragon && !wrap.querySelector('.sys-dragon')) {
        const dragon = document.createElement('img');
        dragon.className = 'sys-dragon';
        dragon.src = images.dragon;
        dragon.alt = '';
        dragon.setAttribute('aria-hidden', 'true');
        wrap.insertBefore(dragon, wrap.firstChild);
    }
    const avatar = wrap.querySelector('.sys-avatar');
    if (images.avatar && avatar && !avatar.querySelector('img')) {
        avatar.innerHTML = `<img src="${images.avatar}" alt="Avatar ký chủ">`;
    }
}

function renderOwnerProfile() {
    const el = document.getElementById('ownerProfile');
    if (!el) return;
    if (el.dataset.rendered === 'owner-v2' && el.querySelector('.character-profile')) return;
    el.innerHTML = `
    <main class="character-profile">
      <header class="character-profile__heading"><span></span><h1>Nhân vật chí</h1><span></span></header>
      <p class="character-profile__notice"><strong>Đinh!</strong> Ký chủ đã liên kết · thiên cơ bất khả tiết lộ</p>
      <section class="character-hero">
        <div class="character-hero__banner"></div>
        <div class="character-hero__body">
          <div class="character-identity">
            <div class="character-avatar" aria-hidden="true">L</div>
            <div class="character-identity__text"><h2>Lê Văn Cường</h2><p>Bổn danh · Cường</p></div>
            <div class="character-tags"><span>Lv.31</span><span>Lập trình viên</span><span>Ký chủ</span></div>
          </div>
        </div>
      </section>
      <section class="character-strip" aria-label="Chỉ số tổng quan">
        <div><strong>86<small>/100</small></strong><span>Thần thức</span></div>
        <div><strong>68<small>/100</small></strong><span>Ngộ tính</span></div>
        <div><strong>92<small>/100</small></strong><span>Kiên trì</span></div>
      </section>
      <div class="character-content-grid">
        <div class="character-column">
          <section class="character-card"><h3>Thân thế</h3>
            <dl class="character-kv">
              <div><dt>Họ tên</dt><dd>Lê Văn Cường</dd></div>
              <div><dt>Thân phận</dt><dd>Không thể dò xét</dd></div>
              <div><dt>Nghề nghiệp</dt><dd>Lập trình viên</dd></div>
              <div><dt>Chủ tu</dt><dd>Fullstack + AI ứng dụng</dd></div>
              <div><dt>Phó tu</dt><dd>Phần cứng, motor, BLE</dd></div>
              <div><dt>Khu vực</dt><dd>Việt Nam</dd></div>
            </dl>
          </section>
          <section class="character-card"><h3>Chỉ số</h3>
            <div class="character-attrs">
              ${[['Thần thức',86,'red'],['Ngộ tính',68,'gold'],['Nhục thân',74,'cyan'],['Kiên trì',92,'red'],['Tiếng Anh',42,'cyan']].map(([name,value,color]) => `
                <div class="character-attr"><div><span>${name}</span><strong>${value}<small>/100</small></strong></div><div class="character-track"><i class="${color}" style="width:${value}%"></i></div></div>`).join('')}
            </div>
          </section>
          <section class="character-card"><h3>Trang bị</h3>
            <div class="character-chips"><span>Laptop Ubuntu</span><span>iPhone 14 Pro</span><span>Huawei Watch GT6</span><span>Tàng Kinh Các</span></div>
          </section>
        </div>
        <div class="character-column">
          <section class="character-card"><h3>Công pháp</h3>
            <div class="character-list">
              <div><strong>Thiên Đạo Thù Cần</strong><span>SSS · Càng chăm chỉ càng mạnh, không bình cảnh</span></div>
              <div><strong>Pipeline dịch truyện</strong><span>S · Tải truyện, dịch, xuất bản web và audio</span></div>
              <div><strong>Chẩn đoán motor</strong><span>A · Đo đạc tách lỗi từng bước</span></div>
              <div><strong>BLE / Bluetooth LE</strong><span>A · Giải mã giao thức thiết bị</span></div>
            </div>
          </section>
          <section class="character-card"><h3>Thần thông</h3>
            <div class="character-list">
              <div><strong>Đa luồng</strong><span>Xử lý pipeline truyện và audio song song</span></div>
              <div><strong>Tự động hoá</strong><span>Tool Python, script và workflow một chạm</span></div>
              <div><strong>Vọc phần cứng</strong><span>Hồi sinh motor, quạt, máy bơm và thiết bị đủ loại</span></div>
            </div>
          </section>
          <section class="character-card"><h3>Thành tựu · từ khoá</h3>
            <div class="character-chips"><span>Dựng Tàng Kinh Các</span><span>Giải mã khoá xe</span><span>Audio Studio</span><span>Phục hồi motor</span></div>
          </section>
        </div>
      </div>
    </main>`;
    el.dataset.rendered = 'owner-v2';
}

function animateSysCounts(root) {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('.sys-count').forEach(el => {
        const target = Number(el.dataset.count) || 0;
        const suffix = el.dataset.suffix || '';
        if (reduceMotion) { el.textContent = target + suffix; return; }
        const start = performance.now();
        const duration = 750;
        const tick = now => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}



let storiesData = [];
let audioStoriesData = [];
let currentStory = null;
let currentAudioStory = null;
let currentPageIndex = 1;
let currentReaderFontSize = 20;
let currentReaderLineHeight = 1.8;
let currentFontFamilyMode = 0;
let currentReaderMode = 'group';
let currentChapterIndex = 0;
let activeGenre = 'ALL';
let storySortMode = 'recent';

const fontFamilies = [
    "'Plus Jakarta Sans', sans-serif",
    "'Lora', Georgia, serif",
    "'Be Vietnam Pro', sans-serif"
];

let currentAudioIndex = 0;
let audioPlayerEl = null;
let autoNextEnabled = true;
let isFetchingNextPage = false;
let progressSaveTimer = null;
let autoNextBlockedUntil = 0;
let readerChromeVisible = false;
let readerChromeTimer = null;
let readerToastTimer = null;
let readerProgressDragging = false;
let currentChapterFile = null;
let currentChapterTitle = '';
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const viewHome = document.getElementById('viewHome');
const viewOwner = document.getElementById('viewOwner');
const viewAudioHome = document.getElementById('viewAudioHome');
const viewDetail = document.getElementById('viewDetail');
const viewReader = document.getElementById('viewReader');
const viewAudio = document.getElementById('viewAudio');

const storyGrid = document.getElementById('storyGrid');
const audioGrid = document.getElementById('audioGrid');
const searchInput = document.getElementById('searchInput');
const searchAudioInput = document.getElementById('searchAudioInput');
const genreContainer = document.getElementById('genreContainer');
const storyDetailContent = document.getElementById('storyDetailContent');
const storyCountBadge = document.getElementById('storyCountBadge');
const audioCountBadge = document.getElementById('audioCountBadge');
const storySort = document.getElementById('storySort');
const continueReading = document.getElementById('continueReading');
const continueAudio = document.getElementById('continueAudio');

const chaptersContainer = document.getElementById('chapters');
const storyInfo = document.getElementById('storyInfo');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');

const prevButton = document.getElementById('prevButton');
const nextButton = document.getElementById('nextButton');
const prevButtonBottom = document.getElementById('prevButtonBottom');
const nextButtonBottom = document.getElementById('nextButtonBottom');
const chapterSelect = document.getElementById('chapterSelect');
const readerTopTitle = document.getElementById('readerTopTitle');

function cleanChapterTitle(title, fallback) {
    const cleaned = String(title || '')
        .replace(/^\s*[#>*\-]+\s*/, '')
        .replace(/\s+—\s+/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();
    return cleaned || fallback;
}

function cleanChapterText(text) {
    let t = String(text || '').trim();
    const wrapQuote = (q) => {
        q = q.trim();
        if (!q || q.startsWith('“')) return q;
        return '“' + q.replace(/”$/, '') + '”';
    };
    if (/^[—–]\s*/.test(t)) return wrapQuote(t.replace(/^[—–]\s*/, ''));
    t = t.replace(/(:\s*)[—–]\s*([^.!?…]+[.!?…]?)/g, (m, a, b) => a + wrapQuote(b));
    t = t.replace(/([.!?…]\s+)[—–]\s*([^.!?…]+[.!?…]?)/g, (m, a, b) => a + wrapQuote(b));
    return t
        .replace(/—+\s*$/g, '…')
        .replace(/\s+—\s+/g, ', ')
        .replace(/([\p{L}])—([\p{L}])/gu, '$1, $2')
        .replace(/—/g, ', ');
}

function getChapterNumberFromRoute(story, value) {
    if (!story || !Array.isArray(story.chapters)) return -1;
    const decoded = decodeURIComponent(value || '');
    const byFile = story.chapters.indexOf(decoded);
    if (byFile >= 0) return byFile;
    const num = Number(decoded);
    if (Number.isInteger(num)) {
        const idx = num - getFirstChapNum(story);
        if (idx >= 0 && idx < story.chapters.length) return idx;
    }
    return -1;
}

function getFirstChapNum(story) {
    const firstChapterFile = story?.chapters?.[0] || '';
    const chapterNumber = firstChapterFile.match(/chapter_(\d+)/i);
    if (chapterNumber) return parseInt(chapterNumber[1], 10);
    if (!story || story.first_chap === undefined || story.first_chap === null) return 1;
    const parsed = parseInt(story.first_chap, 10);
    return isNaN(parsed) ? 1 : parsed;
}

document.addEventListener('DOMContentLoaded', async () => {
    const y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();
    audioPlayerEl = document.getElementById('htmlAudioPlayer');
    setupEventListeners();
    setupAudioEvents();
    setupAutoNextChapter();
    setupReaderToolbar();
    restorePreferences();
    await loadStories();
    handleRouting();
});

window.addEventListener('hashchange', handleRouting);

let lastRouteOrder = 0;
function handleRouting() {
    document.documentElement.classList.remove('booting');
    const hash = window.location.hash.replace('#', '') || 'home';
    const parts = hash.split('/');
    const routeOrder = { home: 0, owner: 1, 'audio-home': 2, story: 3, read: 4, audio: 5 }[parts[0]] ?? 0;
    document.documentElement.style.setProperty('--page-from-x', routeOrder >= lastRouteOrder ? '26px' : '-26px');
    lastRouteOrder = routeOrder;
    document.body.classList.toggle('reading-mode', parts[0] === 'read');

    if (!viewReader.classList.contains('hidden')) {
        if (progressSaveTimer) clearTimeout(progressSaveTimer);
        saveReadingProgress();
    }
    if (parts[0] !== 'read') {
        closeReaderSheets();
        toggleReaderMenu(false);
        setReaderChromeVisible(false);
    }
    viewHome.classList.add('hidden');
    if (viewOwner) viewOwner.classList.add('hidden');
    viewAudioHome.classList.add('hidden');
    viewDetail.classList.add('hidden');
    viewReader.classList.add('hidden');
    viewAudio.classList.add('hidden');

    document.getElementById('navHome').classList.remove('active');
    document.getElementById('navAudioHome').classList.remove('active');
    document.getElementById('navOwner')?.classList.remove('active');

    if (parts[0] === 'home' || parts[0] === '') {
        viewHome.classList.remove('hidden');
        document.getElementById('navHome').classList.add('active');
        document.title = "Tàng Kinh Các · Thư viện truyện cá nhân";
        window.scrollTo(0, 0);
    }
    else if (parts[0] === 'audio-home') {
        viewAudioHome.classList.remove('hidden');
        document.getElementById('navAudioHome').classList.add('active');
        renderContinueAudio();
        document.title = "Kho Audio .MP3 - Tàng Kinh Các";
        window.scrollTo(0, 0);
    }
    else if (parts[0] === 'story' && parts[1]) {
        showStoryDetail(parts[1]);
        window.scrollTo(0, 0);
    } 
    else if (parts[0] === 'read' && parts[1]) {
        const storyId = parts[1];
        if (parts[2] === 'page' && parts[3]) {
            currentReaderMode = 'group';
            showReader(storyId, parseInt(parts[3], 10), null, false, 'group');
        } else if (parts[2] === 'resume' && parts[3]) {
            const story = storiesData.find(s => s.id === storyId);
            const chapterIndex = story ? getChapterNumberFromRoute(story, parts[3]) : -1;
            const chapterFile = chapterIndex >= 0 ? story.chapters[chapterIndex] : decodeURIComponent(parts[3]);
            const pageNum = chapterIndex >= 0 ? Math.floor(chapterIndex / CHAPTERS_PER_PAGE) + 1 : 1;
            const progress = getReadingProgress(storyId);
            currentReaderMode = progress?.readerMode === 'single' ? 'single' : 'group';
            showReader(storyId, pageNum, chapterFile, true, currentReaderMode);
        } else if (parts[2] === 'chapter' && parts[3]) {
            const story = storiesData.find(s => s.id === storyId);
            const chapterIndex = story ? getChapterNumberFromRoute(story, parts[3]) : -1;
            const chapterFile = chapterIndex >= 0 ? story.chapters[chapterIndex] : decodeURIComponent(parts[3]);
            const pageNum = chapterIndex >= 0 ? Math.floor(chapterIndex / CHAPTERS_PER_PAGE) + 1 : 1;
            currentReaderMode = 'single';
            showReader(storyId, pageNum, chapterFile, false, 'single');
        } else if (parts[2]) {
            const story = storiesData.find(s => s.id === storyId);
            if (story && story.chapters) {
                const chapIdx = getChapterNumberFromRoute(story, parts[2]);
                const chapterFile = chapIdx >= 0 ? story.chapters[chapIdx] : decodeURIComponent(parts[2]);
                const pageNum = chapIdx !== -1 ? Math.floor(chapIdx / CHAPTERS_PER_PAGE) + 1 : 1;
                currentReaderMode = 'group';
                showReader(storyId, pageNum, chapterFile, false, 'group');
            }
        }
    }
    else if (parts[0] === 'audio' && parts[1]) {
        const storyId = parts[1];
        const trackIndex = parts[2] ? parseInt(parts[2], 10) : 0;
        showAudioPlayerView(storyId, trackIndex);
    }
}

async function loadStories() {
    try {
        const response = await fetch('./data/stories.json');
        if (!response.ok) throw new Error('Không thể tải file stories.json');
        const allData = await response.json();
        
        const allTextStories = allData.filter(s => s.chapters && s.chapters.length > 0);
        const baseIds = new Set(allTextStories.map(s => s.id));
        storiesData = allTextStories.filter(s => {
            if (/_v2$/i.test(s.id) && baseIds.has(s.id.replace(/_v2$/i, ''))) return false;
            return true;
        });
        audioStoriesData = allData.filter(s => s.audioFiles && s.audioFiles.length > 0);

        const statStories = document.getElementById('homeStatStories');
        const statChapters = document.getElementById('homeStatChapters');
        if (statStories) statStories.textContent = storiesData.length;
        if (statChapters) statChapters.textContent = storiesData.reduce((sum, s) => sum + (s.chapters ? s.chapters.length : 0), 0).toLocaleString('vi-VN');
        renderGenres();
        renderStoryGrid(getFilteredStories()); renderContinueStrip(); renderLatestStrip();
        renderMobileFeatured();
        renderAudioGrid(audioStoriesData);
        renderContinueReading();
        renderContinueAudio();
        const audioSearchBox = document.querySelector('#viewAudioHome .search-box');
        if (audioSearchBox) audioSearchBox.classList.toggle('hidden', audioStoriesData.length === 0);
    } catch (err) {
        console.error(err);
        storyGrid.innerHTML = `<p style="color: #ef4444; grid-column: 1/-1; text-align: center; padding: 30px;">Không tìm thấy dữ liệu truyện.</p>`;
    }
}

function renderStoryGrid(stories) {
    storyGrid.innerHTML = '';
    storyCountBadge.textContent = `${stories.length} truyện`;
    
    if (stories.length === 0) {
        storyGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 30px;">Không tìm thấy truyện chữ phù hợp.</p>';
        return;
    }

    const elements = [['Kim','⚔','#fbbf24'],['Mộc','❀','#4ade80'],['Thủy','≋','#38bdf8'],['Hỏa','♨','#fb7185'],['Thổ','⬢','#d97706'],['Phong','༄','#5eead4'],['Lôi','ϟ','#c4b5fd']];
    stories.forEach(story => {
        const card = document.createElement('a');
        const totalChaps = story.chapters ? story.chapters.length : 0;
        const rank = totalChaps >= 1000 ? 'SSS' : totalChaps >= 500 ? 'SS' : totalChaps >= 400 ? 'S' : totalChaps >= 250 ? 'A' : 'B';
        let hash = 0;
        const title = String(story.title || story.id || '');
        for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
        const [elName, elIcon, elColor] = elements[hash % elements.length];
        const talent = Math.min(100, Math.round(totalChaps / 12));
        card.className = `story-card talent-card talent-rank-${rank.toLowerCase()}`;
        card.href = `#story/${encodeURIComponent(story.id)}`;
        card.style.setProperty('--talent', elColor);
        const genresTags = Array.isArray(story.genres) ? story.genres.filter(g => g !== 'Khác').slice(0, 2).map(g => `<span class="tag">${g}</span>`).join('') : '';
        const cover = getCoverUrl(story);
        card.innerHTML = `
            <div class="talent-top">
                <span class="talent-rank">${rank}</span>
                <span class="talent-element">${elIcon} ${elName} hệ</span>
            </div>
            <div class="talent-cover">
                <img src="${cover}" alt="Bìa truyện ${story.title}" loading="lazy" onerror="this.onerror=null;this.src='./assets/cover-placeholder.svg'">
            </div>
            <div class="story-card-body">
                <div class="story-card-title">${story.title}</div>
                ${story.author && story.author !== 'Đang cập nhật' ? `<div class="story-card-author">${story.author}</div>` : ''}<div class="story-card-chapters">● ${totalChaps.toLocaleString('vi-VN')} chương</div>
                ${genresTags ? `<div class="talent-tags">${genresTags}</div>` : ''}
                <div class="talent-stats">
                    <div><span>Số chương</span><strong>${totalChaps.toLocaleString('vi-VN')}</strong></div>
                    <div><span>Trạng thái</span><strong>${story.status || 'Đang ra'}</strong></div>
                </div>
                <div class="talent-bar" aria-hidden="true"><span style="--w:${talent}%"></span></div>
                <div class="talent-foot"><span>Thiên phú ${talent}</span><span>Khai mở →</span></div>
            </div>
        `;
        storyGrid.appendChild(card);
    });
}

function renderMobileFeatured() {
    const featured = storiesData.find(story => story.id === 'bat-dau-can-cau-ca') || storiesData[0];
    if (!featured) return;
    const cover = document.getElementById('mobileFeaturedCover');
    const title = document.getElementById('mobileFeaturedTitle');
    const genres = document.getElementById('mobileFeaturedGenres');
    const desc = document.getElementById('mobileFeaturedDesc');
    const read = document.getElementById('mobileFeaturedRead');
    if (cover) cover.src = getCoverUrl(featured);
    if (title) title.textContent = featured.title || 'Tàng Kinh Các';
    if (genres) genres.textContent = Array.isArray(featured.genres) ? featured.genres.filter(g => g !== 'Khác').slice(0, 3).join(' · ') : 'Truyện nổi bật';
    if (desc) desc.textContent = featured.description && featured.description !== 'Mô tả đang được cập nhật...' ? featured.description : 'Một tác phẩm đang được độc giả yêu thích.';
    if (read) read.href = `#story/${encodeURIComponent(featured.id)}`;
}

function renderAudioGrid(audioStories) {
    audioGrid.innerHTML = '';
    audioCountBadge.textContent = `${audioStories.length} bộ`;
    
    if (audioStories.length === 0) {
        audioGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 30px;">Chưa có bộ audio nào.</p>';
        return;
    }

    audioStories.forEach(story => {
        const card = document.createElement('a');
        card.className = 'story-card';
        const lastTrack = Number(localStorage.getItem(`last_audio_${story.id}`));
        card.href = `#audio/${encodeURIComponent(story.id)}/${Number.isInteger(lastTrack) && lastTrack >= 0 ? lastTrack : 0}`;

        const totalTracks = story.audioFiles ? story.audioFiles.length : 0;
        const cover = getCoverUrl(story);

        card.innerHTML = `
            <img src="${cover}" alt="Bìa audio ${story.title}" loading="lazy" onerror="this.onerror=null;this.src='./assets/cover-placeholder.svg'">
            <div class="story-card-body">
                <div style="margin-bottom: 4px;"><span class="tag audio-tag">Audio .MP3</span></div>
                <div class="story-card-title">${story.title}</div>
                <div class="story-card-meta">
                    <span>${totalTracks} tập</span>
                    <span style="color: #10b981; font-weight: 600;">Nghe ngay</span>
                </div>
            </div>
        `;
        audioGrid.appendChild(card);
    });
}

function renderGenres() {
    const genresSet = new Set();
    storiesData.forEach(s => {
        if (Array.isArray(s.genres)) s.genres.forEach(g => genresSet.add(g));
    });
    
    genreContainer.innerHTML = '<button class="genre-btn" type="button" data-genre="ALL" aria-pressed="true">Tất cả</button>';
    genreContainer.querySelector('[data-genre="ALL"]').classList.add('active');
    genresSet.forEach(genre => {
        const btn = document.createElement('button');
        btn.className = 'genre-btn';
        btn.type = 'button';
        btn.dataset.genre = genre;
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = genre;
        btn.onclick = () => filterByGenre(genre, btn);
        genreContainer.appendChild(btn);
    });
}

function filterByGenre(genre, btnElement) {
    activeGenre = genre;
    genreContainer.querySelectorAll('.genre-btn').forEach(b => {
        b.classList.toggle('active', b === btnElement);
        b.setAttribute('aria-pressed', String(b === btnElement));
    });
    renderStoryGrid(getFilteredStories());
}

function getFilteredStories() {
    const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase(); const term = norm(searchInput.value.trim());
    const filtered = storiesData.filter(story => {
        const matchesGenre = activeGenre === 'ALL' ||
            (Array.isArray(story.genres) && story.genres.includes(activeGenre));
        const matchesSearch = `${story.title || ''} ${story.author || ''}`
            .toLowerCase(); const matchesSearch2 = norm(`${story.title||''} ${story.author||''}`).includes(term);
        return matchesGenre && matchesSearch2;
    });

    if (storySortMode === 'title') {
        filtered.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'vi'));
    } else if (storySortMode === 'chapters') {
        filtered.sort((a, b) => (b.chapters?.length || 0) - (a.chapters?.length || 0));
    }

    return filtered;
}

function getCoverUrl(story) {
    const cover = story.cover || '';
    if (cover && !cover.includes('picsum.photos')) return cover;
    const title = String(story.title || story.id || 'Tàng Kinh Các');
    let hash = 0;
    for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
    const hues = [222, 262, 174, 16, 336, 199, 84, 280];
    const hue = hues[hash % hues.length];
    const words = title.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
        if ((line + ' ' + w).trim().length > 17 && line) { lines.push(line.trim()); line = w; }
        else line += ' ' + w;
        if (lines.length === 3) break;
    }
    if (line.trim() && lines.length < 4) lines.push(line.trim());
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const tspans = lines.map((l, i) => `<tspan x='200' dy='${i === 0 ? 0 : 42}'>${esc(l)}</tspan>`).join('');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},55%,28%)'/><stop offset='1' stop-color='hsl(${(hue + 40) % 360},60%,14%)'/></linearGradient></defs><rect width='400' height='600' fill='url(#g)'/><text x='200' y='${300 - lines.length * 21}' fill='#f8fafc' font-family='Georgia,serif' font-size='34' font-weight='700' text-anchor='middle'>${tspans}</text><text x='200' y='540' fill='rgba(248,250,252,0.75)' font-family='Georgia,serif' font-size='19' text-anchor='middle'>Tàng Kinh Các</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function getReadingProgress(storyId) {
    try {
        const value = localStorage.getItem(`reading_progress_${storyId}`);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        console.error('Không thể đọc tiến độ truyện đã lưu:', error);
        return null;
    }
}

function setStoredJson(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Không thể lưu cài đặt hoặc tiến độ đọc:', error);
    }
}

function renderContinueReading() {
    const items = storiesData
        .map(story => ({ story, progress: getReadingProgress(story.id) }))
        .filter(item => item.progress && !item.progress.finished && item.story.chapters.includes(item.progress.chapterFile))
        .sort((a, b) => (b.progress.updatedAt || 0) - (a.progress.updatedAt || 0))
        .slice(0, 5);

    if (!items.length) {
        continueReading.classList.add('hidden');
        continueReading.innerHTML = '';
        return;
    }

    continueReading.classList.remove('hidden');
    continueReading.innerHTML = `
        <div>
            <span class="eyebrow">ĐỌC TIẾP</span>
            ${items.map(({ story, progress: saved }) => {
                const index = story.chapters.indexOf(saved.chapterFile);
                const chapterNumber = getFirstChapNum(story) + index;
                const resumeRoute = `#read/${encodeURIComponent(story.id)}/resume/${chapterNumber}`;
                return `<div class="continue-item">
                    <h2>${story.title}</h2>
                    <p>Chương ${chapterNumber} · Tiếp tục từ vị trí đã lưu</p>
                    <a class="btn-read-start" href="${resumeRoute}">Tiếp tục đọc →</a>
                </div>`;
            }).join('')}
        </div>
    `;
}

function renderContinueAudio() {
    const recent = audioStoriesData
        .map(story => {
            const storedIndex = localStorage.getItem(`last_audio_${story.id}`);
            return {
                story,
                index: storedIndex === null ? -1 : Number(storedIndex),
                updatedAt: Number(localStorage.getItem(`last_audio_time_${story.id}`)) || 0
            };
        })
        .filter(item => Number.isInteger(item.index) && item.index >= 0 && item.index < item.story.audioFiles.length)
        .sort((a, b) => b.updatedAt - a.updatedAt)[0];

    if (!recent) {
        continueAudio.classList.add('hidden');
        continueAudio.innerHTML = '';
        return;
    }

    const track = recent.story.audioFiles[recent.index];
    continueAudio.classList.remove('hidden');
    continueAudio.innerHTML = `
        <div>
            <span class="eyebrow">NGHE TIẾP</span>
            <h2>${recent.story.title}</h2>
            <p>${track.title || `Tập ${recent.index + 1}`}</p>
        </div>
        <a class="btn-read-start" href="#audio/${encodeURIComponent(recent.story.id)}/${recent.index}">Mở trình phát →</a>
    `;
}

function saveReadingProgress() {
    if (viewReader.classList.contains('hidden') || !currentStory) return;
    const blocks = Array.from(chaptersContainer.querySelectorAll('.single-chapter-block'));
    const currentBlock = blocks.find(block => block.getBoundingClientRect().bottom > window.innerHeight * 0.3);
    if (!currentBlock) return;

    const progress = {
        chapterFile: currentBlock.dataset.chapterFile,
        readerMode: currentReaderMode,
        offset: Math.max(0, window.scrollY - (currentBlock.getBoundingClientRect().top + window.scrollY)),
        finished: currentBlock.dataset.chapterFile === currentStory.chapters[currentStory.chapters.length - 1] && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80,
        updatedAt: Date.now()
    };
    setStoredJson(`reading_progress_${currentStory.id}`, progress);
    updateReaderChapterTitle();
}

function scheduleProgressSave() {
    if (progressSaveTimer) clearTimeout(progressSaveTimer);
    progressSaveTimer = setTimeout(() => {
        saveReadingProgress();
        renderContinueReading();
    }, 3000);
}

function restorePreferences() {
    const theme = localStorage.getItem('site_theme');
    if (theme === 'light') document.body.classList.add('theme-light');
    if (localStorage.getItem('soft_theme') === 'on') {
        document.body.classList.add('theme-soft');
        const softBtn = document.getElementById('softThemeBtn');
        if (softBtn) softBtn.setAttribute('aria-pressed', 'true');
    }
    document.querySelector('.icon-theme').textContent = theme === 'light' ? '☀️' : '🌙';

    const savedSettings = getReadingSettings();
    currentReaderFontSize = savedSettings.fontSize;
    currentFontFamilyMode = savedSettings.fontFamilyMode;
    currentReaderLineHeight = savedSettings.lineHeight;
    document.body.classList.remove('reader-theme-dark', 'reader-theme-gray', 'reader-theme-sepia', 'reader-theme-light', 'reader-theme-green');
    document.body.classList.add(`reader-theme-${savedSettings.readerTheme}`);
    document.querySelectorAll('.r-theme-btn').forEach(btn => {
        const active = btn.dataset.rtheme === savedSettings.readerTheme;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    document.documentElement.style.setProperty('--font-size-reader', `${currentReaderFontSize}px`);
    document.documentElement.style.setProperty('--font-family-reader', fontFamilies[currentFontFamilyMode]);
    document.documentElement.style.setProperty('--reader-line-height', String(currentReaderLineHeight));
    document.getElementById('fontSizeDisplay').textContent = `${currentReaderFontSize}`;
    document.getElementById('fontSizeRange').value = currentReaderFontSize;
    document.getElementById('btnFontDec').disabled = currentReaderFontSize <= 14;
    document.getElementById('btnFontInc').disabled = currentReaderFontSize >= 28;
    updateReaderFontChoice();
    updateReaderLineChoice();
    updateDayNightButton();
}

function getReadingSettings() {
    const defaults = { fontSize: 20, fontFamilyMode: 0, readerTheme: 'dark', lineHeight: 1.8 };
    try {
        const value = JSON.parse(localStorage.getItem('reader_settings') || '{}');
        return {
            fontSize: Number.isInteger(value.fontSize) && value.fontSize >= 14 && value.fontSize <= 28 ? value.fontSize : defaults.fontSize,
            fontFamilyMode: Number.isInteger(value.fontFamilyMode) && value.fontFamilyMode >= 0 && value.fontFamilyMode < fontFamilies.length ? value.fontFamilyMode : defaults.fontFamilyMode,
            readerTheme: ['dark', 'gray', 'sepia', 'light', 'green'].includes(value.readerTheme) ? value.readerTheme : defaults.readerTheme,
            lineHeight: [1.6, 1.8, 2].includes(value.lineHeight) ? value.lineHeight : defaults.lineHeight
        };
    } catch (error) {
        console.error('Không thể đọc cài đặt đọc đã lưu:', error);
        return defaults;
    }
}

function saveReadingSettings() {
    const activeTheme = document.querySelector('.r-theme-btn.active')?.dataset.rtheme || 'dark';
    setStoredJson('reader_settings', {
        fontSize: currentReaderFontSize,
        fontFamilyMode: currentFontFamilyMode,
        readerTheme: activeTheme,
        lineHeight: currentReaderLineHeight
    });
}

function showStoryDetail(storyId) {
    currentStory = storiesData.find(s => s.id === storyId);
    if (!currentStory) return;

    viewDetail.classList.remove('hidden');
    document.title = `${currentStory.title} - Chi tiết`;
    requestAnimationFrame(() => window.scrollTo(0, 0));
    setTimeout(() => window.scrollTo(0, 0), 100);

    const genresTags = Array.isArray(currentStory.genres) ? currentStory.genres.filter(g => g !== 'Khác').map(g => `<span class="tag">${g}</span>`).join('') : '';
    const firstChapNum = getFirstChapNum(currentStory);
    const totalChapters = currentStory.chapters ? currentStory.chapters.length : 0;
    const savedProgress = getReadingProgress(currentStory.id);
    const savedIndex = savedProgress ? currentStory.chapters.indexOf(savedProgress.chapterFile) : -1;
    const cover = getCoverUrl(currentStory);
    currentReaderMode = getStoredReaderMode(currentStory.id);
    const firstChapter = currentStory.chapters[0];
    const startRoute = getReaderRoute(currentStory.id, firstChapter, currentReaderMode);
    const readStoryBtn = document.getElementById('readStoryBtn');
    if (readStoryBtn) {
        readStoryBtn.onclick = () => {
            window.location.hash = startRoute.slice(1);
        };
    }
    const downloadStoryBtn = document.getElementById('downloadStoryBtn');
    if (downloadStoryBtn) {
        downloadStoryBtn.onclick = () => alert('Đang chuẩn bị tải truyện');
    }
    storyDetailContent.innerHTML = `
        <section class="story-mobile-hero">
            <img class="story-mobile-hero-cover" src="${cover}" alt="Bìa truyện ${currentStory.title}">
            <div class="story-mobile-hero-shade"></div>
            <button class="story-mobile-back" type="button" onclick="window.location.hash='home'" aria-label="Quay lại">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div class="story-mobile-hero-actions">
                <button type="button" aria-label="Chia sẻ" onclick="document.getElementById('shareStoryBtn')?.click()">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 11l8-5M8 13l8 5"/></svg>
                </button>
                <button type="button" aria-label="Lưu truyện">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>
                </button>
            </div>
            <div class="story-mobile-hero-info">
                <h1>${currentStory.title}</h1>
                ${currentStory.author ? `<p>Tác giả: ${currentStory.author}</p>` : ''}
                <div class="detail-tags">${genresTags}</div>
            </div>
        </section>
        <section class="story-mobile-stats" aria-label="Thông tin truyện">
            <div><strong>${totalChapters}</strong><span>Chương</span></div>
            <div><strong>${currentStory.status || 'Đang ra'}</strong><span>Trạng thái</span></div>
            <div><strong>${savedIndex >= 0 ? firstChapNum + savedIndex : '—'}</strong><span>Đang đọc</span></div>
        </section>
        <div class="detail-tabs" role="tablist" aria-label="Thông tin truyện">
            <button class="active" type="button" role="tab" aria-selected="true" data-detail-tab="info">Thông tin</button>
            <button type="button" role="tab" aria-selected="false" data-detail-tab="chapters">Chương (${totalChapters})</button>
        </div>
        ${currentStory.description ? `<section class="detail-desc"><h2>Giới thiệu</h2><p>${currentStory.description}</p></section>` : ''}
    `;
    storyDetailContent.querySelectorAll('[data-detail-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
            storyDetailContent.querySelectorAll('[data-detail-tab]').forEach(item => {
                const active = item === tab;
                item.classList.toggle('active', active);
                item.setAttribute('aria-selected', String(active));
            });
            if (tab.dataset.detailTab === 'chapters') {
                document.querySelector('.chapter-list-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    const shareBtn = document.getElementById('shareStoryBtn');
    if (shareBtn) {
        shareBtn.onclick = async () => {
            const url = window.location.href;
            try {
                if (navigator.share) await navigator.share({ title: currentStory.title, url });
                else { await navigator.clipboard.writeText(url); shareBtn.textContent = 'Đã sao chép liên kết'; }
            } catch (error) { console.error('Không thể chia sẻ:', error); }
        };
    }
    const startGroup = savedIndex >= 0 ? Math.floor(savedIndex / 10) + 1 : 1;
    renderChapterGroups(totalChapters, startGroup);
    renderChapterListForGroup(startGroup);
    updateReadingModeChoices();
    document.querySelectorAll('.reading-mode-btn').forEach(button => {
        button.onclick = () => {
            currentReaderMode = button.dataset.readingMode;
            try {
                localStorage.setItem(`reader_mode_${currentStory.id}`, currentReaderMode);
            } catch (error) {
                console.error('Không thể lưu chế độ đọc:', error);
            }
            updateReadingModeChoices();
            renderChapterGroups(totalChapters);
            renderChapterListForGroup(1);
            const firstChapter = currentStory.chapters[0];
            const startLink = storyDetailContent.querySelector('.btn-read-start');
            startLink.href = getReaderRoute(currentStory.id, firstChapter, currentReaderMode);
        };
    });
    const jumpInput = document.getElementById('chapterJumpInput');
    jumpInput.min = firstChapNum;
    jumpInput.max = firstChapNum + totalChapters - 1;
    jumpInput.value = '';
    document.getElementById('chapterJumpForm').onsubmit = event => {
        event.preventDefault();
        const chapterNumber = Number(jumpInput.value);
        const chapterIndex = chapterNumber - firstChapNum;
        if (!Number.isInteger(chapterNumber) || chapterIndex < 0 || chapterIndex >= totalChapters) {
            jumpInput.setCustomValidity(`Nhập số chương từ ${firstChapNum} đến ${firstChapNum + totalChapters - 1}.`);
            jumpInput.reportValidity();
            return;
        }
        jumpInput.setCustomValidity('');
        const targetPage = Math.floor(chapterIndex / CHAPTERS_PER_PAGE) + 1;
        const chapterFile = currentStory.chapters[chapterIndex];
        window.location.hash = getReaderRoute(currentStory.id, chapterFile, currentReaderMode).slice(1);
        if (currentReaderMode === 'group' && targetPage !== 1) {
            const groupButton = document.querySelectorAll('.group-tab-btn')[targetPage - 1];
            if (groupButton) window.switchChapterGroup(targetPage);
        }
    };
}

function getStoredReaderMode(storyId) {
    try {
        return localStorage.getItem(`reader_mode_${storyId}`) === 'single' ? 'single' : 'group';
    } catch (error) {
        console.error('Không thể đọc chế độ đọc đã lưu:', error);
        return 'group';
    }
}

function getReaderRoute(storyId, chapterFile, mode) {
    const encodedStoryId = encodeURIComponent(storyId);
    const story = storiesData.find(s => s.id === storyId) || currentStory;
    const idx = story && Array.isArray(story.chapters) ? story.chapters.indexOf(chapterFile) : -1;
    const chapterRef = idx >= 0 ? String(getFirstChapNum(story) + idx) : encodeURIComponent(chapterFile);
    return mode === 'single'
        ? `#read/${encodedStoryId}/chapter/${chapterRef}`
        : `#read/${encodedStoryId}/${chapterRef}`;
}

function updateReadingModeChoices() {
    document.querySelectorAll('.reading-mode-btn').forEach(button => {
        const active = button.dataset.readingMode === currentReaderMode;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
}

function renderChapterGroups(totalChapters, activePage = 1) {
    const groupContainer = document.getElementById('chapterGroupContainer');
    groupContainer.classList.remove('hidden');
    const GROUP_SIZE = 10;
    if (totalChapters <= GROUP_SIZE) {
        groupContainer.innerHTML = '';
        return;
    }
    const totalPages = Math.ceil(totalChapters / GROUP_SIZE);
    const firstChapNum = getFirstChapNum(currentStory);
    let html = '';
    for (let p = 1; p <= totalPages; p++) {
        const startNum = (p - 1) * GROUP_SIZE + firstChapNum;
        const endNum = Math.min(p * GROUP_SIZE, totalChapters) + firstChapNum - 1;
        html += `<button class="group-tab-btn ${p === activePage ? 'active' : ''}" type="button" aria-pressed="${p === activePage}" onclick="switchChapterGroup(${p})">${startNum}-${endNum}</button>`;
    }
    groupContainer.innerHTML = html;
    requestAnimationFrame(() => {
        const activeButton = groupContainer.querySelector('.active');
        activeButton?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
}

window.switchChapterGroup = function(pageNum) {
    document.querySelectorAll('.group-tab-btn').forEach((btn, idx) => {
        const active = idx + 1 === pageNum;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    renderChapterListForGroup(pageNum);
};

document.querySelectorAll('.chapter-group-scroll-btn').forEach(button => {
    button.addEventListener('click', () => {
        const container = document.getElementById('chapterGroupContainer');
        if (!container) return;
        container.scrollBy({
            left: Number(button.dataset.scrollDirection || 1) * Math.max(180, container.clientWidth * 0.7),
            behavior: 'smooth'
        });
    });
});

document.addEventListener('pointerdown', event => {
    const container = event.target.closest('#chapterGroupContainer');
    if (!container || event.pointerType === 'touch') return;
    container.dataset.dragging = '1';
    container.dataset.dragStart = String(event.clientX);
    container.dataset.scrollStart = String(container.scrollLeft);
    container.setPointerCapture?.(event.pointerId);
});

document.addEventListener('pointermove', event => {
    const container = event.target.closest('#chapterGroupContainer');
    if (!container || container.dataset.dragging !== '1') return;
    const distance = event.clientX - Number(container.dataset.dragStart || 0);
    container.scrollLeft = Number(container.dataset.scrollStart || 0) - distance;
});

document.addEventListener('pointerup', event => {
    const container = event.target.closest('#chapterGroupContainer');
    if (container) delete container.dataset.dragging;
});

document.addEventListener('pointercancel', event => {
    const container = event.target.closest('#chapterGroupContainer');
    if (container) delete container.dataset.dragging;
});

function renderChapterListForGroup(pageNum) {
    const totalChapters = currentStory.chapters ? currentStory.chapters.length : 0;
    const chapterListEl = document.getElementById('chapterList');
    if (totalChapters === 0) {
        chapterListEl.innerHTML = '<p style="color: var(--text-secondary);">Chưa có chương nào.</p>';
        return;
    }

    const firstChapNum = getFirstChapNum(currentStory);
    const startIndex = (pageNum - 1) * 10;
    const endIndex = Math.min(startIndex + 10, totalChapters);
    const pageFiles = currentStory.chapters.slice(startIndex, endIndex);

    let listHTML = '';
    pageFiles.forEach((chapFile, idx) => {
        const globalNum = startIndex + idx + firstChapNum;
        const route = getReaderRoute(currentStory.id, chapFile, currentReaderMode);
        const rawTitle = Array.isArray(currentStory.chapterTitles) ? currentStory.chapterTitles[startIndex + idx] : '';
        const label = rawTitle ? cleanChapterTitle(rawTitle, `Chương ${globalNum}`) : `Chương ${globalNum}`;
        const displayTitle = label
            .replace(/^Chương\s+\d+\s*[:.\-]?\s*/i, '')
            .trim();
        listHTML += `
            <li class="chapter-item">
                <a class="chapter-link" href="${route}">
                    <span class="chapter-link-main">
                        <small>Chương ${globalNum}</small>
                        <strong>${displayTitle || 'Tiếp tục đọc'}</strong>
                    </span>
                    <span class="chapter-link-action" aria-hidden="true">›</span>
                </a>
            </li>
        `;
    });
    chapterListEl.innerHTML = listHTML;
}

async function showReader(storyId, pageNum = 1, targetChapFile = null, resumeProgress = false, readerMode = 'group') {
    viewReader.classList.remove('hidden');
    currentStory = storiesData.find(s => s.id === storyId);
    if (!currentStory || !currentStory.chapters) return;
    currentReaderMode = readerMode;
    readerTopTitle.textContent = currentStory.title;
    document.getElementById('readerChapterLabel').textContent = 'Đang tải chương...';
    closeReaderSheets();
    toggleReaderMenu(false);
    setReaderChromeVisible(false);
    const targetIndex = targetChapFile ? currentStory.chapters.indexOf(targetChapFile) : -1;
    currentChapterIndex = targetIndex >= 0 ? targetIndex : (pageNum - 1) * CHAPTERS_PER_PAGE;
    window.scrollTo(0, 0);
    autoNextBlockedUntil = Number.POSITIVE_INFINITY;
    const totalPages = Math.ceil(currentStory.chapters.length / CHAPTERS_PER_PAGE);
    pageNum = Number.isInteger(pageNum) ? Math.min(Math.max(pageNum, 1), totalPages) : 1;

    currentPageIndex = pageNum;
    readerTopTitle.textContent = 'Đang tải chương...';

    document.getElementById('btnBackToDetail').onclick = () => {
        window.location.hash = `story/${storyId}`;
    };

    await fetchPageContent(storyId, pageNum, targetChapFile, false, resumeProgress, currentReaderMode === 'single');
    autoNextBlockedUntil = Date.now() + 1000;
    setReaderChromeVisible(false);
    updateReaderModeOptions();
    updateChapterSelect();
    updatePaginationButtons();
    updateReaderChapterTitle();
}

function setupReaderToolbar() {
    document.getElementById('miniPrevChapter').addEventListener('click', () => navigateReader(-1));
    document.getElementById('miniNextChapter').addEventListener('click', () => navigateReader(1));
    document.getElementById('btnReaderSettings').addEventListener('click', () => setReaderControlsOpen(true));
    document.getElementById('btnReaderToc').addEventListener('click', openReaderToc);
    document.getElementById('readerTocClose').addEventListener('click', () => closeReaderSheets());
    document.getElementById('btnReaderComments').addEventListener('click', openReaderComments);
    document.getElementById('readerCommentClose').addEventListener('click', () => closeReaderSheets());
    document.getElementById('readerSheetBackdrop').addEventListener('click', () => closeReaderSheets());
    document.getElementById('btnReaderDayNight').addEventListener('click', toggleReaderDayNight);
    document.getElementById('btnReaderClearCache')?.addEventListener('click', async () => {
        try { const keys = await caches.keys(); await Promise.all(keys.map(k => caches.delete(k))); } catch (e) {}
        try { const regs = await navigator.serviceWorker?.getRegistrations() || []; await Promise.all(regs.map(r => r.unregister())); } catch (e) {}
        const url = new URL(location.href); url.searchParams.set('v', Date.now());
        location.replace(url.toString());
    });

    document.getElementById('btnBookmarkChapter').addEventListener('click', toggleChapterBookmark);
    document.getElementById('btnDownloadChapter').addEventListener('click', downloadCurrentChapters);
    document.getElementById('btnReaderMenu').addEventListener('click', event => {
        event.stopPropagation();
        toggleReaderMenu();
    });
    document.getElementById('menuShareChapter').addEventListener('click', shareCurrentChapter);
    document.getElementById('menuToggleMode').addEventListener('click', () => {
        toggleReaderMenu(false);
        switchReaderMode(currentReaderMode === 'single' ? 'group' : 'single');
    });
    document.getElementById('menuGoHome').addEventListener('click', () => {
        toggleReaderMenu(false);
        window.location.hash = 'home';
    });
    document.getElementById('readerTocJumpForm').addEventListener('submit', event => {
        event.preventDefault();
        const input = document.getElementById('readerTocJumpInput');
        const chapterNumber = Number(input.value);
        if (!currentStory || !Number.isInteger(chapterNumber)) return;
        const idx = chapterNumber - getFirstChapNum(currentStory);
        if (idx < 0 || idx >= currentStory.chapters.length) {
            showReaderToast(`Chỉ có chương ${getFirstChapNum(currentStory)} đến ${getFirstChapNum(currentStory) + currentStory.chapters.length - 1}`);
            return;
        }
        goToChapterIndex(idx);
    });
    document.getElementById('readerCommentForm').addEventListener('submit', event => {
        event.preventDefault();
        saveReaderComment();
    });

    document.getElementById('scrollTopBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('scrollBottomBtn').addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));

    const progress = document.getElementById('readerProgress');
    progress.addEventListener('pointerdown', () => { readerProgressDragging = true; });
    progress.addEventListener('input', () => {
        const ratio = Number(progress.value) / 1000;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo(0, ratio * maxScroll);
        updateReaderProgressUI(ratio);
    });
    progress.addEventListener('change', () => { readerProgressDragging = false; updateReaderProgressUI(); });
    progress.addEventListener('pointerup', () => { readerProgressDragging = false; });

    // Chạm vào trang: hiện/ẩn thanh trên + thẻ điều khiển dưới (giống app đọc truyện)
    const container = document.getElementById('readerContainer');
    let tapStart = null;
    container.addEventListener('pointerdown', event => {
        tapStart = { x: event.clientX, y: event.clientY, time: Date.now() };
    });
    container.addEventListener('pointerup', event => {
        if (!tapStart) return;
        const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y);
        const held = Date.now() - tapStart.time;
        tapStart = null;
        if (moved > 12 || held > 450) return;
        if (event.target.closest('a, button, input, select, textarea')) return;
        const selection = window.getSelection && window.getSelection().toString();
        if (selection) return;
        if (anyReaderSheetOpen()) { closeReaderSheets(); return; }
        setReaderChromeVisible(!readerChromeVisible);
    });

    document.addEventListener('click', event => {
        const menu = document.getElementById('readerMenu');
        if (!menu.hidden && !event.target.closest('#readerMenu, #btnReaderMenu')) toggleReaderMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || viewReader.classList.contains('hidden')) return;
        if (anyReaderSheetOpen()) closeReaderSheets();
        else if (!document.getElementById('readerMenu').hidden) toggleReaderMenu(false);
        else setReaderChromeVisible(false);
    });
    updateReaderClock();
    setInterval(updateReaderClock, 30000);
}

function setReaderChromeVisible(isVisible, autoHide = false) {
    readerChromeVisible = isVisible;
    viewReader.classList.toggle('chrome-visible', isVisible);
    if (readerChromeTimer) { clearTimeout(readerChromeTimer); readerChromeTimer = null; }
    if (isVisible && autoHide) {
        readerChromeTimer = setTimeout(() => {
            if (!anyReaderSheetOpen() && document.getElementById('readerMenu').hidden) {
                setReaderChromeVisible(false);
            }
        }, 3200);
    }
    if (isVisible) updateReaderProgressUI();
}

// Tên cũ giữ lại cho các chỗ gọi sẵn có
function setReaderBottomControlsVisible(isVisible) {
    setReaderChromeVisible(isVisible);
}

function anyReaderSheetOpen() {
    return ['readerControlsPanel', 'readerTocSheet', 'readerCommentSheet']
        .some(id => !document.getElementById(id).hidden);
}

function openReaderSheet(id) {
    ['readerControlsPanel', 'readerTocSheet', 'readerCommentSheet'].forEach(sheetId => {
        document.getElementById(sheetId).hidden = sheetId !== id;
    });
    document.getElementById('readerSheetBackdrop').hidden = false;
    toggleReaderMenu(false);
    setReaderChromeVisible(true);
}

function closeReaderSheets() {
    ['readerControlsPanel', 'readerTocSheet', 'readerCommentSheet'].forEach(sheetId => {
        document.getElementById(sheetId).hidden = true;
    });
    document.getElementById('readerSheetBackdrop').hidden = true;
    document.getElementById('btnReaderSettings').setAttribute('aria-expanded', 'false');
}

function setReaderControlsOpen(isOpen) {
    if (isOpen) {
        updateReaderModeOptions();
        openReaderSheet('readerControlsPanel');
        document.getElementById('btnReaderSettings').setAttribute('aria-expanded', 'true');
    } else {
        closeReaderSheets();
    }
}

function toggleReaderMenu(force) {
    const menu = document.getElementById('readerMenu');
    const open = typeof force === 'boolean' ? force : menu.hidden;
    menu.hidden = !open;
    document.getElementById('btnReaderMenu').setAttribute('aria-expanded', String(open));
    if (open) {
        document.getElementById('menuToggleMode').textContent =
            currentReaderMode === 'single' ? 'Đọc theo nhóm 10 chương' : 'Đọc từng chương';
    }
}

function showReaderToast(message) {
    const toast = document.getElementById('readerToast');
    toast.textContent = message;
    toast.hidden = false;
    if (readerToastTimer) clearTimeout(readerToastTimer);
    readerToastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
}

function updateReaderClock() {
    const el = document.getElementById('readerClock');
    if (!el) return;
    const now = new Date();
    el.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function getReaderScrollRatio() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / maxScroll));
}

function updateReaderProgressUI(ratio) {
    const value = typeof ratio === 'number' ? ratio : getReaderScrollRatio();
    const percent = Math.round(value * 100);
    if (!readerProgressDragging) {
        document.getElementById('readerProgress').value = Math.round(value * 1000);
    }
    document.getElementById('readerProgressText').textContent = `${percent}%`;
    document.getElementById('readerPercent').textContent = `${percent}%`;
}

function getActiveChapterBlock() {
    const blocks = Array.from(chaptersContainer.querySelectorAll('.single-chapter-block'));
    if (!blocks.length) return null;
    return blocks.find(block => block.getBoundingClientRect().bottom > window.innerHeight * 0.3) || blocks[blocks.length - 1];
}

function getBookmarkedChapters() {
    if (!currentStory) return [];
    try {
        const value = JSON.parse(localStorage.getItem(`bookmarks_${currentStory.id}`) || '[]');
        return Array.isArray(value) ? value : [];
    } catch (error) {
        return [];
    }
}

function updateBookmarkButton() {
    const btn = document.getElementById('btnBookmarkChapter');
    const marked = !!currentChapterFile && getBookmarkedChapters().includes(currentChapterFile);
    btn.classList.toggle('bookmarked', marked);
    btn.setAttribute('aria-pressed', String(marked));
    btn.title = marked ? 'Bỏ đánh dấu chương' : 'Đánh dấu chương';
}

function toggleChapterBookmark() {
    if (!currentStory || !currentChapterFile) return;
    const bookmarks = getBookmarkedChapters();
    const idx = bookmarks.indexOf(currentChapterFile);
    if (idx >= 0) bookmarks.splice(idx, 1);
    else bookmarks.push(currentChapterFile);
    setStoredJson(`bookmarks_${currentStory.id}`, bookmarks);
    updateBookmarkButton();
    showReaderToast(idx >= 0 ? 'Đã bỏ đánh dấu chương này' : 'Đã đánh dấu chương này 🔖');
}

function downloadCurrentChapters() {
    const blocks = Array.from(chaptersContainer.querySelectorAll('.single-chapter-block'));
    if (!currentStory || !blocks.length) return;
    const parts = [currentStory.title, ''];
    blocks.forEach(block => {
        const heading = block.querySelector('.chapter-kicker-top');
        if (heading) parts.push(heading.textContent.trim(), '');
        block.querySelectorAll('.chapter-body p').forEach(p => parts.push(p.textContent.trim(), ''));
    });
    const blob = new Blob([parts.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const chapterRef = currentChapterTitle.replace(/[\\/:*?"<>|]/g, '').trim() || 'chuong';
    link.href = url;
    link.download = `${currentStory.title} - ${chapterRef}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showReaderToast('Đã tải chương đang đọc (.txt)');
}

async function shareCurrentChapter() {
    toggleReaderMenu(false);
    const url = window.location.href;
    const title = currentStory ? `${currentStory.title} - ${currentChapterTitle}` : document.title;
    try {
        if (navigator.share) await navigator.share({ title, url });
        else {
            await navigator.clipboard.writeText(url);
            showReaderToast('Đã sao chép liên kết chương');
        }
    } catch (error) {
        if (error && error.name !== 'AbortError') showReaderToast('Không chia sẻ được lúc này');
    }
}

function switchReaderMode(mode) {
    if (!currentStory || mode === currentReaderMode) { updateReaderModeOptions(); return; }
    try { localStorage.setItem(`reader_mode_${currentStory.id}`, mode); } catch (error) {}
    const chapterFile = currentChapterFile || currentStory.chapters[currentChapterIndex];
    closeReaderSheets();
    window.location.hash = getReaderRoute(currentStory.id, chapterFile, mode).slice(1);
}

function updateReaderModeOptions() {
    document.querySelectorAll('.reader-mode-option').forEach(button => {
        const active = button.dataset.readerMode === currentReaderMode;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
}

function updateDayNightButton() {
    const isLight = (document.body.classList.contains('reader-theme-light') || document.body.classList.contains('reader-theme-green'));
    document.getElementById('dayNightLabel').textContent = isLight ? 'Ban đêm' : 'Ban ngày';
}

function applyReaderTheme(theme) {
    document.body.classList.remove('reader-theme-dark', 'reader-theme-gray', 'reader-theme-sepia', 'reader-theme-light', 'reader-theme-green');
    document.body.classList.add(`reader-theme-${theme}`);
    document.querySelectorAll('.r-theme-btn').forEach(btn => {
        const active = btn.dataset.rtheme === theme;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    updateDayNightButton();
    saveReadingSettings();
}

function toggleReaderDayNight() {
    const isLight = (document.body.classList.contains('reader-theme-light') || document.body.classList.contains('reader-theme-green'));
    applyReaderTheme(isLight ? 'dark' : 'light');
    showReaderToast(isLight ? 'Đã chuyển nền ban đêm' : 'Đã chuyển nền ban ngày');
}

function goToChapterIndex(idx) {
    if (!currentStory || idx < 0 || idx >= currentStory.chapters.length) return;
    closeReaderSheets();
    setReaderChromeVisible(false);
    const chapterFile = currentStory.chapters[idx];
    const targetHash = getReaderRoute(currentStory.id, chapterFile, currentReaderMode).slice(1);
    if (window.location.hash.replace('#', '') === targetHash) {
        const block = chaptersContainer.querySelector(`[data-chapter-file="${CSS.escape(chapterFile)}"]`);
        if (block) block.scrollIntoView({ behavior: 'smooth' });
        return;
    }
    window.location.hash = targetHash;
}

function openReaderToc() {
    if (!currentStory) return;
    const firstChapNum = getFirstChapNum(currentStory);
    const bookmarks = getBookmarkedChapters();
    document.getElementById('readerTocSubtitle').textContent =
        `${currentStory.title} · ${currentStory.chapters.length} chương`;
    const jumpInput = document.getElementById('readerTocJumpInput');
    jumpInput.min = firstChapNum;
    jumpInput.max = firstChapNum + currentStory.chapters.length - 1;
    jumpInput.value = '';
    const list = document.getElementById('readerTocList');
    list.innerHTML = '';
    const fragment = document.createDocumentFragment();
    currentStory.chapters.forEach((chapterFile, idx) => {
        const num = firstChapNum + idx;
        const rawTitle = Array.isArray(currentStory.chapterTitles) ? currentStory.chapterTitles[idx] : '';
        const label = rawTitle ? cleanChapterTitle(rawTitle, `Chương ${num}`) : `Chương ${num}`;
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'reader-toc-item'
            + (chapterFile === currentChapterFile ? ' active' : '')
            + (bookmarks.includes(chapterFile) ? ' bookmarked' : '');
        const titleSpan = document.createElement('span');
        titleSpan.className = 'toc-title';
        titleSpan.textContent = label;
        const numSpan = document.createElement('span');
        numSpan.className = 'toc-num';
        numSpan.textContent = `#${num}`;
        item.append(titleSpan, numSpan);
        item.addEventListener('click', () => goToChapterIndex(idx));
        fragment.appendChild(item);
    });
    list.appendChild(fragment);
    openReaderSheet('readerTocSheet');
    const activeItem = list.querySelector('.reader-toc-item.active');
    if (activeItem) activeItem.scrollIntoView({ block: 'center' });
}

function getChapterComments() {
    if (!currentStory || !currentChapterFile) return [];
    try {
        const value = JSON.parse(localStorage.getItem(`comments_${currentStory.id}_${currentChapterFile}`) || '[]');
        return Array.isArray(value) ? value : [];
    } catch (error) {
        return [];
    }
}

function renderReaderComments() {
    const list = document.getElementById('readerCommentList');
    document.getElementById('readerCommentSubtitle').textContent =
        `${currentChapterTitle || 'Chương này'} · lưu trên máy của bạn`;
    const comments = getChapterComments();
    list.innerHTML = '';
    if (!comments.length) {
        const empty = document.createElement('p');
        empty.className = 'reader-comment-empty';
        empty.textContent = 'Chưa có bình luận nào cho chương này. Viết dòng đầu tiên đi bạn.';
        list.appendChild(empty);
        return;
    }
    comments.forEach((comment, idx) => {
        const item = document.createElement('div');
        item.className = 'reader-comment-item';
        const text = document.createElement('p');
        text.textContent = comment.text;
        const meta = document.createElement('div');
        meta.className = 'reader-comment-meta';
        const time = document.createElement('span');
        time.textContent = new Date(comment.at).toLocaleString('vi-VN');
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'reader-comment-delete';
        del.textContent = 'Xoá';
        del.addEventListener('click', () => {
            const next = getChapterComments();
            next.splice(idx, 1);
            setStoredJson(`comments_${currentStory.id}_${currentChapterFile}`, next);
            renderReaderComments();
        });
        meta.append(time, del);
        item.append(text, meta);
        list.appendChild(item);
    });
}

function openReaderComments() {
    renderReaderComments();
    openReaderSheet('readerCommentSheet');
}

function saveReaderComment() {
    const input = document.getElementById('readerCommentInput');
    const text = input.value.trim();
    if (!text || !currentStory || !currentChapterFile) return;
    const comments = getChapterComments();
    comments.push({ text, at: Date.now() });
    setStoredJson(`comments_${currentStory.id}_${currentChapterFile}`, comments);
    input.value = '';
    renderReaderComments();
    showReaderToast('Đã lưu bình luận trên máy');
}

function updateReaderFontChoice() {
    document.querySelectorAll('.reader-font-option').forEach(button => {
        const isSelected = Number(button.dataset.fontMode) === currentFontFamilyMode;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
}

function updateReaderLineChoice() {
    document.querySelectorAll('.reader-line-option').forEach(button => {
        const isSelected = Number(button.dataset.lineHeight) === currentReaderLineHeight;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
}

function setReaderFontSize(size) {
    currentReaderFontSize = Math.max(14, Math.min(28, size));
    document.documentElement.style.setProperty('--font-size-reader', `${currentReaderFontSize}px`);
    document.getElementById('fontSizeDisplay').textContent = `${currentReaderFontSize}`;
    document.getElementById('fontSizeRange').value = currentReaderFontSize;
    document.getElementById('btnFontDec').disabled = currentReaderFontSize <= 14;
    document.getElementById('btnFontInc').disabled = currentReaderFontSize >= 28;
    saveReadingSettings();
}

function updateReaderChapterTitle() {
    const block = getActiveChapterBlock();
    if (!block) return;
    const kicker = block.querySelector('.chapter-kicker-top');
    if (kicker) {
        currentChapterTitle = kicker.textContent.trim();
        document.getElementById('readerChapterBar').textContent = currentChapterTitle;
        document.getElementById('readerChapterLabel').textContent =
            currentChapterTitle.replace(/^Chương\s+(\d+)\s*[:.\-]?\s*/i, 'Chương $1 · ');
    }
    if (block.dataset.chapterFile) currentChapterFile = block.dataset.chapterFile;
    if (currentStory) readerTopTitle.textContent = currentStory.title;
    updateBookmarkButton();
}

function navigateReader(direction) {
    if (!currentStory || !currentStory.chapters.length) return;
    closeReaderSheets();
    toggleReaderMenu(false);
    if (currentReaderMode === 'single') {
        const nextIndex = currentChapterIndex + direction;
        if (nextIndex < 0 || nextIndex >= currentStory.chapters.length) return;
        window.location.hash = `read/${encodeURIComponent(currentStory.id)}/chapter/${getFirstChapNum(currentStory) + nextIndex}`;
        return;
    }

    const nextPage = currentPageIndex + direction;
    const totalPages = Math.ceil(currentStory.chapters.length / CHAPTERS_PER_PAGE);
    if (nextPage >= 1 && nextPage <= totalPages) {
        window.location.hash = `read/${encodeURIComponent(currentStory.id)}/page/${nextPage}`;
    }
}

async function fetchPageContent(storyId, pageNum, targetChapFile = null, append = false, resumeProgress = false, singleChapter = false) {
    if (!append) {
        loadingEl.classList.remove('hidden');
        chaptersContainer.innerHTML = '';
    }
    errorEl.classList.add('hidden');

    const firstChapNum = getFirstChapNum(currentStory);
    const startIndex = singleChapter ? currentChapterIndex : (pageNum - 1) * CHAPTERS_PER_PAGE;
    const endIndex = singleChapter
        ? Math.min(startIndex + 1, currentStory.chapters.length)
        : Math.min(startIndex + CHAPTERS_PER_PAGE, currentStory.chapters.length);
    const pageChapFiles = singleChapter
        ? [targetChapFile || currentStory.chapters[startIndex]].filter(Boolean)
        : currentStory.chapters.slice(startIndex, endIndex);

    const startChapNum = startIndex + firstChapNum;
    const endChapNum = endIndex - 1 + firstChapNum;
    const pageTitleText = singleChapter || startChapNum === endChapNum
        ? `Chương ${startChapNum}`
        : `Chương ${startChapNum} - ${endChapNum}`;

    document.title = `${currentStory.title} - ${pageTitleText}`;
    storyInfo.innerHTML = `<h2>${currentStory.title}</h2><p>${pageTitleText}</p>`;

    try {
        const fetchPromises = pageChapFiles.map(chapFile =>
            fetch(`./data/${storyId}/${chapFile}`)
                .then(res => {
                    if (!res.ok) throw new Error(`Không tải được: ${chapFile}`);
                    return res.json();
                })
                .catch(err => ({ error: true, file: chapFile, message: err.message }))
        );

        const results = await Promise.all(fetchPromises);
        if (!append) loadingEl.classList.add('hidden');

        results.forEach((data, idx) => {
            const globalChapIndex = startIndex + idx + firstChapNum;
            const chapFile = pageChapFiles[idx];

            const chapterBlock = document.createElement('section');
            chapterBlock.className = 'single-chapter-block';
            chapterBlock.id = `chap-${chapFile.replace(/[^a-zA-Z0-9]/g, '-')}`;
            chapterBlock.dataset.chapterFile = chapFile;

            if (data.error) {
                chapterBlock.innerHTML = `
                    <div class="chapter-divider">
                        <div class="chapter-kicker-top">Chương ${globalChapIndex}</div>
                        <div class="chapter-eyebrow">Chương ${globalChapIndex}</div>
                        <div class="chapter-rule"></div>
                    </div>
                    <p style="color: #ef4444; text-align: center;">Không thể tải dữ liệu chương này.</p>
                `;
            } else {
                const chapTitle = cleanChapterTitle(data.title, `Chương ${globalChapIndex}`);
                const titleMatch = chapTitle.match(/^Chương\s+(\d+)\s*[:.\-]?\s*(.*)$/i);
                const chapNumLabel = titleMatch ? titleMatch[1] : String(globalChapIndex);
                const chapName = titleMatch ? titleMatch[2].trim() : chapTitle;
                let contentHTML = '';
                if (Array.isArray(data.content)) {
                    contentHTML = data.content.map(p => `<p>${cleanChapterText(p).replace(/\n/g, '<br>')}</p>`).join('');
                } else if (data.content) {
                    contentHTML = `<p>${cleanChapterText(data.content).replace(/\n/g, '<br>')}</p>`;
                }

                chapterBlock.innerHTML = `
                    <div class="chapter-divider">
                        <div class="chapter-kicker-top">${chapTitle}</div>
                        <div class="chapter-eyebrow">Chương ${chapNumLabel}</div>
                        <h3>${chapName || chapTitle}</h3>
                        <div class="chapter-rule"></div>
                    </div>
                    <div class="chapter-body">${contentHTML}</div>
                `;
            }
            chaptersContainer.appendChild(chapterBlock);
            if (!data.error && singleChapter) {
                storyInfo.innerHTML = `<h2>${currentStory.title}</h2><p>${cleanChapterTitle(data.title, `Chương ${globalChapIndex}`)}</p>`;
            }
        });

        if (targetChapFile) {
            const targetId = `chap-${targetChapFile.replace(/[^a-zA-Z0-9]/g, '-')}`;
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                const savedProgress = resumeProgress ? getReadingProgress(storyId) : null;
                const offset = savedProgress && savedProgress.chapterFile === targetChapFile ? savedProgress.offset : 0;
                setTimeout(() => {
                    window.scrollTo({
                        top: targetEl.getBoundingClientRect().top + window.scrollY + offset,
                        behavior: 'smooth'
                    });
                    updateReaderChapterTitle();
                }, 150);
                return true;
            }
        }
        if (!append) window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;

    } catch (err) {
        loadingEl.classList.add('hidden');
        errorEl.classList.remove('hidden');
        errorEl.textContent = `Lỗi hệ thống: ${err.message}`;
        return false;
    }
}

function setupAutoNextChapter() {
    let previousScrollY = window.scrollY;
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => { scrollTicking = false; handleReaderScroll(); });
    }, { passive: true });
    function handleReaderScroll() {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - previousScrollY;
        previousScrollY = currentScrollY;
        if (viewReader.classList.contains('hidden')) return;

        if (Math.abs(scrollDelta) > 4 && !anyReaderSheetOpen()) {
            setReaderChromeVisible(false);
            toggleReaderMenu(false);
        }
        updateReaderProgressUI();

        if (!autoNextEnabled || isFetchingNextPage) return;
        scheduleProgressSave();
        updateReaderChapterTitle();
        if (currentReaderMode === 'single') return;
        if (Date.now() < autoNextBlockedUntil || !currentStory || !chaptersContainer.children.length || !loadingEl.classList.contains('hidden')) return;

        const scrollPosition = window.innerHeight + window.scrollY;
        const threshold = document.documentElement.scrollHeight - 150;

        if (scrollPosition >= threshold) {
            const totalPages = Math.ceil(currentStory.chapters.length / CHAPTERS_PER_PAGE);
            
            if (currentPageIndex < totalPages) {
                isFetchingNextPage = true;
                const nextPage = currentPageIndex + 1;
                currentPageIndex = nextPage;
                fetchPageContent(currentStory.id, nextPage, null, true)
                    .then(loaded => {
                        if (loaded) {
                            history.replaceState(null, '', `#read/${encodeURIComponent(currentStory.id)}/page/${nextPage}`);
                            updateChapterSelect();
                            updatePaginationButtons();
                        } else {
                            currentPageIndex = nextPage - 1;
                        }
                    })
                    .finally(() => {
                        isFetchingNextPage = false;
                    });
            }
        }
    }
    window.addEventListener('pagehide', saveReadingProgress);
}

// ==========================================
// TRANG NGHE AUDIO ĐỘC LẬP (.MP3) & TỰ ĐỘNG PHÁT
// ==========================================
function showAudioPlayerView(storyId, trackIndex = 0) {
    viewAudio.classList.remove('hidden');
    currentAudioStory = audioStoriesData.find(s => s.id === storyId);
    if (!currentAudioStory) return;

    document.getElementById('audioStoryTitle').textContent = currentAudioStory.title;

    const audioFiles = currentAudioStory.audioFiles || [];
    if (audioFiles.length === 0) {
        document.getElementById('audioCurrentTrackTitle').textContent = "Chưa có file audio (.mp3).";
        document.getElementById('audioPlaylist').innerHTML = '';
        return;
    }

    currentAudioIndex = (trackIndex >= 0 && trackIndex < audioFiles.length) ? trackIndex : 0;
    renderAudioPlaylist(audioFiles);
    loadAndPlayAudioTrack(currentAudioIndex, false);
}

function renderAudioPlaylist(audioFiles) {
    const playlistEl = document.getElementById('audioPlaylist');
    let html = '';
    audioFiles.forEach((item, idx) => {
        const activeClass = idx === currentAudioIndex ? 'active' : '';
        html += `
            <li>
                <a class="audio-item ${activeClass}" aria-current="${idx === currentAudioIndex ? 'true' : 'false'}" href="#audio/${encodeURIComponent(currentAudioStory.id)}/${idx}">
                    <span>🎧 ${'Tập ' + (idx + 1)}</span>
                    <span class="audio-item-sub">${idx === currentAudioIndex ? 'Đang chọn' : 'Phát ngay'}</span>
                </a>
            </li>
        `;
    });
    playlistEl.innerHTML = html;
}

function loadAndPlayAudioTrack(index, autoPlay = true) {
    const audioFiles = currentAudioStory.audioFiles;
    if (!audioFiles || !audioFiles[index]) return;

    currentAudioIndex = index;
    const track = audioFiles[index];

    document.getElementById('audioCurrentTrackTitle').textContent = `Đang phát: ${'Tập ' + (index + 1)}`;
    
    const items = document.querySelectorAll('.audio-item');
    items.forEach((el, i) => {
        const active = i === index;
        el.classList.toggle('active', active);
        el.setAttribute('aria-current', String(active));
        el.querySelector('.audio-item-sub').textContent = active ? 'Đang chọn' : 'Phát ngay';
    });

    const storageKey = `audio_progress_${currentAudioStory.id}_${index}`;
    const savedTime = localStorage.getItem(storageKey);
    const savedPosition = savedTime && !isNaN(savedTime) ? parseFloat(savedTime) : 0;
    audioPlayerEl.onloadedmetadata = () => {
        if (currentAudioIndex === index && savedPosition > 0 && savedPosition < audioPlayerEl.duration) {
            audioPlayerEl.currentTime = savedPosition;
        }
    };
    audioPlayerEl.src = track.url;
    audioPlayerEl.load();

    try {
        localStorage.setItem(`last_audio_${currentAudioStory.id}`, index);
        localStorage.setItem(`last_audio_time_${currentAudioStory.id}`, Date.now());
    } catch (error) {
        console.error('Không thể lưu tiến độ audio:', error);
    }

    if (autoPlay) {
        const playPromise = audioPlayerEl.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Trình duyệt chặn tự động phát:", error);
                document.getElementById('audioCurrentTrackTitle').textContent = `Đã tải: ${'Tập ' + (index + 1)} (Nhấn Play để nghe)`;
            });
        }
    }

}

function setupAudioEvents() {
    if (!audioPlayerEl) return;

    audioPlayerEl.addEventListener('timeupdate', () => {
        if (!currentAudioStory || !currentAudioStory.audioFiles) return;
        const storageKey = `audio_progress_${currentAudioStory.id}_${currentAudioIndex}`;
        try {
            localStorage.setItem(storageKey, audioPlayerEl.currentTime);
            localStorage.setItem(`last_audio_time_${currentAudioStory.id}`, Date.now());
        } catch (error) {
            console.error('Không thể lưu tiến độ audio:', error);
        }
        renderContinueAudio();
    });

    audioPlayerEl.addEventListener('ended', () => {
        if (!currentAudioStory || !currentAudioStory.audioFiles) return;
        const nextIndex = currentAudioIndex + 1;
        if (nextIndex < currentAudioStory.audioFiles.length) {
            localStorage.removeItem(`audio_progress_${currentAudioStory.id}_${currentAudioIndex}`);
            
            // Tự động chuyển và ép phát tiếp tục mượt mà
            loadAndPlayAudioTrack(nextIndex, true);
            history.replaceState(null, '', `#audio/${currentAudioStory.id}/${nextIndex}`);
            renderAudioPlaylist(currentAudioStory.audioFiles);
        } else {
            document.getElementById('audioCurrentTrackTitle').textContent = "Đã phát hết danh sách audio!";
        }
    });
    audioPlayerEl.addEventListener('play', renderContinueAudio);
}

function updateChapterSelect() {
    chapterSelect.innerHTML = '';
    const totalPages = Math.ceil(currentStory.chapters.length / CHAPTERS_PER_PAGE);
    const firstChapNum = getFirstChapNum(currentStory);

    if (currentReaderMode === 'single') {
        currentStory.chapters.forEach((chapterFile, index) => {
            const option = document.createElement('option');
            option.value = index;
            const t = Array.isArray(currentStory.chapterTitles) ? cleanChapterTitle(currentStory.chapterTitles[index], '') : '';
            option.textContent = t || `Chương ${firstChapNum + index}`;
            option.selected = index === currentChapterIndex;
            chapterSelect.appendChild(option);
        });
    } else {
        for (let i = 1; i <= totalPages; i++) {
            const startNum = (i - 1) * CHAPTERS_PER_PAGE + firstChapNum;
            const endNum = Math.min(i * CHAPTERS_PER_PAGE, currentStory.chapters.length) + firstChapNum - 1;

            const option = document.createElement('option');
            option.value = i;
            option.textContent = (startNum === endNum) ? `Chương ${startNum}` : `Phần ${i} (Chương ${startNum} - ${endNum})`;
            option.selected = i === currentPageIndex;
            chapterSelect.appendChild(option);
        }
    }

    chapterSelect.onchange = (e) => {
        if (currentReaderMode === 'single') {
            window.location.hash = `read/${encodeURIComponent(currentStory.id)}/chapter/${getFirstChapNum(currentStory) + Number(e.target.value)}`;
        } else {
            window.location.hash = `read/${encodeURIComponent(currentStory.id)}/page/${e.target.value}`;
        }
    };
}

function updatePaginationButtons() {
    const totalPages = Math.ceil(currentStory.chapters.length / CHAPTERS_PER_PAGE);
    const isSingle = currentReaderMode === 'single';
    const isFirst = isSingle ? currentChapterIndex === 0 : currentPageIndex === 1;
    const isLast = isSingle ? currentChapterIndex === currentStory.chapters.length - 1 : currentPageIndex === totalPages;
    const previousLabel = isSingle ? '← Chương trước' : '← Phần trước';
    const nextLabel = isSingle ? 'Chương sau →' : 'Phần sau →';

    prevButton.disabled = prevButtonBottom.disabled = isFirst;
    nextButton.disabled = nextButtonBottom.disabled = isLast;
    prevButton.textContent = prevButtonBottom.textContent = previousLabel;
    nextButton.textContent = nextButtonBottom.textContent = nextLabel;
    const pageInfo = document.getElementById('pageInfoBottom');
    pageInfo.textContent = isSingle
        ? `Chương ${getFirstChapNum(currentStory) + currentChapterIndex} / ${getFirstChapNum(currentStory) + currentStory.chapters.length - 1}`
        : `Phần ${currentPageIndex} / ${totalPages}`;
    document.getElementById('miniPrevChapter').disabled = isFirst;
    document.getElementById('miniNextChapter').disabled = isLast;
    document.getElementById('miniPrevLabel').textContent = isSingle ? 'Chương trước' : 'Phần trước';
    document.getElementById('miniNextLabel').textContent = isSingle ? 'Chương sau' : 'Phần sau';
    prevButton.onclick = prevButtonBottom.onclick = () => navigateReader(-1);
    nextButton.onclick = nextButtonBottom.onclick = () => navigateReader(1);
}

function setupEventListeners() {
    searchInput.addEventListener('input', (e) => {
        renderStoryGrid(getFilteredStories());
    });

    const mobileSearchInput = document.getElementById('mobileSearchInput');
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('input', event => {
            searchInput.value = event.target.value;
            searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    searchAudioInput.addEventListener('input', (e) => {
        const term = e.target.value.toLocaleLowerCase().trim();
        const filtered = audioStoriesData.filter(s => (s.title || '').toLocaleLowerCase().includes(term));
        renderAudioGrid(filtered);
    });

    storySort.addEventListener('change', event => {
        storySortMode = event.target.value;
        renderStoryGrid(getFilteredStories());
    });

    const softThemeBtn = document.getElementById('softThemeBtn');
    if (softThemeBtn) {
        softThemeBtn.onclick = () => {
            const on = document.body.classList.toggle('theme-soft');
            softThemeBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
            localStorage.setItem('soft_theme', on ? 'on' : 'off');
        };
    }
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    themeToggleBtn.onclick = () => {
        document.body.classList.toggle('theme-light');
        const isLight = document.body.classList.contains('theme-light');
        themeToggleBtn.querySelector('.icon-theme').textContent = isLight ? '☀️' : '🌙';
        localStorage.setItem('site_theme', isLight ? 'light' : 'dark');
    };

    document.getElementById('btnFontInc').onclick = () => setReaderFontSize(currentReaderFontSize + 1);
    document.getElementById('btnFontDec').onclick = () => setReaderFontSize(currentReaderFontSize - 1);
    document.getElementById('fontSizeRange').addEventListener('input', event => {
        setReaderFontSize(Number(event.target.value));
    });
    document.querySelectorAll('.reader-line-option').forEach(button => {
        button.onclick = () => {
            currentReaderLineHeight = Number(button.dataset.lineHeight);
            document.documentElement.style.setProperty('--reader-line-height', String(currentReaderLineHeight));
            updateReaderLineChoice();
            saveReadingSettings();
        };
    });
    document.querySelectorAll('.reader-mode-option').forEach(button => {
        button.onclick = () => switchReaderMode(button.dataset.readerMode);
    });

    document.querySelectorAll('.reader-font-option').forEach(button => {
        button.onclick = () => {
            currentFontFamilyMode = Number(button.dataset.fontMode);
            document.documentElement.style.setProperty('--font-family-reader', fontFamilies[currentFontFamilyMode]);
            updateReaderFontChoice();
            saveReadingSettings();
        };
    });

    document.querySelectorAll('.r-theme-btn').forEach(btn => {
        btn.onclick = (e) => applyReaderTheme(e.currentTarget.dataset.rtheme);
    });
}
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(()=>{}); }

function renderContinueStrip(){
  const box=document.getElementById('continueCards'); if(!box) return;
  const items=(storiesData||[]).map(st=>({st,prog:getReadingProgress(st.id)})).filter(x=>x.prog&&!x.prog.finished&&x.st.chapters.includes(x.prog.chapterFile)).sort((a,b)=>(b.prog.updatedAt||0)-(a.prog.updatedAt||0)).slice(0,5);
  const strip=box.closest('.continue-strip'); if(strip) strip.style.display=items.length?'block':'none';
  box.innerHTML=items.map(({st,prog})=>{
    const idx=st.chapters.indexOf(prog.chapterFile); const chap=getFirstChapNum(st)+idx; const total=st.chapters.length; const pct=total?Math.round((idx+1)/total*100):0;
    return `<a class="continue-card" href="#read/${encodeURIComponent(st.id)}/resume/${chap}"><img class="continue-cover" src="${getCoverUrl(st)}" alt=""><strong>${st.title}</strong><span>Chương ${chap}</span><div class="continue-bar"><i style="width:${pct}%"></i></div><small>${pct}% · Còn ${Math.max(total-idx-1,0)} chương</small><b class="continue-go">›</b></a>`;
  }).join('');
}

const ownerProfileObserver = new MutationObserver(() => {
  const el = document.getElementById('ownerProfile');
  if (el && el.dataset.rendered === 'owner-v2' && !el.querySelector('.character-profile')) {
    renderOwnerProfile();
  }
});
const ownerProfileRoot = document.getElementById('ownerProfile');
if (ownerProfileRoot) {
  ownerProfileObserver.observe(ownerProfileRoot, { childList: true, subtree: true });
}

function renderLatestStrip(){
    const wrap=document.getElementById('latestCards'); if(!wrap) return;
    const sorted=[...storiesData].sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')));
    wrap.innerHTML=sorted.map(story=>{
        const date=story.updatedAt?new Date(story.updatedAt+'T00:00:00').toLocaleDateString('vi-VN'):'';
        return `<a class="latest-card" href="#story/${encodeURIComponent(story.id)}"><img src="${getCoverUrl(story)}" alt="Bìa truyện ${story.title}" loading="lazy" onerror="this.onerror=null;this.src='./assets/cover-placeholder.svg'"><div class="latest-card-title">${story.title}</div><div class="latest-card-meta">${story.chapters.length.toLocaleString('vi-VN')} chương${date?' · '+date:''}</div></a>`;
    }).join('');
}
