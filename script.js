/* =========================================================
   سكربت صفحة الدروس
   وظيفته: تمرير سلس للدرس المختار + تمييز الرابط النشط أثناء التمرير
   ========================================================= */

// ===== 1) نجيب عناصر الصفحة اللي هنشتغل عليها =====
const header = document.getElementById("site-header");
const navLinks = document.querySelectorAll(".nav-link");
const lessonCards = document.querySelectorAll(".lesson-card");
const nav = document.querySelector(".lessons-nav");

// بنحترم إعداد "تقليل الحركة" في نظام المستخدم
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// ===== 2) حساب ارتفاع الهيدر وهو مثبّت =====
// بنقيسه من الواقع (مش رقم ثابت) لأن الشريط بيلف على الموبايل وبيبقى أطول
function updateHeaderOffset() {
  if (!nav) return;
  // ارتفاع الشريط + الشريط المتدرج والحد السفلي (حوالي 4 بكسل)
  const height = nav.offsetHeight + 6;
  document.documentElement.style.setProperty("--header-h", height + "px");
}

function headerOffset() {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--header-h");
  return parseFloat(value) || 110;
}

// ===== 3) تمييز الرابط النشط + البطاقة الحالية =====
let activeId = null;

function setActive(id) {
  if (id === activeId) return; // مفيش تغيير، مش محتاجين نعيد أي حاجة
  activeId = id;

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === "#" + id;
    link.classList.toggle("active", isActive);

    // aria-current بتخلي قارئ الشاشة يعرف انت واقف على أي درس
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  lessonCards.forEach((card) => {
    const isActive = card.id === id;
    card.classList.remove("highlighted");
    if (isActive) {
      // إعادة تشغيل النبضة: بنشيل الكلاس ونعيده بعد ما المتصفح يحسب الستايل
      void card.offsetWidth;
      card.classList.add("highlighted");
    }
  });

  // على الموبايل الشريط بيتزحلق بالعرض، فبنقرّب الرابط النشط للنص
  centerActiveLink();
}

function centerActiveLink() {
  if (!nav) return;

  const active = nav.querySelector(".nav-link.active");
  if (!active) return;

  // لو كل الروابط ظاهرة مش محتاجين نزحلق حاجة
  if (nav.scrollWidth <= nav.clientWidth + 2) return;

  const navBox = nav.getBoundingClientRect();
  const linkBox = active.getBoundingClientRect();
  const distance = linkBox.left + linkBox.width / 2 - (navBox.left + navBox.width / 2);

  nav.scrollBy({
    left: distance,
    behavior: reduceMotion.matches ? "auto" : "smooth",
  });
}

// ===== 4) مين الدرس اللي احنا واقفين عنده دلوقتي؟ =====
function updateActiveLesson() {
  if (!lessonCards.length) return;

  const offset = headerOffset() + 24;
  let current = lessonCards[0];

  lessonCards.forEach((card) => {
    // آخر بطاقة بدايتها عدّت الخط اللي تحت الهيدر = الدرس الحالي
    if (card.getBoundingClientRect().top <= offset) {
      current = card;
    }
  });

  // لو وصلنا آخر الصفحة، نعتبر آخر درس هو النشط
  const reachedBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (reachedBottom) {
    current = lessonCards[lessonCards.length - 1];
  }

  setActive(current.id);
}

// ===== 5) ربط التمرير بالصفحة (بـ requestAnimationFrame عشان الأداء) =====
let ticking = false;
let settleTimer = null;

function onScroll() {
  if (ticking) return;
  ticking = true;

  requestAnimationFrame(() => {
    ticking = false;

    // ظل الهيدر بيظهر بعد أول تمرير بسيط
    header.classList.toggle("is-scrolled", window.scrollY > 60);

    // أثناء التمرير السلس بعد الضغط، بنسيب الرابط المختار ثابت شوية
    if (Date.now() >= ignoreSpyUntil) {
      updateActiveLesson();
    }

    scheduleSettle();
  });
}

// بعد ما التمرير يهدى (وإن الهيدر يكون خلص يتصغّر) بنعيد الحساب مرة أخيرة
function scheduleSettle() {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    if (Date.now() < ignoreSpyUntil) {
      scheduleSettle();
      return;
    }
    updateActiveLesson();
  }, 280);
}

// ===== 6) الضغط على رابط درس =====
let ignoreSpyUntil = 0;

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = (link.getAttribute("href") || "").replace("#", "");
    const card = document.getElementById(id);
    if (!card) return; // لو الرابط مش لبطاقة موجودة، نسيب المتصفح يتصرف لوحده

    event.preventDefault();

    // بننزل للبطاقة مع ترك مسافة فوقها بمقدار ارتفاع الهيدر
    const top = card.getBoundingClientRect().top + window.scrollY - headerOffset() - 12;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: reduceMotion.matches ? "auto" : "smooth",
    });

    setActive(id);

    // نحدّث الرابط في شريط العنوان من غير ما نضيف خطوة جديدة في الهيستوري
    if (history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }

    // نسيب التمييز ثابت لحد ما التمرير السلس يخلص
    ignoreSpyUntil = Date.now() + (reduceMotion.matches ? 0 : 700);
  });
});

// ===== 7) التشغيل =====
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => {
  updateHeaderOffset();
  updateActiveLesson();
});

// أول تحميل للصفحة
updateHeaderOffset();

// لو الصفحة اتفتحت برابط فيه #lesson-x نبدأ من الدرس ده
const startId = window.location.hash ? window.location.hash.replace("#", "") : "";
if (startId && document.getElementById(startId)) {
  setActive(startId);
  // نسيب الدرس اللي في الرابط هو النشط لحد ما المستخدم يبدأ يتمرر بنفسه
  ignoreSpyUntil = Date.now() + 600;
  updateActiveLesson();
} else {
  updateActiveLesson();
}
