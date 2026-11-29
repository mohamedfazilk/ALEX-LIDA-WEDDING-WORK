// ==========================================================================
// Alex & Lida Wedding Celebration - Interactive JavaScript Engine
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initCountdown();
  initAudioPlayer();
  initCalendarGenerator();
  initCopyInvitation();
  initRSVPModal();
  initGalleryLightbox();
  loadSavedWishes();
});

// --------------------------------------------------------------------------
// 1. LIVE COUNTDOWN TIMER (Target: December 16, 2026 at 11:00 AM)
// --------------------------------------------------------------------------
function initCountdown() {
  const targetDate = new Date('December 16, 2026 11:00:00').getTime();

  const daysEl = document.getElementById('count-days');
  const hoursEl = document.getElementById('count-hours');
  const minsEl = document.getElementById('count-minutes');
  const secsEl = document.getElementById('count-seconds');

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minsEl) minsEl.textContent = '00';
      if (secsEl) secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

// --------------------------------------------------------------------------
// 2. AUDIO PLAYER WITH SOFT INSTRUMENTAL LOOP
// --------------------------------------------------------------------------
function initAudioPlayer() {
  const audioBtn = document.getElementById('audio-toggle-btn');
  const playingIcon = document.getElementById('audio-icon-playing');
  const mutedIcon = document.getElementById('audio-icon-muted');

  const bgAudio = new Audio('/audio/Two Hearts, One Promise  Christian Wedding Song.mp3');
  bgAudio.loop = true;
  bgAudio.volume = 0.65;
  const START_TIME = 15; // Soft chorus loop
  const END_TIME = 90;

  let isPlaying = false;

  bgAudio.addEventListener('timeupdate', () => {
    if (isPlaying && (bgAudio.currentTime >= END_TIME || bgAudio.currentTime < START_TIME)) {
      bgAudio.currentTime = START_TIME;
    }
  });

  function playAudio() {
    if (bgAudio.currentTime < START_TIME || bgAudio.currentTime >= END_TIME) {
      bgAudio.currentTime = START_TIME;
    }

    bgAudio.play().then(() => {
      isPlaying = true;
      updateUI(true);
    }).catch(err => {
      console.log('Autoplay waiting for user interaction:', err);
    });
  }

  function pauseAudio() {
    bgAudio.pause();
    isPlaying = false;
    updateUI(false);
  }

  function updateUI(playing) {
    if (!audioBtn) return;
    if (playing) {
      audioBtn.classList.remove('muted');
      if (playingIcon) {
        playingIcon.classList.remove('hidden-svg');
        playingIcon.classList.add('active-svg');
      }
      if (mutedIcon) {
        mutedIcon.classList.add('hidden-svg');
        mutedIcon.classList.remove('active-svg');
      }
    } else {
      audioBtn.classList.add('muted');
      if (playingIcon) {
        playingIcon.classList.add('hidden-svg');
        playingIcon.classList.remove('active-svg');
      }
      if (mutedIcon) {
        mutedIcon.classList.remove('hidden-svg');
        mutedIcon.classList.add('active-svg');
      }
    }
  }

  // Initial UI state
  updateUI(false);

  // Attempt autoplay immediately on page load
  playAudio();

  // If blocked by browser autoplay policy, trigger immediately on first user micro-interaction
  const unlockEvents = ['click', 'touchstart', 'touchend', 'scroll', 'wheel', 'pointerdown', 'keydown'];
  const unlockAudio = () => {
    if (!isPlaying) {
      playAudio();
    }
    unlockEvents.forEach(evt => window.removeEventListener(evt, unlockAudio, { passive: true }));
  };
  unlockEvents.forEach(evt => window.addEventListener(evt, unlockAudio, { passive: true, once: true }));

  if (audioBtn) {
    audioBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isPlaying) {
        pauseAudio();
        showToast('🔇 Audio muted');
      } else {
        playAudio();
        showToast('🎵 Playing wedding music');
      }
    });
  }

  // Open Invitation Welcome Overlay Handler
  const welcomeOverlay = document.getElementById('welcome-overlay');
  const openInvitationBtn = document.getElementById('open-invitation-btn');

  function openInvitation() {
    playAudio();
    if (welcomeOverlay) {
      welcomeOverlay.classList.add('opened');
    }
    if (weddingVideo) {
      weddingVideo.play().catch(() => {});
    }
  }

  if (openInvitationBtn) {
    openInvitationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openInvitation();
    });
  }

  // Ensure wedding video is permanently muted so it never plays sound
  const weddingVideo = document.getElementById('wedding-video');
  if (weddingVideo) {
    weddingVideo.muted = true;
    weddingVideo.defaultMuted = true;
    weddingVideo.volume = 0;
    weddingVideo.play().catch(() => {});
  }
}

