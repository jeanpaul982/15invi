/**
 * INVITACIÓN MIS 15 AÑOS - ANGELY YASURI (LIMA, PERÚ)
 * Animación de Despegue, Carrusel de Recuerdos, Scroll Flight & Efectos Globales
 */

document.addEventListener('DOMContentLoaded', () => {
  initTakeoffAnimation();
  initPetalsEffect();
  initCountdownTimer();
  initBackgroundMusic();
  initPrintButton();
  initShareButton();
  initMemoriesCarousel();
  initScrollAnimations();
  initTicketTilt();
});

/* ==========================================================================
   1. ANIMACIÓN DE DESPEGUE CINEMATOGRÁFICO
   ========================================================================== */
function initTakeoffAnimation() {
  const screen = document.getElementById('takeoffScreen');
  const btnStart = document.getElementById('btnStartFlight');

  if (!btnStart || !screen) return;

  btnStart.addEventListener('click', () => {
    // 1. Iniciar la música inmediatamente dentro del gesto del usuario (compatible con iPhone/Android)
    startBackgroundMusicWithFade();

    // 2. Sonido sutil de cabina "Ding-Dong" y turbinas acelerando
    playTakeoffSound();

    // 3. Activar animación de despegue
    screen.classList.add('flight-takeoff-in-progress');
    btnStart.style.pointerEvents = 'none';

    // 4. Ráfaga de pétalos y destellos dorados
    burstPetals();

    // 5. Desvanecer pantalla tras el despegue
    setTimeout(() => {
      screen.classList.add('screen-hidden');
    }, 2400);
  });
}

/* ==========================================================================
   2. CARRUSEL DE FOTOS DE RECUERDO CON ANIMACIÓN TIPO FUGAZ
   ========================================================================== */
function initMemoriesCarousel() {
  const carousel = document.getElementById('memoriesCarousel');
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dots .dot');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const streak = document.getElementById('carouselStreak');
  const flash = document.getElementById('carouselFlash');
  const planeFlyer = document.getElementById('carouselPlane');
  const counter = document.getElementById('carouselCounter');
  const progressBar = document.getElementById('carouselProgress');

  if (!carousel || slides.length === 0) return;

  let currentIndex = 0;
  let isAnimating = false;
  let autoPlayTimer = null;
  const SLIDE_DURATION = 4200;

  function updateCounter(idx) {
    if (counter) {
      counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
  }

  function triggerFugazEffects(direction = 'next') {
    if (streak) {
      streak.classList.remove('shoot');
      void streak.offsetWidth; // Reiniciar animación CSS
      streak.classList.add('shoot');
    }
    if (flash) {
      flash.classList.remove('flash');
      void flash.offsetWidth;
      flash.classList.add('flash');
    }
    if (planeFlyer) {
      planeFlyer.classList.remove('fly-next', 'fly-prev');
      void planeFlyer.offsetWidth;
      planeFlyer.classList.add(direction === 'next' ? 'fly-next' : 'fly-prev');
    }
  }

  function restartProgressBar() {
    if (!progressBar) return;
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';
    void progressBar.offsetWidth;
    progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
    progressBar.style.width = '100%';
  }

  function showSlide(targetIndex, direction = 'next') {
    const nextIdx = (targetIndex + slides.length) % slides.length;
    if (nextIdx === currentIndex || isAnimating) return;

    isAnimating = true;
    const outgoingSlide = slides[currentIndex];
    const incomingSlide = slides[nextIdx];

    // Limpiar clases previas
    slides.forEach((s) => {
      s.classList.remove('fugaz-enter-next', 'fugaz-exit-next', 'fugaz-enter-prev', 'fugaz-exit-prev');
    });

    // Disparar avión, destello y estela fugaz
    triggerFugazEffects(direction);

    // Aplicar clases de entrada/salida fugaz
    outgoingSlide.classList.remove('active');
    outgoingSlide.classList.add(direction === 'next' ? 'fugaz-exit-next' : 'fugaz-exit-prev');

    incomingSlide.classList.add('active');
    incomingSlide.classList.add(direction === 'next' ? 'fugaz-enter-next' : 'fugaz-enter-prev');

    currentIndex = nextIdx;
    updateCounter(currentIndex);

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });

    setTimeout(() => {
      outgoingSlide.classList.remove('fugaz-exit-next', 'fugaz-exit-prev');
      incomingSlide.classList.remove('fugaz-enter-next', 'fugaz-enter-prev');
      isAnimating = false;
    }, 680);

    restartProgressBar();
  }

  function nextSlide() {
    showSlide(currentIndex + 1, 'next');
  }

  function prevSlide() {
    showSlide(currentIndex - 1, 'prev');
  }

  function resetAutoPlay() {
    if (autoPlayTimer) clearInterval(autoPlayTimer);
    restartProgressBar();
    autoPlayTimer = setInterval(nextSlide, SLIDE_DURATION);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoPlay();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      const dir = idx > currentIndex ? 'next' : 'prev';
      showSlide(idx, dir);
      resetAutoPlay();
    });
  });

  // Soporte táctil (swipe en móvil)
  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 35) {
      if (diff > 0) nextSlide();
      else prevSlide();
      resetAutoPlay();
    }
  }, { passive: true });

  updateCounter(0);
  resetAutoPlay();
}

