(function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  } else if (prefersDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();

const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';

  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  if (window.scrollY > 50) {
    navbar.classList.add('navbar--scrolled');
  } else {
    navbar.classList.remove('navbar--scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }
);

revealElements.forEach((el) => revealObserver.observe(el));

const navLinks = document.querySelectorAll('.navbar__link, .navbar__logo');

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;

    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth' });
    closeMobileMenu();
  });
});

const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

menuToggle.addEventListener('click', () => {
  menuToggle.classList.toggle('active');
  navMenu.classList.toggle('open');
});

function closeMobileMenu() {
  menuToggle.classList.remove('active');
  navMenu.classList.remove('open');
}

document.addEventListener('click', (e) => {
  if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
    closeMobileMenu();
  }
});

/* =============================================
   모달 공통 로직
   ============================================= */
let activeModal = null;
let lastFocusedElement = null;

function openModal(modal) {
  lastFocusedElement = document.activeElement;
  activeModal = modal;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  const closeBtn = modal.querySelector('.modal__close');
  if (closeBtn) closeBtn.focus();
}

function closeModal(modal) {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  activeModal = null;

  if (lastFocusedElement) {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function closeAllModals() {
  document.querySelectorAll('.modal.is-open').forEach((modal) => closeModal(modal));
}

document.querySelectorAll('[data-close-modal]').forEach((el) => {
  el.addEventListener('click', () => {
    const modal = el.closest('.modal');
    if (modal) closeModal(modal);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) {
    closeModal(activeModal);
  }
});

/* =============================================
   Experience 카드 → 상세 모달
   ============================================= */
const experienceModal = document.getElementById('experienceModal');
const experienceModalContent = document.getElementById('experienceModalContent');

function openExperienceModal(templateId) {
  const template = document.getElementById(templateId);
  if (!template) return;

  experienceModalContent.innerHTML = '';
  experienceModalContent.appendChild(template.content.cloneNode(true));
  openModal(experienceModal);
}

document.querySelectorAll('.experience-card').forEach((card) => {
  const templateId = card.dataset.modal;

  card.addEventListener('click', () => openExperienceModal(templateId));

  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openExperienceModal(templateId);
    }
  });
});

/* =============================================
   Subscribe 뉴스레터 모달
   ============================================= */
const subscribeModal = document.getElementById('subscribeModal');
const subscribeBtn = document.getElementById('subscribeBtn');
const subscribeForm = document.getElementById('subscribeForm');
const subscribeMessage = document.getElementById('subscribeMessage');

subscribeBtn.addEventListener('click', () => {
  subscribeMessage.hidden = true;
  subscribeForm.reset();
  openModal(subscribeModal);
});

subscribeForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const email = document.getElementById('subscribeEmail').value.trim();
  if (!email) return;

  subscribeMessage.hidden = false;
  subscribeMessage.classList.remove('is-error');
  subscribeMessage.textContent = '구독 신청이 접수되었습니다. 감사합니다!';

  subscribeForm.reset();

  setTimeout(() => {
    closeModal(subscribeModal);
    subscribeMessage.hidden = true;
  }, 2000);
});
