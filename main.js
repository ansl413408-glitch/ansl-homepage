/* ============================================================
   ANSL — 공통 스크립트
   ① 헤더 · 푸터 · 메뉴를 모든 페이지에 자동으로 주입
   ② 현재 페이지 메뉴 자동 강조
   ③ 스크롤 등장 애니메이션
   ④ 모바일 햄버거 메뉴

   ★ 메뉴를 바꾸고 싶으면 아래 NAV 하나만 고치면
     전체 페이지에 동시에 반영됩니다.
   ============================================================ */

/* ── 로고 (좌측 상단) ───────────────────────────────────────
   emblem      : 흰 헤더에서 쓰는 서울대 정장 (남색)
   emblemWhite : 메인 히어로 사진 위에서 쓰는 정장 (흰색)
   ※ 서울대 UI 가이드의 정장 최소 크기는 높이 10mm(약 38px) 입니다.
--------------------------------------------------------------- */
var LOGO = {
  title: 'ANSL',
  sub: 'Advanced Next-generation Semiconductor Lab',
  emblem: 'snu_ui_download.png',
  emblemWhite: 'snu-emblem-white.png'
};

/* ── 상단 메뉴 구성 ───────────────────────────────────────────
   label : 상위 카테고리 (대문자)
   href  : 상위 카테고리를 클릭했을 때 이동할 페이지
   sub   : 마우스를 올리면 펼쳐지는 하위 항목들 (없으면 [] )
--------------------------------------------------------------- */
var NAV = [
  { label: 'RESEARCH', href: 'research', sub: [
    { label: 'Research Topics', href: 'research' },
    { label: 'Projects',        href: 'research#projects' }
  ]},
  { label: 'PUBLICATIONS', href: 'publications-journal', sub: [
    { label: 'Journal',    href: 'publications-journal' },
    { label: 'Conference', href: 'publications-conference' },
    { label: 'Patent',     href: 'publications-patent' }
  ]},
  { label: 'MEMBERS', href: 'members-professor', sub: [
    { label: 'Professor',   href: 'members-professor' },
    { label: 'Researchers', href: 'members-researchers' }
  ]},
  { label: 'GALLERY', href: 'gallery', sub: [] }
];

/* ── 푸터 내용 ─────────────────────────────────────────────── */
var FOOTER = {
  addr:  'Department of Materials Science and Engineering<br>' +
         'Seoul National University, 1 Gwanak-ro, Gwanak-gu, Seoul',
  email: 'joonkyuhan@snu.ac.kr'
};


/* ============================================================
   유틸: 현재 페이지 파일명 (해시 제외)
   ============================================================ */
function currentFile() {
  var p = location.pathname.split('/').pop().replace(/\.html$/, '');  /* .html 있어도/없어도 동일 처리 */
  return (p || 'index').toLowerCase();                                /* 루트('/')는 index */
}
function fileOf(href) {
  return href.split('#')[0].replace(/\.html$/, '').toLowerCase();
}


/* ============================================================
   ⓵ 파비콘(브라우저 탭 로고) 주입
      아이콘을 바꾸려면 favicon-32/180/256.png 파일만 교체하세요.
   ============================================================ */
(function setFavicon() {
  var el = document.createElement('link');
  el.rel = 'icon';
  el.type = 'image/png';
  el.href = 'snu_ui_download.png';   // 고해상도 하나로 충분 (브라우저가 자동 축소)
  document.head.appendChild(el);
})();


/* ============================================================
   ① 헤더 주입
   ============================================================ */
(function buildHeader() {
  var mount = document.getElementById('hd');
  if (!mount) return;

  var cur = currentFile();

  var cols = NAV.map(function (col) {
    var owns = fileOf(col.href) === cur ||
               col.sub.some(function (s) { return fileOf(s.href) === cur; });

    var subHTML = col.sub.map(function (s) {
      var isCur = fileOf(s.href) === cur ? ' class="current"' : '';
      return '<a href="' + s.href + '"' + isCur + '>' + s.label + '</a>';
    }).join('');

    return '' +
      '<div class="col">' +
        '<a class="top' + (owns ? ' current' : '') + '" href="' + col.href + '">' + col.label + '</a>' +
        (subHTML ? '<div class="sub">' + subHTML + '</div>' : '') +
      '</div>';
  }).join('');

  mount.innerHTML = '' +
    '<div class="hd-inner">' +
      '<a class="logo" href="index">' +
        '<img class="logo-em" src="' + LOGO.emblem + '" width="46" height="48" alt="Seoul National University">' +
        '<img class="logo-em logo-em-w" src="' + LOGO.emblemWhite + '" width="46" height="48" alt="Seoul National University">' +
        '<span class="logo-tx"><b>' + LOGO.title + '</b><small>' + LOGO.sub + '</small></span>' +
      '</a>' +
      '<button class="burger" aria-label="menu">☰</button>' +
      '<nav class="nav">' + cols + '</nav>' +
    '</div>';
})();


/* ============================================================
   ② 푸터 주입
   ============================================================ */
(function buildFooter() {
  var mount = document.querySelector('footer');
  if (!mount) return;

  mount.innerHTML = '' +
    '<div class="wrap">' +
      '<div class="fl">' +
        '<div class="foot-brand">' +
          '<img class="foot-logo" src="snu-emblem-white.png" alt="Seoul National University">' +
          '<div><b>ANSL</b> · Advanced Next-generation Semiconductor Lab<br>' + FOOTER.addr + '</div>' +
        '</div>' +
        '<div><b>Email</b> <a href="mailto:' + FOOTER.email + '">' + FOOTER.email + '</a><br>' +
             '<a href="index">Home</a></div>' +
      '</div>' +
      '<div class="copy">© 2026 ANSL, Seoul National University. All rights reserved.</div>' +
    '</div>';
})();


/* ============================================================
   ③ 스크롤 등장 애니메이션
   HTML에 data-ani="up|left|right|scale|fade" 만 붙이면 동작.
   지연은 data-delay="150" (밀리초).
   ============================================================ */
(function () {
  var targets = document.querySelectorAll('[data-ani]');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('on'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.style.transitionDelay = (el.dataset.delay || 0) + 'ms';
      el.classList.add('on');
      io.unobserve(el);
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -10% 0px'
  });

  targets.forEach(function (el) { io.observe(el); });
})();


/* ============================================================
   ④ 모바일 햄버거 메뉴
   ============================================================ */
(function () {
  var hd = document.getElementById('hd');
  var burger = document.querySelector('.burger');
  if (!hd || !burger) return;

  burger.addEventListener('click', function () {
    hd.classList.toggle('open');
    burger.textContent = hd.classList.contains('open') ? '✕' : '☰';
  });
})();


/* ============================================================
   ⑤ 홈 히어로 위에서는 헤더를 투명하게
      사진을 지나 스크롤하면 body 에 .scrolled 를 붙여
      원래의 흰색 헤더로 되돌립니다. (CSS의 body.home 규칙과 짝)
   ============================================================ */
(function () {
  var body = document.body;
  if (!body.classList.contains('home')) return;

  var hero = document.querySelector('.hero');
  if (!hero) return;

  function sync() {
    /* 히어로 끝에서 헤더 높이만큼 남았을 때 전환 */
    body.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - 100);
  }

  sync();
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
})();
