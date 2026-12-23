
const MENU = [
  {id:"home",label:"HOME",dock:"홈",icon:"⌂"},
  {id:"about",label:"학과 소개",dock:"학과소개",icon:"🏫"},
 // {id:"curriculum",label:"교육과정",dock:"교육",icon:"02"},
  {id:"nano",label:"나노디그리 과정",dock:"나노디그리",icon:"NANO"},
  {id:"program",label:"특성화 프로그램",dock:"프로그램",icon:"💻"},
  {id:"ai",label:"AI와 세무회계",dock:"AI와 세무회계",icon:"AI"},
  {id:"admission",label:"입학 안내",dock:"입학안내",icon:"IN"},
  {id:"faq",label:"FAQ",dock:"FAQ",icon:"?"},
  {id:"community",label:"커뮤니티",dock:"커뮤니티",icon:"♡"},
];

const nav = document.getElementById("desktopNav");
const dock = document.getElementById("mobileDock");
const toggle = document.getElementById("menuToggle");

nav.innerHTML = MENU.map(m =>
  `<button class="nav-link" data-page="${m.id}">${m.label}</button>`
).join("");

const dockItems = ["home","ai","nano","program","community","admission"];

// 커뮤니티의 입학 안내 카드를 지정 기간에만 입학설명회로 전환
function updateCommunityAdmissionCard() {
  const card = document.querySelector('#page-community a.community-card[href*="#admission"]');
  if (!card) return;

  const now = Date.now();
  const start = Date.parse("2026-12-24T09:00:00+09:00");
  const end = Date.parse("2027-01-08T21:00:00+09:00");
  const isEventPeriod = now >= start && now <= end;

  if (isEventPeriod) {
    card.href = "https://go.khcu.ac.kr/ad/notice/detail.do?seq=200386863";
    card.setAttribute("aria-label", "입학설명회 안내 새 창에서 열기");
    card.querySelector(".community-name").textContent = "입학설명회";
  } else {
    card.href = "https://taxation-accounting-homepage.vercel.app/#admission";
    card.setAttribute("aria-label", "입학안내 새 창에서 열기");
    card.querySelector(".community-name").textContent = "입학 안내";
  }
}

updateCommunityAdmissionCard();

dock.innerHTML = dockItems.map(id => {
  const m = MENU.find(x => x.id === id);
  return `
    <button class="dock-link" data-page="${m.id}">
      <b>${m.icon}</b>${m.dock}
    </button>
  `;
}).join("");

// 페이지 전환
function showPage(id) {
  if (!MENU.some(m => m.id === id)) id = "home";

  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === `page-${id}`);
  });

  document.querySelectorAll("[data-page]").forEach(b => {
    b.classList.toggle("active", b.dataset.page === id);
  });

  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");

  history.replaceState(null, "", `#${id}`);

  window.scrollTo({top:0, behavior:"smooth"});

  document.getElementById("app").focus({preventScroll:true});
}

document.addEventListener("click", e => {
  const page = e.target.closest("[data-page]");

  if (page) {
    e.preventDefault();
    showPage(page.dataset.page);
    return;
  }

  const go = e.target.closest("[data-go]");

  if (go) showPage(go.dataset.go);
});

// 모바일 메뉴 토글
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});


// ===================================
// 교육과정 전체 테이블 출력
// ===================================