// --------------------------------------------------------------------------
// 3. GOOGLE CALENDAR LINK GENERATOR
// --------------------------------------------------------------------------
function initCalendarGenerator() {
  const calBtn = document.getElementById('add-calendar-btn');
  if (!calBtn) return;

  calBtn.addEventListener('click', () => {
    const title = encodeURIComponent('Alex & Lida - Wedding Celebration');
    const details = encodeURIComponent('Two shall become one, and what God has joined together, let no one separate (Matthew 19:6).\n\nTogether with their families, Alex & Lida request the honour of your presence at their wedding.');
    const location = encodeURIComponent('Trini Convention Centre, Adoor');
    // Wednesday 16 Dec 2026 11:00 AM IST (05:30 UTC) to 3:00 PM IST (09:30 UTC)
    const dates = '20261216T053000Z/20261216T093000Z';

    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
    window.open(googleCalUrl, '_blank');
    showToast('📅 Opening Google Calendar...');
  });
}

// --------------------------------------------------------------------------
// 4. COPY INVITATION TO CLIPBOARD
// --------------------------------------------------------------------------
function initCopyInvitation() {
  const copyBtn = document.getElementById('copy-invite-btn');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    const inviteText = `✨ Wedding Invitation: Alex & Lida ✨\n\n"Two shall become one, and what God has joined together, let no one separate." — Matthew 19:6\n\nTogether with their families, Alex & Lida request the honour of your presence at their wedding.\n\n📅 Date: Wednesday, 16 December 2026\n⏰ Time: At 11.00 AM\n📍 Venue: TRINI CONVENTION CENTRE, ADOOR\n\nJoin us in prayer & celebration on our special day!\n\nMap Link: https://www.google.com/maps/search/?api=1&query=Trini+Convention+Centre+Adoor`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteText).then(() => {
        showToast('📋 Wedding Invitation copied to clipboard!');
      }).catch(() => {
        fallbackCopyText(inviteText);
      });
    } else {
      fallbackCopyText(inviteText);
    }
  });

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('📋 Wedding Invitation copied to clipboard!');
  }
}

// --------------------------------------------------------------------------
// 5. RSVP & WISH MODAL HANDLER
// --------------------------------------------------------------------------
function initRSVPModal() {
  const modal = document.getElementById('rsvp-modal');
  const openBtn = document.getElementById('open-rsvp-btn');
  const openWallBtn = document.getElementById('open-rsvp-wall-btn');
  const closeBtn = document.getElementById('close-modal-btn');
  const rsvpForm = document.getElementById('rsvp-form');

  function openModal() {
    if (modal) {
      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeModal() {
    if (modal) {
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (openWallBtn) openWallBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('guest-name').value.trim();
      const status = document.getElementById('attendance-status').value;
      const message = document.getElementById('guest-message').value.trim();

      if (!name || !message) return;

      const wishObj = {
        name,
        status,
        message,
        timestamp: new Date().toLocaleDateString()
      };

      appendWishCard(wishObj, true);
      saveWishToLocalStorage(wishObj);

      rsvpForm.reset();
      closeModal();
      showToast('💖 Thank you! Your wishes have been received.');
    });
  }
}

function appendWishCard(wish, animate = false) {
  const grid = document.getElementById('wishes-grid');
  if (!grid) return;

  const card = document.createElement('div');
  card.className = 'wish-card glass-card' + (animate ? ' fade-in-up' : '');
  card.innerHTML = `
    <p class="wish-message">“${escapeHTML(wish.message)}”</p>
    <div class="wish-author">
      <span class="author-name">${escapeHTML(wish.name)}</span>
      <span class="wish-badge">${escapeHTML(wish.status)}</span>
    </div>
  `;

  grid.prepend(card);
}

function saveWishToLocalStorage(wish) {
  let wishes = JSON.parse(localStorage.getItem('alex_lida_wishes') || '[]');
  wishes.unshift(wish);
  localStorage.setItem('alex_lida_wishes', JSON.stringify(wishes));
}

function loadSavedWishes() {
  const defaultWishes = [
    {
      name: "Uncle George & Family",
      status: "Joyfully Attending",
      message: "May God abundantly bless your sacred union with enduring love and peace. Looking forward to celebrating with Alex & Lida!"
    },
    {
      name: "Hannah & Robin",
      status: "Joyfully Attending",
      message: "Hearty congratulations Alex & Lida! What God has joined together, let no one separate. Wishing you both a lifetime of happiness!"
    },
    {
      name: "Thomas & Susan",
      status: "Sending Prayers",
      message: "Wishing dearest Alex & Lida grace and joy on your wedding day and throughout your beautiful journey together."
    }
  ];

  let stored = localStorage.getItem('alex_lida_wishes');
  let wishes = stored ? JSON.parse(stored) : defaultWishes;
  wishes.forEach(wish => appendWishCard(wish, false));
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g,
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// --------------------------------------------------------------------------
// 6. GALLERY LIGHTBOX VIEWER
// --------------------------------------------------------------------------
function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('close-lightbox-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');

  galleryCards.forEach(card => {
    card.addEventListener('click', () => {
      const src = card.getAttribute('data-src');
      const caption = card.getAttribute('data-caption');

      if (lightbox && lightboxImg) {
        lightboxImg.src = src;
        if (lightboxCaption) lightboxCaption.textContent = caption || '';
        lightbox.classList.remove('hidden');
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (lightbox) lightbox.classList.add('hidden');
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.add('hidden');
    });
  }
}

// --------------------------------------------------------------------------
// 7. TOAST NOTIFICATION UTILITY
// --------------------------------------------------------------------------
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}
