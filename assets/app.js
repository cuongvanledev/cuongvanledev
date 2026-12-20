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
    ensureOwnerImages().then(applyOwnerImages);
    if (el.dataset.rendered) return;
    const o = OWNER_PROFILE;
    const level = o.level;
    const expPercent = o.expPercent;
    const statRows = o.stats.map(([label, value]) => `
        <div class="sys-stat">
            <div class="sys-stat-head"><span>${label}</span><strong class="sys-count" data-count="${value}">0</strong></div>
            <div class="sys-bar sys-bar-rope" style="--w:${value}%"><span style="--w:${value}%"></span><i class="sys-rope-knot" aria-hidden="true"></i></div>
        </div>`).join('');
    const infoRows = o.info.map(([k, v], i) => `
        <div class="sys-info-row"><span>${k}</span><strong class="sys-tag sys-tag-${i % 6}">${v}</strong></div>`).join('');
    const skillRows = o.skills.map(([name, rank, desc]) => `
        <div class="sys-skill">
            <span class="sys-rank sys-rank-${rank.toLowerCase()}">${rank}</span>
            <div><strong>${name}</strong><p>${desc}</p></div>
        </div>`).join('');
    const equipRows = o.equipment.map(([icon, name, desc]) => `
        <div class="sys-equip"><span class="sys-equip-icon">${icon}</span>
            <div><strong>${name}</strong><p>${desc}</p></div>
        </div>`).join('');
    const questRows = o.quests.map(([name, value]) => `
        <div class="sys-quest">
            <div class="sys-stat-head"><span>${name}</span><strong class="sys-count" data-count="${value}" data-suffix="%">0%</strong></div>
            <div class="sys-bar sys-bar-quest"><span style="--w:${value}%"></span></div>
        </div>`).join('');
    const badges = o.achievements.map(a => `<span class="sys-badge">${a}</span>`).join('');

    el.innerHTML = `
    <div class="sys-panel">
        <div class="sys-embers" aria-hidden="true">${Array.from({length: 18}, (_, i) => `<span style="left:${(i * 53) % 100}%;--s:${2 + (i % 3)}px;--d:${7 + (i % 6)}s;--delay:${-(i * 1.37) % 9}s;--sway:${(i % 2 ? 1 : -1) * (14 + (i % 4) * 9)}px"></span>`).join('')}</div>
        <div class="sys-panel-top">
            <span class="sys-panel-tag">✦ THIÊN ĐẠO HỆ THỐNG ✦</span>
            <span class="sys-online"><i></i>${o.status}</span>
        </div>
        <div class="sys-hero">
            <div class="sys-dragon-wrap">
                ${(window.OWNER_IMAGES || {}).dragon ? `<img class="sys-dragon" src="${window.OWNER_IMAGES.dragon}" alt="" aria-hidden="true">` : ''}
                <div class="sys-avatar">${(window.OWNER_IMAGES || {}).avatar ? `<img src="${window.OWNER_IMAGES.avatar}" alt="Avatar ký chủ">` : `<span>${o.avatarLetter || o.name.charAt(0)}</span>`}</div>
            </div>
            <div class="sys-hero-info">
                <div class="sys-name-row">
                    <h1>${o.name}</h1>
                    <span class="sys-level">Lv.${level}</span>
                </div>
                <p class="sys-title">${o.title}</p>
                <p class="sys-realm">Cảnh giới: <strong>${o.realm}</strong></p>
                <div class="sys-exp">
                    <div class="sys-exp-head">
                        <span class="sys-exp-label">✦ Kinh nghiệm tu luyện</span>
                        <strong class="sys-exp-pct sys-count" data-count="${expPercent}" data-suffix="%">0%</strong>
                    </div>
                    <div class="sys-exp-track">
                        <span class="sys-exp-node sys-exp-node-now">Lv.${level}</span>
                        <div class="sys-bar sys-bar-exp sys-bar-rope" style="--w:${expPercent}%" role="progressbar" aria-valuenow="${expPercent}" aria-valuemin="0" aria-valuemax="100" aria-label="Kinh nghiệm tới cấp ${level + 1}"><span style="--w:${expPercent}%"></span><i class="sys-rope-knot" aria-hidden="true"></i></div>
                        <span class="sys-exp-node sys-exp-node-next">Lv.${level + 1}</span>
                    </div>
                    <p class="sys-exp-foot">Còn <strong>${100 - expPercent}%</strong> nữa đột phá cấp ${level + 1} · Thiên Đạo Thù Cần đang cộng dồn</p>
                </div>
            </div>
        </div>
        <blockquote class="sys-quote"><span>“${o.quote}”</span></blockquote>
        <div class="sys-tabs" role="tablist" aria-label="Mục hồ sơ">
            <button class="sys-tab active" type="button" role="tab" aria-selected="true" data-sys-tab="profile">◈ Hồ sơ</button>
            <button class="sys-tab" type="button" role="tab" aria-selected="false" data-sys-tab="skills">⚔ Kỹ năng</button>
            <button class="sys-tab" type="button" role="tab" aria-selected="false" data-sys-tab="quests">🏆 Nhiệm vụ</button>
        </div>
        <div class="sys-tab-panel active" data-sys-panel="profile">
            <div class="sys-grid">
                <section class="sys-card">
                    <h2>◈ Thông tin ký chủ</h2>
                    ${infoRows}
                </section>
                <section class="sys-card">
                    <h2>◈ Thuộc tính</h2>
                    ${statRows}
                </section>
            </div>
        </div>
        <div class="sys-tab-panel" data-sys-panel="skills" hidden>
            <div class="sys-grid">
                <section class="sys-card">
                    <h2>◈ Kỹ năng</h2>
                    ${skillRows}
                </section>
                <section class="sys-card">
                    <h2>◈ Trang bị</h2>
                    ${equipRows}
                </section>
            </div>
        </div>
        <div class="sys-tab-panel" data-sys-panel="quests" hidden>
            <div class="sys-grid">
                <section class="sys-card sys-card-wide">
                    <h2>◈ Nhiệm vụ đang làm</h2>
                    ${questRows}
                </section>
                <section class="sys-card sys-card-wide">
                    <h2>◈ Thành tựu</h2>
                    <div class="sys-badges">${badges}</div>
                </section>
            </div>
        </div>
        <p class="sys-foot">Tàng Kinh Các · Web đọc truyện cá nhân của ${o.name} · Chỉ số mang tính minh họa phong cách hệ thống</p>
    </div>`;
    el.dataset.rendered = '1';
    el.querySelectorAll('.sys-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            el.querySelectorAll('.sys-tab').forEach(t => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            el.querySelectorAll('.sys-tab-panel').forEach(panel => {
                const active = panel.dataset.sysPanel === tab.dataset.sysTab;
                panel.hidden = !active;
                panel.classList.toggle('active', active);
                if (active) animateSysCounts(panel);
            });
        });
    });
    animateSysCounts(el);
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
        .replace(/\s+/g, ' ')
        .trim();
    return cleaned || fallback;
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
    document.getElementById('year').textContent = new Date().getFullYear();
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
    viewOwner.classList.add('hidden');
    viewAudioHome.classList.add('hidden');
    viewDetail.classList.add('hidden');
    viewReader.classList.add('hidden');
    viewAudio.classList.add('hidden');

    document.getElementById('navHome').classList.remove('active');
    document.getElementById('navAudioHome').classList.remove('active');
    document.getElementById('navOwner').classList.remove('active');

    if (parts[0] === 'home' || parts[0] === '') {
        viewHome.classList.remove('hidden');
        document.getElementById('navHome').classList.add('active');
        document.title = "Tàng Kinh Các · Thư viện truyện cá nhân";
        window.scrollTo(0, 0);
    }
    else if (parts[0] === 'owner') {
        renderOwnerProfile();
        viewOwner.classList.remove('hidden');
        document.getElementById('navOwner').classList.add('active');
        document.title = "Hồ sơ ký chủ - Tàng Kinh Các";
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
        renderStoryGrid(getFilteredStories());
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
                ${story.author && story.author !== 'Đang cập nhật' ? `<div class="story-card-author">${story.author}</div>` : ''}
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
    const term = searchInput.value.toLocaleLowerCase().trim();
    const filtered = storiesData.filter(story => {
        const matchesGenre = activeGenre === 'ALL' ||
            (Array.isArray(story.genres) && story.genres.includes(activeGenre));
        const matchesSearch = `${story.title || ''} ${story.author || ''}`
            .toLocaleLowerCase()
            .includes(term);
        return matchesGenre && matchesSearch;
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
        .filter(item => item.progress && item.story.chapters.includes(item.progress.chapterFile))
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
    document.body.classList.remove('reader-theme-dark', 'reader-theme-gray', 'reader-theme-sepia', 'reader-theme-light');
    document.body.classList.add(`reader-theme-${savedSettings.readerTheme}`);
    document.querySelectorAll('.r-theme-btn').forEach(btn => {
        const active = btn.dataset.rtheme === savedSettings.readerTheme;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    document.documentElement.style.setProperty('--font-size-reader', `${currentReaderFontSize}px`);
    document.documentElement.style.setProperty('--font-family-reader', fontFamilies[currentFontFamilyMode]);
    document.documentElement.style.setProperty('--reader-line-height', String(currentReaderLineHeight));
    document.getElementById('fontSizeDisplay').textContent = `${currentReaderFontSize}px`;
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
            readerTheme: ['dark', 'gray', 'sepia', 'light'].includes(value.readerTheme) ? value.readerTheme : defaults.readerTheme,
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

    const genresTags = Array.isArray(currentStory.genres) ? currentStory.genres.filter(g => g !== 'Khác').map(g => `<span class="tag">${g}</span>`).join('') : '';
    const firstChapNum = getFirstChapNum(currentStory);
    const totalChapters = currentStory.chapters ? currentStory.chapters.length : 0;
    const savedProgress = getReadingProgress(currentStory.id);
    const savedIndex = savedProgress ? currentStory.chapters.indexOf(savedProgress.chapterFile) : -1;
    const cover = getCoverUrl(currentStory);
    currentReaderMode = getStoredReaderMode(currentStory.id);
    const firstChapter = currentStory.chapters[0];
    const startRoute = getReaderRoute(currentStory.id, firstChapter, currentReaderMode);

    storyDetailContent.innerHTML = `
        <img src="${cover}" alt="Bìa truyện ${currentStory.title}" onerror="this.onerror=null;this.src='./assets/cover-placeholder.svg'">
        <div class="story-detail-info">
            <h2>${currentStory.title}</h2>
            <div class="story-meta-row">
                ${currentStory.author && currentStory.author !== 'Đang cập nhật' ? `<span><strong>Tác giả:</strong> ${currentStory.author}</span>` : ''}
                <span><strong>Trạng thái:</strong> <span style="color: var(--accent);">${currentStory.status || 'Đang cập nhật'}</span></span>
                <span><strong>Tổng chương:</strong> ${totalChapters}</span>
            </div>
            <div>${genresTags}</div>
            ${currentStory.description && currentStory.description !== 'Mô tả đang được cập nhật...' ? `<div class="story-description">${currentStory.description}</div>` : ''}
            ${totalChapters > 0 ? `
                <div class="story-actions">
                    <a class="btn-read-start" href="${startRoute}">🚀 Bắt đầu đọc</a>
                    ${savedIndex >= 0 ? `<a class="btn-secondary" href="#read/${encodeURIComponent(currentStory.id)}/resume/${firstChapNum + savedIndex}">Đọc tiếp chương ${firstChapNum + savedIndex}</a>` : ''}
                    <button class="btn-secondary" type="button" id="shareStoryBtn">Chia sẻ</button>
                </div>
            ` : ''}
        </div>
    `;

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
}

window.switchChapterGroup = function(pageNum) {
    document.querySelectorAll('.group-tab-btn').forEach((btn, idx) => {
        const active = idx + 1 === pageNum;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    renderChapterListForGroup(pageNum);
};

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
        listHTML += `
            <li class="chapter-item">
                <a class="chapter-link" href="${route}">
                    <span>📖 ${label}</span>
                    <span class="chapter-link-action">Đọc ngay →</span>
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
    document.getElementById('readerControlsClose').addEventListener('click', () => setReaderControlsOpen(false));
    document.getElementById('btnReaderToc').addEventListener('click', openReaderToc);
    document.getElementById('readerTocClose').addEventListener('click', () => closeReaderSheets());
    document.getElementById('btnReaderComments').addEventListener('click', openReaderComments);
    document.getElementById('readerCommentClose').addEventListener('click', () => closeReaderSheets());
    document.getElementById('readerSheetBackdrop').addEventListener('click', () => closeReaderSheets());
    document.getElementById('btnReaderDayNight').addEventListener('click', toggleReaderDayNight);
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
    const isLight = document.body.classList.contains('reader-theme-light');
    document.getElementById('dayNightLabel').textContent = isLight ? 'Ban đêm' : 'Ban ngày';
}

function applyReaderTheme(theme) {
    document.body.classList.remove('reader-theme-dark', 'reader-theme-gray', 'reader-theme-sepia', 'reader-theme-light');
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
    const isLight = document.body.classList.contains('reader-theme-light');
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
    document.getElementById('fontSizeDisplay').textContent = `${currentReaderFontSize}px`;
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

            const chapterBlock = document.createElement('article');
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
                    contentHTML = data.content.map(p => `<p>${String(p).replace(/\n/g, '<br>')}</p>`).join('');
                } else if (data.content) {
                    contentHTML = `<p>${String(data.content).replace(/\n/g, '<br>')}</p>`;
                }

                chapterBlock.innerHTML = `
                    <div class="chapter-divider">
                        <div class="chapter-kicker-top">${chapTitle}</div>
                        <div class="chapter-eyebrow">Chương ${chapNumLabel}</div>
                        ${chapName ? `<h3>${chapName}</h3>` : ''}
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
    window.addEventListener('scroll', () => {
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
    });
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
                    <span>🎧 ${item.title || ('Tập ' + (idx + 1))}</span>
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

    document.getElementById('audioCurrentTrackTitle').textContent = `Đang phát: ${track.title || ('Tập ' + (index + 1))}`;
    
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
                document.getElementById('audioCurrentTrackTitle').textContent = `Đã tải: ${track.title || ('Tập ' + (index + 1))} (Nhấn Play để nghe)`;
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
// ===== Thời tiết theo định vị: giao diện đổi theo trời thật nơi bạn ở =====
function weatherModeFromCode(code) {
    if ([200, 386, 389, 392, 395].includes(code)) return 'storm';
    if ([176, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 311, 314, 317, 320, 353, 356, 359, 362, 365, 374, 377].includes(code)) return 'rain';
    if ([143, 248, 260].includes(code)) return 'fog';
    if ([119, 122].includes(code)) return 'cloud';
    if (code === 116) return 'partly';
    return 'clear';
}
const WEATHER_LABELS = { clear: 'Trời quang', partly: 'Ít mây', cloud: 'Nhiều mây', fog: 'Sương mù', rain: 'Đang mưa', storm: 'Mưa giông' };
const WEATHER_ICONS = { clear: '☀️', partly: '🌤️', cloud: '☁️', fog: '🌫️', rain: '🌧️', storm: '⛈️' };
function applyWeather(mode, temp, place) {
    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18;
    document.body.classList.remove('wx-clear', 'wx-partly', 'wx-cloud', 'wx-fog', 'wx-rain', 'wx-storm', 'wx-day', 'wx-night');
    document.body.classList.add(`wx-${mode}`, isDay ? 'wx-day' : 'wx-night');
    const chip = document.getElementById('weatherChip');
    if (chip && temp !== null && temp !== undefined) {
        const icon = mode === 'clear' && !isDay ? '🌙' : WEATHER_ICONS[mode];
        chip.textContent = `${icon} ${place || 'TP.HCM'} ${temp}°C · ${WEATHER_LABELS[mode]}`;
        chip.classList.remove('hidden');
    }
}
async function fetchWeatherAt(lat, lon, fallbackPlace) {
    const [wxRes, geoRes] = await Promise.allSettled([
        fetch(`https://wttr.in/${lat},${lon}?format=j1`),
        fallbackPlace ? Promise.reject(new Error('skip')) :
            fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&accept-language=vi`)
    ]);
    if (wxRes.status !== 'fulfilled' || !wxRes.value.ok) return;
    const data = await wxRes.value.json();
    const cur = data.current_condition[0];
    const mode = weatherModeFromCode(Number(cur.weatherCode));
    const temp = Number(cur.temp_C);
    let place = fallbackPlace || '';
    if (!place && geoRes.status === 'fulfilled' && geoRes.value.ok) {
        try {
            const geo = await geoRes.value.json();
            const a = geo.address || {};
            place = a.city || a.town || a.state || a.county || '';
        } catch (e) { /* giữ trống */ }
    }
    if (!place) place = 'Vị trí của bạn';
    applyWeather(mode, temp, place);
    try { localStorage.setItem('wx_loc', JSON.stringify({ mode, temp, place, lat, lon, at: Date.now() })); } catch (e) {}
}
function loadWeather() {
    const forced = new URLSearchParams(location.search).get('wx');
    if (forced && WEATHER_LABELS[forced]) { applyWeather(forced, 28, 'TP.HCM'); return; }
    const fallback = () => fetchWeatherAt(10.7769, 106.7009, 'TP.HCM').catch(() => {});
    if (!navigator.geolocation) { fallback(); return; }
    navigator.geolocation.getCurrentPosition(pos => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        try {
            const cached = JSON.parse(localStorage.getItem('wx_loc') || 'null');
            if (cached && Date.now() - cached.at < 30 * 60 * 1000 &&
                Math.abs(cached.lat - lat) < 0.2 && Math.abs(cached.lon - lon) < 0.2) {
                applyWeather(cached.mode, cached.temp, cached.place);
                return;
            }
        } catch (e) { /* bỏ qua cache hỏng */ }
        fetchWeatherAt(lat, lon, '').catch(() => {});
    }, fallback, { timeout: 8000, maximumAge: 10 * 60 * 1000 });
}
loadWeather();

// PWA + iPhone voice listening with auto next chapter
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(()=>{}); }
let tkcSpeaking=false, tkcQueue=[], tkcAutoNext=true;
function tkcStopSpeak(){ tkcSpeaking=false; tkcQueue=[]; speechSynthesis.cancel(); const b=document.getElementById('btnReaderListen'); if(b)b.querySelector('span').textContent='Nghe'; }
function tkcSpeakNext(){
  if(!tkcQueue.length){
    tkcSpeaking=false;
    const b=document.getElementById('btnReaderListen'); if(b)b.querySelector('span').textContent='Nghe';
    if(tkcAutoNext){ navigateReader(1); setTimeout(tkcStartSpeak,2500); }
    return;
  }
  const text=tkcQueue.shift();
  const u=new SpeechSynthesisUtterance(text);
  u.lang='vi-VN'; u.rate=1.0;
  const savedVoice=localStorage.getItem('tkc_voice'); const voice=speechSynthesis.getVoices().find(v=>v.name===savedVoice)||speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('vi'));
  if(voice)u.voice=voice;
  u.onend=tkcSpeakNext; u.onerror=tkcSpeakNext;
  speechSynthesis.speak(u);
}
function tkcStartSpeak(){
  const blocks=Array.from(document.querySelectorAll('.single-chapter-block p, .chapter-content-box p'));
  const texts=blocks.map(p=>p.textContent.trim()).filter(Boolean);
  if(!texts.length)return;
  tkcQueue=texts; tkcSpeaking=true;
  const b=document.getElementById('btnReaderListen'); if(b)b.querySelector('span').textContent='Dừng';
  tkcSpeakNext();
}
document.addEventListener('click',e=>{
  if(e.target.closest('#btnReaderListen')){ tkcSpeaking?tkcStopSpeak():tkcStartSpeak(); }
});

// Voice picker: list all system voices like Safari
function tkcLoadVoices(){
  const sel=document.getElementById('tkcVoiceSelect'); if(!sel)return;
  const voices=speechSynthesis.getVoices();
  const saved=localStorage.getItem('tkc_voice')||'';
  sel.innerHTML='<option value="">Giọng mặc định</option>'+voices.map(v=>`<option value="${v.name}" ${v.name===saved?'selected':''}>${v.name} (${v.lang})</option>`).join('');
}
if('speechSynthesis' in window){ speechSynthesis.onvoiceschanged=tkcLoadVoices; }
document.addEventListener('change',e=>{
  if(e.target.id==='tkcVoiceSelect') localStorage.setItem('tkc_voice',e.target.value);
});