/* ==========================================================================
   3. ANIMACIONES GLOBALES DE TODA LA PÁGINA (SCROLL REVEAL & RUTA AÉREA)
   ========================================================================== */
function initScrollAnimations() {
  const revealItems = document.querySelectorAll('.reveal-on-scroll');
  const scrollFill = document.getElementById('flightScrollFill');

  // Revelar elementos al entrar en pantalla
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Avance del avión en la barra superior según el scroll
  function updateFlightProgress() {
    if (!scrollFill) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollFill.style.width = `${progress}%`;
  }

  window.addEventListener('scroll', updateFlightProgress, { passive: true });
  updateFlightProgress();
}

/* ==========================================================================
   4. EFECTO TILT 3D EN EL BOARDING PASS
   ========================================================================== */
function initTicketTilt() {
  const card = document.getElementById('boardingTicket');
  if (!card) return;

  card.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 850) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const rotX = -(y / rect.height) * 5;
    const rotY = (x / rect.width) * 5;

    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01, 1.01, 1.01)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  });
}

/* ==========================================================================
   5. EFECTOS DE SONIDO WEB AUDIO API
   ========================================================================== */
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTakeoffSound() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    playTone(ctx, 659.25, now, 0.35, 0.12);
    playTone(ctx, 523.25, now + 0.3, 0.5, 0.15);

    const bufferSize = ctx.sampleRate * 2.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 2.4);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.01, now + 0.3);
    gainNode.gain.linearRampToValueAtTime(0.14, now + 1.2);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 2.7);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noise.start(now + 0.3);
    noise.stop(now + 2.7);
  } catch (err) {
    console.log('Audio error:', err);
  }
}

