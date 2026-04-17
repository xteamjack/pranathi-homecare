/* ============================================================
   Pranathi Home Care Services — Main JS
   ============================================================

   GOOGLE SHEETS SETUP (one-time):
   1. Create a Google Sheet for enquiries.
   2. Open Extensions → Apps Script, paste this doPost function:

   function doPost(e) {
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       var data  = JSON.parse(e.postData.contents);
       sheet.appendRow([
         new Date(), data.name, data.email, data.phone,
         data.city, data.country, data.service, data.message
       ]);
       return ContentService
         .createTextOutput(JSON.stringify({result:'success'}))
         .setMimeType(ContentService.MimeType.JSON);
     } catch(err) {
       return ContentService
         .createTextOutput(JSON.stringify({result:'error', error: err.toString()}))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }

   3. Deploy → New Deployment → Web App.
      Execute as: Me   |   Access: Anyone
   4. Copy the Web App URL below.
   ============================================================ */

const SHEETS_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

/* ---- Nav scroll behaviour ---- */
const nav = document.querySelector('.nav');

function onScroll() {
  nav.classList.toggle('scrolled', window.scrollY > 60);
  document.querySelector('.back-to-top').classList.toggle('show', window.scrollY > 400);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---- Hamburger ---- */
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const isOpen = navLinks.classList.contains('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  hamburger.querySelectorAll('span')[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
  hamburger.querySelectorAll('span')[1].style.opacity  = isOpen ? '0' : '1';
  hamburger.querySelectorAll('span')[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
});

navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ---- Testimonial carousel ---- */
const track  = document.querySelector('.testimonials-track');
const cards  = track ? Array.from(track.querySelectorAll('.testimonial-card')) : [];
const dots   = document.querySelectorAll('.carousel-dots .dot');
let current  = 0;
let autoPlay;

function getVisible() {
  return window.innerWidth <= 768 ? 1 : 3;
}

function maxIndex() {
  return Math.max(0, cards.length - getVisible());
}

function goTo(idx) {
  current = Math.max(0, Math.min(idx, maxIndex()));
  const cardW  = cards[0] ? cards[0].offsetWidth + 24 : 0;
  track.style.transform = `translateX(-${current * cardW}px)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}

document.querySelector('.carousel-prev')?.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
document.querySelector('.carousel-next')?.addEventListener('click', () => { goTo(current + 1); resetAuto(); });
dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); resetAuto(); }));

function startAuto() {
  autoPlay = setInterval(() => goTo(current + 1 > maxIndex() ? 0 : current + 1), 5000);
}
function resetAuto() { clearInterval(autoPlay); startAuto(); }

if (cards.length) { goTo(0); startAuto(); }
window.addEventListener('resize', () => goTo(current));

/* ---- Back to top ---- */
document.querySelector('.back-to-top')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---- Counter animation ---- */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  let count = 0;
  const step = Math.ceil(target / 60);
  const timer = setInterval(() => {
    count = Math.min(count + step, target);
    el.textContent = count.toLocaleString('en-IN') + suffix;
    if (count >= target) clearInterval(timer);
  }, 25);
}

const counters = document.querySelectorAll('[data-target]');
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { animateCounter(e.target); counterObs.unobserve(e.target); }
  });
}, { threshold: .5 });
counters.forEach(c => counterObs.observe(c));

/* ---- Fade-in on scroll ---- */
const fadeEls = document.querySelectorAll('.service-card, .step, .eco-card, .plan-card, .team-card, .testimonial-card');
const fadeObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = e.target.style.transform.replace('translateY(20px)', '') || '';
      fadeObs.unobserve(e.target);
    }
  });
}, { threshold: .12 });

fadeEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  el.style.transform = (el.style.transform || '') + ' translateY(20px)';
  fadeObs.observe(el);
});

/* ---- Enquiry Form ---- */
const form        = document.getElementById('enquiryForm');
const formFields  = document.querySelector('.form-fields');
const formSuccess = document.querySelector('.form-success');
const submitBtn   = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name:    form.name.value.trim(),
      email:   form.email.value.trim(),
      phone:   form.phone.value.trim(),
      city:    form.city.value.trim(),
      country: form.country.value.trim(),
      service: form.service.value,
      message: form.message.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending…';

    if (SHEETS_URL === 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
      /* Dev mode: just show success */
      setTimeout(() => showSuccess(), 1000);
      return;
    }

    try {
      await fetch(SHEETS_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      showSuccess();
    } catch {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa fa-paper-plane"></i> Send Enquiry';
      alert('Something went wrong. Please try again or contact us directly.');
    }
  });
}

function showSuccess() {
  formFields.classList.add('hide');
  formSuccess.classList.add('show');
}
