/* =========================================================
   KUTUBXONA — script.js
   Tarkib:
   1. Yorug' / qorong'i rejim (Light / Dark Mode)
   2. Back to Top tugmasi va scroll hodisalari
   3. Mobil menyu va faol bo'lim belgisi
   4. Katalog kartalari + jadvalni qidirish va filtrlash
   5. A'zo bo'lish formasi (tekshiruv, yangi element qo'shish)
   6. Ekranga kirganda paydo bo'lish animatsiyasi
   ========================================================= */

'use strict';

/* ---------- Yordamchi funksiyalar ---------- */
const $  = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* localStorage ba'zan ishlamaydi (maxfiy rejim) — shuning uchun try/catch */
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* e'tibor bermaymiz */ } }
};

/* =========================================================
   1. YORUG' / QORONG'I REJIM
   Bu qism <head> da ishga tushadi, shuning uchun sahifa
   chizilishidan oldin tema o'rnatiladi (miltillash bo'lmaydi).
   ========================================================= */
const THEME_KEY = 'kutubxona-theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function currentTheme() {
  return document.documentElement.getAttribute('data-theme');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);

  // Tugma matni va holatini yangilash (tugma hali yaratilmagan bo'lishi mumkin)
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    const toDark = theme === 'light';
    const label = toDark ? "Qorong'i rejimga o'tish" : "Yorug' rejimga o'tish";
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

// Boshlang'ich tema: avval saqlangan tanlov, bo'lmasa — qurilma sozlamasi
const savedTheme = storage.get(THEME_KEY);
applyTheme(savedTheme || (darkQuery.matches ? 'dark' : 'light'));

function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  storage.set(THEME_KEY, next);
}

// Foydalanuvchi o'zi tanlamagan bo'lsa, qurilma sozlamasiga ergashamiz
darkQuery.addEventListener('change', (e) => {
  if (!storage.get(THEME_KEY)) applyTheme(e.matches ? 'dark' : 'light');
});

/* =========================================================
   Qolgan hamma narsa DOM tayyor bo'lgach ishga tushadi
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme());                       // tugma belgisini sinxronlash
  $('#theme-toggle').addEventListener('click', toggleTheme);

  initScrollEffects();
  initNavigation();
  initCatalog();
  initMemberForm();
  initRevealAnimation();
});

/* =========================================================
   2. BACK TO TOP + SCROLL HODISASI
   ========================================================= */
const SHOW_BTN_AFTER = 400;     // piksel: shundan keyin tugma ko'rinadi

function initScrollEffects() {
  // --- Yangi element yaratish: "Back to Top" tugmasi ---
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', 'Sahifaning yuqori qismiga qaytish');
  topBtn.title = 'Yuqoriga';
  topBtn.innerHTML =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(topBtn);

  // Bosilganda — yuqoriga silliq qaytish
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  const progress = $('#scroll-progress');
  let ticking = false;

  function onScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Tugmani ko'rsatish / yashirish
    topBtn.classList.toggle('show', scrollTop > SHOW_BTN_AFTER);

    // Sahifa necha foiz o'qilgani
    progress.style.transform = `scaleX(${maxScroll > 0 ? scrollTop / maxScroll : 0})`;
    ticking = false;
  }

  // requestAnimationFrame: scroll hodisasi juda tez-tez keladi, shuning uchun
  // hisob-kitob har kadrda bir martagina bajariladi
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll(); // sahifa o'rtasida yangilanganda ham to'g'ri holat
}

/* =========================================================
   3. MOBIL MENYU VA FAOL BO'LIM BELGISI
   ========================================================= */
function initNavigation() {
  const nav = $('#main-nav');
  const menuBtn = $('#menu-toggle');

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  }

  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Qaysi bo'lim ekranda bo'lsa, menyudagi havolasi ajralib turadi
  const links = $$('a', nav);
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => {
        const active = a.getAttribute('href') === '#' + entry.target.id;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });   // ekranning o'rtasidagi bo'lim

  sections.forEach(section => observer.observe(section));
}

