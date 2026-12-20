document.addEventListener('DOMContentLoaded', () => {
  // 0. Graceful fallback if external image host is offline/blocked in restricted webviews
  const createFallbackSvg = (label, c1 = '#003049', c2 = '#669bbc') => {
    const safeLabel = (label || 'BEYOND LONDON FAMILY CAMP').replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="60%" stop-color="#1d3557"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <circle cx="980" cy="180" r="110" fill="rgba(243,236,216,0.16)"/>
      <path d="M0 620 Q 300 490 620 590 T 1200 540 L 1200 800 L 0 800 Z" fill="rgba(0,48,73,0.45)"/>
      <path d="M0 680 Q 420 570 820 660 T 1200 630 L 1200 800 L 0 800 Z" fill="rgba(0,48,73,0.75)"/>
      <text x="60" y="110" fill="rgba(255,255,255,0.45)" font-family="sans-serif" font-weight="700" font-size="26" letter-spacing="4">BEYOND LONDON FAMILY CAMP</text>
      <text x="60" y="160" fill="rgba(255,255,255,0.85)" font-family="sans-serif" font-weight="700" font-size="34">${safeLabel}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  };

  document.querySelectorAll('img').forEach((img, idx) => {
    if (!img.getAttribute('src')) return;
    const palettes = [
      ['#003049', '#669bbc'],
      ['#003049', '#780000'],
      ['#1d3557', '#669bbc'],
    ];
    const [c1, c2] = palettes[idx % palettes.length];
    const applyFallback = () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      img.src = createFallbackSvg(img.alt.split('—')[0], c1, c2);
    };
    img.addEventListener('error', applyFallback);
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  });

  // 0b. Mobile Navigation Menu Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 0c. Hide sticky booking bar on Hero (first screen), show after scrolling past it
  const heroSection = document.getElementById('hero');
  const stickyBook = document.getElementById('stickyBook');

  if (heroSection && stickyBook) {
    const toggleStickyBar = (show) => {
      stickyBook.classList.toggle('is-visible', show);
      stickyBook.setAttribute('aria-hidden', String(!show));
    };

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            toggleStickyBar(!entry.isIntersecting);
          });
        },
        { threshold: 0.12 }
      );
      heroObserver.observe(heroSection);
    } else {
      const onScroll = () => {
        const heroBottom = heroSection.getBoundingClientRect().bottom;
        toggleStickyBar(heroBottom <= 80);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  // 1. "A FIRST LOOK AT THE PROGRAMME" Slider Mechanics (myrecreate.com style)
  const daysSlider = document.getElementById('daysSlider');
  const prevBtn = document.getElementById('day-prev');
  const nextBtn = document.getElementById('day-next');

  if (daysSlider && prevBtn && nextBtn) {
    const getStepWidth = () => {
      const firstCard = daysSlider.querySelector('.day');
      if (!firstCard) return 380;
      const style = window.getComputedStyle(daysSlider);
      const gap = parseFloat(style.columnGap || style.gap || '28') || 28;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const updateButtons = () => {
      const maxScroll = daysSlider.scrollWidth - daysSlider.clientWidth;
      prevBtn.disabled = daysSlider.scrollLeft <= 4;
      nextBtn.disabled = daysSlider.scrollLeft >= maxScroll - 4;
    };

    prevBtn.addEventListener('click', () => {
      daysSlider.scrollBy({ left: -getStepWidth(), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      daysSlider.scrollBy({ left: getStepWidth(), behavior: 'smooth' });
    });

    daysSlider.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    updateButtons();
  }

  // 2. Booking Modal (<dialog>) with FormSubmit email delivery to contact@olgamanmar.com
  const bookingDialog = document.getElementById('bookingDialog');
  const openBookingButtons = document.querySelectorAll('[data-open-booking]');
  const closeDialogBtn = document.getElementById('closeDialogBtn');
  const doneDialogBtn = document.getElementById('doneDialogBtn');
  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingError = document.getElementById('bookingError');
  const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');
  const formSubject = document.getElementById('formSubject');
  const dialogTitle = document.getElementById('dialogTitle');

  openBookingButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!bookingDialog) return;

      bookingForm.hidden = false;
      bookingSuccess.hidden = true;
      if (bookingError) bookingError.hidden = true;

      if (btn.dataset.bookingMode === 'question') {
        dialogTitle.textContent = 'Написати нам або поставити запитання';
        if (formSubject) {
          formSubject.value = 'Запитання — BEYOND LONDON FAMILY CAMP';
        }
      } else {
        dialogTitle.textContent = 'Забронювати участь у BEYOND LONDON FAMILY CAMP';
        if (formSubject) {
          formSubject.value = 'Нова заявка на бронювання — BEYOND LONDON FAMILY CAMP';
        }
      }

      bookingDialog.showModal();
    });
  });

  if (closeDialogBtn) {
    closeDialogBtn.addEventListener('click', () => bookingDialog.close());
  }
  if (doneDialogBtn) {
    doneDialogBtn.addEventListener('click', () => bookingDialog.close());
  }

  if (bookingDialog) {
    bookingDialog.addEventListener('click', (e) => {
      const rect = bookingDialog.getBoundingClientRect();
      const clickedOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (clickedOutside) bookingDialog.close();
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (bookingError) bookingError.hidden = true;

      const originalBtnText = bookingSubmitBtn ? bookingSubmitBtn.textContent : 'Надіслати заявку';
      if (bookingSubmitBtn) {
        bookingSubmitBtn.disabled = true;
        bookingSubmitBtn.textContent = 'Надсилаємо...';
      }

      // Use URLSearchParams (simple CORS request — avoids slow OPTIONS preflight)
      const params = new URLSearchParams(new FormData(bookingForm));

      const requestPromise = fetch('https://formsubmit.co/ajax/contact@olgamanmar.com', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: params,
        keepalive: true,
      }).then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return 'sent';
      });

      // Don't block the user for 10+ seconds while FormSubmit processes SMTP;
      // keepalive: true finishes delivery in the background even if the modal closes.
      const fastTrackPromise = new Promise((resolve) => {
        setTimeout(() => resolve('background'), 1200);
      });

      try {
        await Promise.race([requestPromise, fastTrackPromise]);
        bookingForm.hidden = true;
        bookingSuccess.hidden = false;
        bookingForm.reset();
        // Prevent unhandled rejection if background request errors later
        requestPromise.catch(() => {});
      } catch (err) {
        if (bookingError) {
          bookingError.hidden = false;
        }
      } finally {
        if (bookingSubmitBtn) {
          bookingSubmitBtn.disabled = false;
          bookingSubmitBtn.textContent = originalBtnText;
        }
      }
    });
  }
});
