/* ============================================================
   CHUPE BARBER — main.js
   Vanilla JS. No frameworks. No build step.
   ============================================================ */

(function () {
  'use strict';

  /* ── NAV scroll ── */
  const nav = document.getElementById('nav');
  function handleNavScroll() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ── Mobile burger ── */
  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');

  burger.addEventListener('click', function () {
    burger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  document.querySelectorAll('.mobile-link').forEach(function (link) {
    link.addEventListener('click', function () {
      burger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ── Scroll reveal ── */
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal-up').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ── Counter animation ── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(ease * target).toLocaleString('es-AR');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-count]').forEach(function (el) {
    counterObserver.observe(el);
  });

  /* ── Booking flow ── */
  const state = {
    step: 1,
    service: null,
    barber: null,
    date: null,
    time: null,
  };

  const totalSteps = 5;

  function updateProgress() {
    const bar = document.getElementById('progressBar');
    if (bar) {
      bar.style.width = (state.step / totalSteps * 100) + '%';
    }
  }

  function goToStep(n) {
    document.querySelectorAll('.turno-step').forEach(function (step, i) {
      const idx = i + 1;
      step.classList.remove('active', 'completed');
      if (idx === n) step.classList.add('active');
      if (idx < n) step.classList.add('completed');
    });
    state.step = n;
    updateProgress();
  }

  // Service selection
  document.querySelectorAll('.service-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.service-btn').forEach(function (b) {
        b.classList.remove('selected');
      });
      btn.classList.add('selected');
      state.service = btn.dataset.val;
      setTimeout(function () { goToStep(2); }, 300);
    });
  });

  // Barber selection
  document.querySelectorAll('.barber-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.barber-btn').forEach(function (b) {
        b.classList.remove('selected');
      });
      btn.classList.add('selected');
      state.barber = btn.dataset.val;
      setTimeout(function () {
        buildCalendar();
        goToStep(3);
      }, 300);
    });
  });

  /* ── Calendar ── */
  let calYear, calMonth;

  function buildCalendar() {
    const cal = document.getElementById('calendar');
    if (!cal) return;

    const now = new Date();
    if (!calYear) calYear = now.getFullYear();
    if (calMonth === undefined || calMonth === null) calMonth = now.getMonth();

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const dayNames = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    let html = '<div class="calendar__header">';
    html += '<div class="calendar__month">' + monthNames[calMonth] + ' ' + calYear + '</div>';
    html += '<div class="calendar__nav">';
    html += '<button id="calPrev">‹</button>';
    html += '<button id="calNext">›</button>';
    html += '</div></div>';

    html += '<div class="calendar__weekdays">';
    dayNames.forEach(function (d) { html += '<span>' + d + '</span>'; });
    html += '</div>';

    html += '<div class="calendar__days">';
    for (let i = 0; i < firstDay; i++) {
      html += '<div class="calendar__day empty"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(calYear, calMonth, d);
      const dayOfWeek = date.getDay();
      const isToday = d === now.getDate() && calMonth === now.getMonth() && calYear === now.getFullYear();
      const isPast = date < new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const isSunday = dayOfWeek === 0;
      const classes = ['calendar__day'];
      if (isPast || isSunday) classes.push('disabled');
      if (isToday) classes.push('today');
      const dateStr = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      if (state.date === dateStr) classes.push('selected');
      html += '<div class="' + classes.join(' ') + '" data-date="' + dateStr + '">' + d + '</div>';
    }
    html += '</div>';

    cal.innerHTML = html;

    // Nav buttons
    document.getElementById('calPrev').addEventListener('click', function () {
      calMonth--;
      if (calMonth < 0) { calMonth = 11; calYear--; }
      buildCalendar();
    });
    document.getElementById('calNext').addEventListener('click', function () {
      calMonth++;
      if (calMonth > 11) { calMonth = 0; calYear++; }
      buildCalendar();
    });

    // Day clicks
    cal.querySelectorAll('.calendar__day:not(.disabled):not(.empty)').forEach(function (day) {
      day.addEventListener('click', function () {
        state.date = day.dataset.date;
        buildCalendar();
        setTimeout(function () {
          buildTimeSlots();
          goToStep(4);
        }, 200);
      });
    });
  }

  /* ── Time slots ── */
  function buildTimeSlots() {
    const container = document.getElementById('timeSelector');
    if (!container) return;

    const slots = [
      '09:00', '09:30', '10:00', '10:30',
      '11:00', '11:30', '12:00', '12:30',
      '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30', '17:00', '17:30',
      '18:00', '18:30', '19:00', '19:30'
    ];

    // Randomly mark some as unavailable for demo
    const unavailable = [1, 4, 7, 11, 15, 18];

    let html = '';
    slots.forEach(function (slot, idx) {
      const isUnavailable = unavailable.includes(idx);
      const isSelected = state.time === slot;
      const classes = ['time-btn'];
      if (isUnavailable) classes.push('unavailable');
      if (isSelected) classes.push('selected');
      html += '<button class="' + classes.join(' ') + '" data-time="' + slot + '"';
      if (isUnavailable) html += ' disabled';
      html += '>' + slot + '</button>';
    });

    container.innerHTML = html;

    container.querySelectorAll('.time-btn:not(.unavailable)').forEach(function (btn) {
      btn.addEventListener('click', function () {
        container.querySelectorAll('.time-btn').forEach(function (b) {
          b.classList.remove('selected');
        });
        btn.classList.add('selected');
        state.time = btn.dataset.time;
        setTimeout(function () {
          buildConfirmation();
          goToStep(5);
        }, 300);
      });
    });
  }

  /* ── Confirmation ── */
  function buildConfirmation() {
    const summary = document.getElementById('confirmSummary');
    if (!summary) return;

    const dateObj = state.date ? new Date(state.date + 'T12:00:00') : null;
    const dateStr = dateObj ? dateObj.toLocaleDateString('es-AR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }) : '—';

    const rows = [
      { label: 'Servicio', value: state.service || '—' },
      { label: 'Barbero', value: state.barber || '—' },
      { label: 'Fecha', value: dateStr },
      { label: 'Horario', value: state.time || '—' },
    ];

    let html = '';
    rows.forEach(function (row) {
      html += '<div class="confirm-row">';
      html += '<span>' + row.label + '</span>';
      html += '<span>' + row.value + '</span>';
      html += '</div>';
    });

    summary.innerHTML = html;

    // Build WhatsApp link
    const waBtn = document.getElementById('whatsappBtn');
    if (waBtn) {
      const msg = encodeURIComponent(
        '¡Hola Chupe Barber! Quiero reservar un turno:\n' +
        '• Servicio: ' + (state.service || '') + '\n' +
        '• Barbero: ' + (state.barber || '') + '\n' +
        '• Fecha: ' + dateStr + '\n' +
        '• Horario: ' + (state.time || '') + '\n' +
        '¿Está disponible? Gracias 🙏'
      );
      waBtn.href = 'https://wa.me/5492914000000?text=' + msg;
    }
  }

  // Allow clicking step headers to go back
  document.querySelectorAll('.turno-step__header').forEach(function (header, i) {
    header.addEventListener('click', function () {
      const stepNum = i + 1;
      if (stepNum < state.step) {
        goToStep(stepNum);
      }
    });
  });

  /* ── Init ── */
  updateProgress();

  /* ── Smooth scroll for all anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ── Galería: cursor shine effect on cards ── */
  document.querySelectorAll('.galeria__placeholder').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.background = card.style.background.replace(/radial-gradient[^,]*/,'') || '';
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });

  /* ── Galeria hover labels ── */
  const labels = ['CUT', 'FADE', 'BEARD', 'SKIN', 'STYLE', 'PLACE'];
  document.querySelectorAll('.galeria__placeholder').forEach(function (el, i) {
    el.dataset.label = labels[i] || '';
  });

})();