/* =========================================================
   4. KATALOG KARTALARI + JADVAL FILTRI
   ========================================================= */
function initCatalog() {
  const searchInput = $('#search');
  const catSelect = $('#filter-cat');
  const statusSelect = $('#filter-status');
  const resetBtn = $('#reset-filters');
  const info = $('#result-info');
  const tbody = $('#books-table tbody');
  const rows = $$('tr', tbody);
  const cards = $$('.card[data-category]');

  // Qidiruvda ranglab ko'rsatish uchun asl matnni eslab qolamiz
  const textCells = rows.flatMap(row => [row.cells[1], row.cells[2]]);
  textCells.forEach(cell => { cell.dataset.original = cell.textContent; });

  // Hech narsa topilmaganda ko'rsatiladigan qator (yangi element)
  const emptyRow = document.createElement('tr');
  emptyRow.className = 'empty-row';
  emptyRow.hidden = true;
  emptyRow.innerHTML = '<td colspan="5">Hech narsa topilmadi. Qidiruv shartlarini o\'zgartirib ko\'ring.</td>';
  tbody.appendChild(emptyRow);

  // Matn ichidagi qidirilgan so'zni <mark> bilan o'rash (innerHTML ishlatmaymiz — xavfsiz)
  function highlight(cell, query) {
    const text = cell.dataset.original;
    cell.textContent = '';
    const index = query ? text.toLowerCase().indexOf(query) : -1;
    if (index === -1) { cell.textContent = text; return; }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + query.length);
    cell.append(text.slice(0, index), mark, text.slice(index + query.length));
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const category = catSelect.value;
    const status = statusSelect.value;
    let visible = 0;

    rows.forEach(row => {
      const [, nameCell, authorCell, catCell, statusCell] = row.cells;
      const matchesText = !query ||
        nameCell.dataset.original.toLowerCase().includes(query) ||
        authorCell.dataset.original.toLowerCase().includes(query);
      const matchesCat = !category || catCell.textContent.trim() === category;
      const matchesStatus = !status || statusCell.textContent.trim() === status;
      const show = matchesText && matchesCat && matchesStatus;

      row.hidden = !show;
      if (show) {
        visible++;
        highlight(nameCell, query);
        highlight(authorCell, query);
      }
    });

    emptyRow.hidden = visible !== 0;
    info.textContent = `Ko'rsatilmoqda: ${visible} ta kitob (jami ${rows.length} tadan)`;

    // Tanlangan yo'nalishdagi kartani belgilab qo'yamiz
    cards.forEach(card => card.classList.toggle('selected', card.dataset.category === category));
  }

  searchInput.addEventListener('input', applyFilters);
  catSelect.addEventListener('change', applyFilters);
  statusSelect.addEventListener('change', applyFilters);
  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    catSelect.value = '';
    statusSelect.value = '';
    applyFilters();
    searchInput.focus();
  });

  // Kartani bosish → jadvalni shu yo'nalish bo'yicha filtrlash
  cards.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${card.querySelector('h3').textContent}: jadvalda ko'rsatish`);

    const choose = () => {
      const same = catSelect.value === card.dataset.category;
      catSelect.value = same ? '' : card.dataset.category;
      applyFilters();
      if (!same) {
        $('#jadval').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        showToast(`«${card.dataset.category}» yo'nalishi bo'yicha filtrlandi`);
      }
    };
    card.addEventListener('click', choose);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
    });
  });

  applyFilters();
}

/* =========================================================
   5. FORMA: TEKSHIRUV VA YANGI ELEMENT QO'SHISH
   ========================================================= */
const validators = {
  fio(value) {
    if (!value.trim()) return 'F.I.SH. ni kiriting';
    if (value.trim().length < 5) return 'Kamida 5 ta belgi kiriting';
    return '';
  },
  email(value) {
    if (!value.trim()) return 'Elektron pochtani kiriting';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return "Pochta manzili noto'g'ri (masalan: name@mail.com)";
    return '';
  },
  tel(value) {
    // Telefon majburiy emas, lekin kiritilsa to'liq bo'lishi kerak
    if (value && value.replace(/\D/g, '').length !== 12) return "Raqam to'liq emas: +998 XX XXX XX XX";
    return '';
  }
};