function playTone(ctx, freq, start, duration, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

/* ==========================================================================
   6. MÚSICA PRINCIPAL DE LA INVITACIÓN (AUDIO MP3)
   ========================================================================== */
let isPlaying = false;
let fadeInterval = null;

function initBackgroundMusic() {
  const musicBtn = document.getElementById('musicBtn');
  const bgMusic = document.getElementById('bgMusic');
  if (!bgMusic) return;

  bgMusic.volume = 0.75;

  // Intentar iniciar si el navegador permite autoplay; si no, arrancará al despegar
  bgMusic.play().then(() => {
    isPlaying = true;
    if (musicBtn) musicBtn.innerHTML = '<span>🎵 Sonando</span>';
  }).catch(() => {
    isPlaying = false;
  });

  if (!musicBtn) return;

  musicBtn.addEventListener('click', () => {
    if (isPlaying && !bgMusic.paused) {
      stopBackgroundMusic();
      musicBtn.innerHTML = '<span>🔇 Música</span>';
    } else {
      startBackgroundMusicWithFade(false);
      musicBtn.innerHTML = '<span>🎵 Sonando</span>';
    }
  });
}

function startBackgroundMusicWithFade(slowFade = true) {
  const bgMusic = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicBtn');
  if (!bgMusic) return;

  if (!bgMusic.paused) {
    isPlaying = true;
    if (musicBtn) musicBtn.innerHTML = '<span>🎵 Sonando</span>';
    return;
  }

  if (fadeInterval) {
    clearInterval(fadeInterval);
    fadeInterval = null;
  }

  bgMusic.volume = slowFade ? 0.12 : 0.75;
  const playPromise = bgMusic.play();

  if (playPromise !== undefined) {
    playPromise.then(() => {
      isPlaying = true;
      if (musicBtn) musicBtn.innerHTML = '<span>🎵 Sonando</span>';

      if (slowFade) {
        let vol = 0.12;
        fadeInterval = setInterval(() => {
          vol = Math.min(0.75, vol + 0.05);
          bgMusic.volume = vol;
          if (vol >= 0.75) {
            clearInterval(fadeInterval);
            fadeInterval = null;
          }
        }, 180);
      }
    }).catch((err) => {
      console.log('Esperando interacción para reproducir audio:', err);
    });
  }
}

function stopBackgroundMusic() {
  const bgMusic = document.getElementById('bgMusic');
  if (fadeInterval) {
    clearInterval(fadeInterval);
    fadeInterval = null;
  }
  if (bgMusic) {
    bgMusic.pause();
  }
  isPlaying = false;
}

/* ==========================================================================
   7. PÉTALOS DE ROSAS FLOTANTES (CANVAS LIGERO)
   ========================================================================== */
let petals = [];

function initPetalsEffect() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const count = window.innerWidth < 768 ? 18 : 30;
  petals = [];
  for (let i = 0; i < count; i++) {
    petals.push(createPetal(canvas.width, canvas.height));
  }

  function createPetal(w, h, top = false) {
    // Paleta inspirada en la rosa vino aterciopelada (base profunda -> borde luminoso)
    const variants = [
      { base: '#33020d', mid: '#6e051f', edge: '#b50e38', rim: 'rgba(240, 100, 138, 0.55)' },
      { base: '#400311', mid: '#800725', edge: '#c41642', rim: 'rgba(248, 120, 155, 0.55)' },
      { base: '#2b010a', mid: '#5c041a', edge: '#9e0b31', rim: 'rgba(225, 85, 122, 0.48)' },
      { base: '#4a0415', mid: '#8b0829', edge: '#d11d49', rim: 'rgba(255, 140, 170, 0.58)' }
    ];
    return {
      x: Math.random() * w,
      y: top ? -32 : Math.random() * h,
      size: Math.random() * 10 + 13,
      shape: Math.floor(Math.random() * 3),
      speedX: Math.random() * 1.1 - 0.55,
      speedY: Math.random() * 0.95 + 0.7,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 1.3,
      flutter: Math.random() * Math.PI * 2,
      flutterSpeed: Math.random() * 0.04 + 0.025,
      variant: variants[Math.floor(Math.random() * variants.length)],
      opacity: Math.random() * 0.3 + 0.62,
      swing: Math.random() * 30 + 25,
      isBurst: false
    };
  }

  function drawRosePetal(p) {
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    // Simulación 3D de balanceo de pétalo real en el aire
    const tiltY = 0.58 + 0.42 * Math.abs(Math.cos(p.flutter));
    ctx.scale(1, tiltY);
    ctx.globalAlpha = p.opacity;

    ctx.beginPath();
    if (p.shape === 0) {
      // Pétalo ancho convexo (borde superior redondeado sin hendidura, base curva angosta)
      ctx.moveTo(s * 0.16, s * 0.56);
      ctx.bezierCurveTo(s * 0.74, s * 0.30, s * 0.92, -s * 0.24, s * 0.56, -s * 0.60);
      ctx.bezierCurveTo(s * 0.24, -s * 0.86, -s * 0.28, -s * 0.84, -s * 0.58, -s * 0.54);
      ctx.bezierCurveTo(-s * 0.88, -s * 0.16, -s * 0.66, s * 0.36, -s * 0.18, s * 0.58);
      ctx.quadraticCurveTo(0, s * 0.66, s * 0.16, s * 0.56);
    } else if (p.shape === 1) {
      // Pétalo curvo asimétrico (visto de tres cuartos, como los pétalos externos de la rosa)
      ctx.moveTo(-s * 0.10, s * 0.64);
      ctx.bezierCurveTo(s * 0.64, s * 0.46, s * 0.94, -s * 0.16, s * 0.42, -s * 0.68);
      ctx.bezierCurveTo(s * 0.04, -s * 0.90, -s * 0.54, -s * 0.64, -s * 0.72, -s * 0.14);
      ctx.bezierCurveTo(-s * 0.78, s * 0.24, -s * 0.42, s * 0.54, -s * 0.10, s * 0.64);
    } else {
      // Pétalo interno estilizado en copa
      ctx.moveTo(0, s * 0.66);
      ctx.bezierCurveTo(s * 0.52, s * 0.40, s * 0.78, -s * 0.18, s * 0.30, -s * 0.74);
      ctx.bezierCurveTo(-s * 0.02, -s * 0.92, -s * 0.44, -s * 0.74, -s * 0.62, -s * 0.24);
      ctx.bezierCurveTo(-s * 0.72, s * 0.18, -s * 0.36, s * 0.50, 0, s * 0.66);
    }
    ctx.closePath();

    // Degradado aterciopelado desde la base oscura hacia el borde vino luminoso
    const grad = ctx.createLinearGradient(0, s * 0.66, 0, -s * 0.86);
    grad.addColorStop(0, p.variant.base);
    grad.addColorStop(0.55, p.variant.mid);
    grad.addColorStop(1, p.variant.edge);
    ctx.fillStyle = grad;
    ctx.fill();

    // Borde enrollado iluminado en la curva superior del pétalo
    ctx.beginPath();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = p.variant.rim;
    if (p.shape === 0) {
      ctx.moveTo(-s * 0.54, -s * 0.50);
      ctx.bezierCurveTo(-s * 0.24, -s * 0.82, s * 0.22, -s * 0.84, s * 0.52, -s * 0.56);
    } else if (p.shape === 1) {
      ctx.moveTo(-s * 0.66, -s * 0.14);
      ctx.bezierCurveTo(-s * 0.50, -s * 0.62, s * 0.04, -s * 0.86, s * 0.38, -s * 0.66);
    } else {
      ctx.moveTo(-s * 0.56, -s * 0.24);
      ctx.bezierCurveTo(-s * 0.40, -s * 0.72, -s * 0.02, -s * 0.88, s * 0.28, -s * 0.70);
    }
    ctx.stroke();

    // Sutiles pliegues de terciopelo hacia la base
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 200, 215, 0.14)';
    ctx.lineWidth = 0.7;
    ctx.moveTo(0, s * 0.54);
    ctx.quadraticCurveTo(s * 0.10, 0, s * 0.04, -s * 0.45);
    ctx.moveTo(0, s * 0.50);
    ctx.quadraticCurveTo(-s * 0.26, s * 0.08, -s * 0.36, -s * 0.30);
    ctx.stroke();

    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.y += p.speedY;
      p.x += Math.sin(p.y / p.swing) * 0.85 + p.speedX;
      p.rotation += p.rotSpeed;
      p.flutter += p.flutterSpeed;

      if (p.y > canvas.height + 28) {
        if (p.isBurst) {
          petals.splice(i, 1);
          continue;
        }
        Object.assign(p, createPetal(canvas.width, canvas.height, true));
      }

      drawRosePetal(p);
    }

    requestAnimationFrame(animate);
  }

  animate();
}