function renderCurriculum(panelId = "curriculumPanel") {
  const curriculum = SITE_CONTENT.curriculum;
  const years = [1, 2, 3, 4];

  let rows = "";
  let firstCount = 0;
  let secondCount = 0;

  years.forEach(year => {
    const firstSemester = curriculum[year]?.[1] || [];
    const secondSemester = curriculum[year]?.[2] || [];

    const maxRows = Math.max(
      firstSemester.length,
      secondSemester.length,
      1
    );

    for (let i = 0; i < maxRows; i++) {
      rows += "<tr>";

      // 학년
      if (i === 0) {
        rows += `
          <th class="curriculum-year" rowspan="${maxRows}">
            ${year}학년
          </th>
        `;
      }

      // 1학기
      rows += `
        <td>${firstSemester[i] || ""}</td>
        <td class="credit-cell">
          ${firstSemester[i] ? "3" : ""}
        </td>
      `;

      // 2학기
      rows += `
        <td>${secondSemester[i] || ""}</td>
        <td class="credit-cell">
          ${secondSemester[i] ? "3" : ""}
        </td>
      `;

      rows += "</tr>";
    }

    firstCount += firstSemester.length;
    secondCount += secondSemester.length;
  });

  const firstCredits = firstCount * 3;
  const secondCredits = secondCount * 3;

  const totalCount = firstCount + secondCount;
  const totalCredits = firstCredits + secondCredits;

  const panel = document.getElementById(panelId);

  if (!panel) return;

  // 학년별 탭 제거
  document.querySelectorAll("[data-year]").forEach(button => {
    button.style.display = "none";
  });

  panel.innerHTML = `
    <div class="curriculum-heading">
      <div>
        <p class="eyebrow">CURRICULUM</p>
        <h3>세무회계학과 교육과정</h3><br>
 
      </div>

      
    </div>

    <div class="curriculum-table-scroll">
      <table class="curriculum-table">
        <thead>
          <tr>
            <th rowspan="2">학년</th>
            <th colspan="2">1학기</th>
            <th colspan="2">2학기</th>
          </tr>
          <tr>
            <th>교과목명</th>
            <th>학점</th>
            <th>교과목명</th>
            <th>학점</th>
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>

        <tfoot>
          <tr>
            <th>합계</th>
            <th>${firstCount}과목</th>
            <th>${firstCredits}</th>
            <th>${secondCount}과목</th>
            <th>${secondCredits}</th>
          </tr>
        </tfoot>
      </table>
    </div>

    <p class="curriculum-note">
      ※ 교과목 및 학점은 학과의 공식 교육과정에 따라 변경될 수 있습니다.
    </p>
  `;

  // 테이블 CSS 추가
  if (!document.getElementById("curriculum-style")) {
    const style = document.createElement("style");

    style.id = "curriculum-style";

    style.textContent = `
      .curriculum-heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 16px;
        margin-bottom: 24px;
      }

      .curriculum-heading h3 {
        margin: 5px 0 8px;
      }

      .curriculum-description {
        color: #737987;
        font-size: 14px;
      }

      .course-count {
        color: #a6192e;
        font-weight: 700;
        white-space: nowrap;
        font-size: 14px;
      }

      .curriculum-table-scroll {
        width: 100%;
        overflow-x: auto;
        border: 1px solid #e7e8eb;
        border-radius: 12px;
        background: #fff;
      }

      .curriculum-table {
        width: 100%;
        min-width: 620px;
        border-collapse: collapse;
        text-align: center;
        font-size: 14px;
        color: #343a46;
      }

      .curriculum-table th,
      .curriculum-table td {
        padding: 13px 10px;
        border: 1px solid #e9eaed;
        line-height: 1.5;
      }

      .curriculum-table thead th {
        background: #f7f7f8;
        font-weight: 700;
        color: #26344b;
      }

      .curriculum-table thead tr:first-child th {
        border-top: 2px solid #a6192e;
      }

      .curriculum-table .curriculum-year {
        width: 76px;
        background: #fafafa;
        font-weight: 700;
        color: #26344b;
        vertical-align: middle;
      }

      .curriculum-table .credit-cell {
        width: 58px;
        color: #697386;
      }

      .curriculum-table tbody tr:hover {
        background: #fbfcfe;
      }

      .curriculum-table tfoot th {
        background: #f7f8fa;
        color: #003478;
        font-weight: 700;
      }

      .curriculum-table tfoot th:first-child {
        color: #26344b;
      }

      .curriculum-note {
        margin-top: 14px;
        color: #858b98;
        font-size: 12px;
      }

      @media (max-width: 640px) {
        .curriculum-heading {
          align-items: flex-start;
          flex-direction: column;
        }

        .curriculum-table {
          font-size: 12px;
        }

        .curriculum-table th,
        .curriculum-table td {
          padding: 10px 8px;
        }
      }
    `;

    document.head.appendChild(style);
  }
}

// AI 페이지 교과목 개설표 팝업
const curriculumModal = document.getElementById("aiCurriculumModal");
const openCurriculumButton = document.getElementById("openAiCurriculum");
let lastCurriculumTrigger = null;

function closeCurriculumModal() {
  if (!curriculumModal) return;
  curriculumModal.classList.remove("is-open");
  curriculumModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("curriculum-modal-open");
  if (lastCurriculumTrigger) lastCurriculumTrigger.focus();
}

if (curriculumModal && openCurriculumButton) {
  openCurriculumButton.addEventListener("click", () => {
    lastCurriculumTrigger = openCurriculumButton;
    renderCurriculum("aiCurriculumPanel");
    curriculumModal.classList.add("is-open");
    curriculumModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("curriculum-modal-open");
    curriculumModal.querySelector(".curriculum-modal-dialog").focus();
  });

  curriculumModal.querySelectorAll("[data-close-curriculum]").forEach(button => {
    button.addEventListener("click", closeCurriculumModal);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && curriculumModal.classList.contains("is-open")) {
      closeCurriculumModal();
    }
  });
}

// 교육과정 실행
//renderCurriculum();


// ===================================
// FAQ 출력 및 아코디언
// ===================================

document.getElementById("faqList").innerHTML =
  SITE_CONTENT.faq.map((f, i) => `
    <article class="faq-item">
      <button class="faq-question" aria-expanded="false">
        <span>Q${String(i + 1).padStart(2, "0")}</span>
        ${f.q}
        <b>＋</b>
      </button>

      <div class="faq-answer">${f.a}</div>
    </article>
  `).join("");

document.getElementById("faqList").addEventListener("click", e => {
  const btn = e.target.closest(".faq-question");

  if (!btn) return;

  const item = btn.closest(".faq-item");
  const open = item.classList.toggle("open");

  btn.setAttribute("aria-expanded", String(open));
  btn.querySelector("b").textContent = open ? "−" : "＋";
});


// ===================================
// 연도 및 초기 페이지 설정
// ===================================

document.getElementById("year").textContent =
  new Date().getFullYear();

const initial = location.hash.replace("#", "");

showPage(
  MENU.some(m => m.id === initial) ? initial : "home"
);