/* "+998 90 123 45 67" ko'rinishiga keltirish */
function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (!digits.startsWith('998')) digits = '998' + digits;
  digits = digits.slice(0, 12);
  const p = [digits.slice(0, 3), digits.slice(3, 5), digits.slice(5, 8), digits.slice(8, 10), digits.slice(10, 12)];
  return '+' + p.filter(Boolean).join(' ');
}

function initMemberForm() {
  const form = $('#member-form');
  const fields = ['fio', 'email', 'tel'].map(name => form.elements[name]);
  let membersList = null;   // birinchi a'zo qo'shilganda yaratiladi

  function validateField(input) {
    const message = validators[input.name](input.value);
    const errorEl = $(`.error[data-for="${input.name}"]`, form);
    errorEl.textContent = message;
    input.classList.toggle('invalid', Boolean(message));
    input.classList.toggle('valid', !message && input.value.trim() !== '');
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  fields.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(input);   // xato tuzalganda darrov yo'qoladi
    });
  });

  // Telefon: yozish vaqtida avtomatik formatlash
  const tel = form.elements.tel;
  tel.addEventListener('input', (e) => {
    const deleting = e.inputType && e.inputType.startsWith('delete');
    tel.value = (deleting && tel.value.replace(/\D/g, '').length <= 3) ? '' : formatPhone(tel.value);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = fields.map(validateField);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();        // birinchi xatoli maydonga o'tamiz
      showToast("Iltimos, xatolarni tuzating");
      return;
    }

    addMember({
      name: form.elements.fio.value.trim(),
      interest: form.elements.yonalish.value
    });
    showToast(`Xush kelibsiz, ${form.elements.fio.value.trim()}! Siz muvaffaqiyatli ro'yxatdan o'tdingiz.`);
    form.reset();
    fields.forEach(f => { f.classList.remove('valid', 'invalid'); f.removeAttribute('aria-invalid'); });
  });

  // Sahifaga yangi element qo'shish: ro'yxatdan o'tgan a'zolar
  function addMember({ name, interest }) {
    if (!membersList) {
      const box = document.createElement('div');
      box.className = 'members';
      const title = document.createElement('h3');
      title.textContent = "Yangi a'zolar";
      membersList = document.createElement('ul');
      membersList.setAttribute('aria-live', 'polite');
      box.append(title, membersList);
      form.after(box);
    }
    const item = document.createElement('li');
    const nameEl = document.createElement('span');
    nameEl.textContent = name;
    const interestEl = document.createElement('small');
    interestEl.textContent = interest;
    item.append(nameEl, interestEl);
    membersList.prepend(item);
  }
}

/* =========================================================
   Xabar (toast) — bitta element qayta-qayta ishlatiladi
   ========================================================= */
let toastEl = null;
let toastTimer = null;

function showToast(message) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  // reflow: ketma-ket chaqirilganda animatsiya qayta ishlashi uchun
  toastEl.classList.remove('show');
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

/* =========================================================
   6. EKRANGA KIRGANDA PAYDO BO'LISH
   Class'ni JS qo'shadi — JS ishlamasa kontent baribir ko'rinadi.
   ========================================================= */
function initRevealAnimation() {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

  const targets = $$('.card, .about > *, .table-wrap, .toolbar, .form');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add('visible');
        obs.unobserve(el);
        // Animatsiya tugagach, hover effektlariga xalaqit bermasligi uchun tozalaymiz
        setTimeout(() => {
          el.classList.remove('reveal', 'visible');
          el.style.transitionDelay = '';
        }, 1000);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 3) * 80}ms`;   // kartalar ketma-ket chiqadi
    observer.observe(el);
  });
}