function burstPetals() {
  const burstVariants = [
    { base: '#33020d', mid: '#7a0724', edge: '#c41642', rim: 'rgba(245, 110, 145, 0.48)' },
    { base: '#4a0415', mid: '#8b0829', edge: '#d11d49', rim: 'rgba(255, 140, 170, 0.5)' },
    { base: '#8c6614', mid: '#d4af37', edge: '#fbe69e', rim: 'rgba(255, 250, 215, 0.55)' }
  ];
  for (let i = 0; i < 36; i++) {
    petals.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      size: Math.random() * 12 + 13,
      shape: Math.floor(Math.random() * 3),
      speedX: (Math.random() - 0.5) * 8,
      speedY: (Math.random() - 0.5) * 6 + 1.5,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 5,
      flutter: Math.random() * Math.PI * 2,
      flutterSpeed: Math.random() * 0.06 + 0.03,
      variant: burstVariants[Math.floor(Math.random() * burstVariants.length)],
      opacity: 0.92,
      swing: 25,
      isBurst: true
    });
  }
}

/* ==========================================================================
   8. CUENTA REGRESIVA
   ========================================================================== */
function initCountdownTimer() {
  const target = new Date('2026-12-19T19:30:00');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minEl = document.getElementById('minutes');
  const secEl = document.getElementById('seconds');

  if (!daysEl) return;

  function update() {
    const diff = target - new Date();
    if (diff <= 0) return;

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minEl.textContent = String(m).padStart(2, '0');
    secEl.textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

/* ==========================================================================
   9. IMPRIMIR / GUARDAR PASE
   ========================================================================== */
function initPrintButton() {
  const btn = document.getElementById('btnPrintTicket');
  if (btn) {
    btn.addEventListener('click', () => {
      window.print();
    });
  }
}

function initShareButton() {
  const btn = document.getElementById('btnShareInvitation');
  if (!btn) return;

  const url = 'https://jeanpaul982.github.io/15invi/';

  btn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
  });
}
