/* ============================================================
   SAHITHI JALLEPALLI – PORTFOLIO SCRIPTS
   Handles: Loader, Cursor, Navbar, Particles,
            Typed text, Scroll Reveals, Skill bars,
            Counter animation, Contact form
   ============================================================ */

/* ──────────────────────────────────────────────
   1. PAGE LOADER
────────────────────────────────────────────── */
window.addEventListener('load', () => {
  // Wait for loader fill animation (1.8s) + small buffer
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('hidden');
    // After loader gone, trigger hero reveals
    document.querySelectorAll('#home .reveal-up, #home .reveal-right')
      .forEach(el => el.classList.add('revealed'));
  }, 2000);
});


/* ──────────────────────────────────────────────
   2. CUSTOM CURSOR
────────────────────────────────────────────── */
const cursorDot     = document.getElementById('cursorDot');
const cursorOutline = document.getElementById('cursorOutline');

let mouseX = 0, mouseY = 0;
let outlineX = 0, outlineY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Smooth outline follow
function animateOutline() {
  outlineX += (mouseX - outlineX) * 0.12;
  outlineY += (mouseY - outlineY) * 0.12;
  cursorOutline.style.left = outlineX + 'px';
  cursorOutline.style.top  = outlineY + 'px';
  requestAnimationFrame(animateOutline);
}
animateOutline();

// Expand cursor on interactive elements
document.querySelectorAll('a, button, .project-card, .cert-card, .achieve-card, .skill-category')
  .forEach(el => {
    el.addEventListener('mouseenter', () => cursorOutline.classList.add('expanded'));
    el.addEventListener('mouseleave', () => cursorOutline.classList.remove('expanded'));
  });

// Hide cursor when leaving window
document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity = '0';
  cursorOutline.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity = '1';
  cursorOutline.style.opacity = '1';
});


/* ──────────────────────────────────────────────
   3. NAVBAR: scroll style + active links + mobile toggle
────────────────────────────────────────────── */
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

// Scroll: add .scrolled class
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
  updateActiveNavLink();
});

// Mobile toggle
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  });
});

// Active section highlight using IntersectionObserver
function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY;

  sections.forEach(section => {
    const sTop    = section.offsetTop - 100;
    const sHeight = section.offsetHeight;
    const id      = section.getAttribute('id');
    const navLink = document.querySelector(`.nav-link[href="#${id}"]`);

    if (navLink) {
      if (scrollY >= sTop && scrollY < sTop + sHeight) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        navLink.classList.add('active');
      }
    }
  });
}


/* ──────────────────────────────────────────────
   4. PARTICLE CANVAS BACKGROUND
────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles;
  const PARTICLE_COUNT = 60;
  const MAX_DIST = 130;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x   = Math.random() * W;
      this.y   = initial ? Math.random() * H : H + 10;
      this.vx  = (Math.random() - 0.5) * 0.4;
      this.vy  = -(Math.random() * 0.3 + 0.1);
      this.r   = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset();
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,160,${this.alpha})`;
      ctx.fill();
    }
  }

  function buildParticles() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,160,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); buildParticles(); });
  resize();
  buildParticles();
  loop();
})();


/* ──────────────────────────────────────────────
   5. TYPED TEXT ANIMATION (Hero)
────────────────────────────────────────────── */
(function initTyped() {
  const phrases = [
    'Full-Stack Web Apps',
    'AI-Powered Systems',
    'Beautiful Interfaces',
    'NLP Solutions',
    'RESTful APIs',
  ];
  const el = document.getElementById('typedText');
  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  const TYPING_SPEED = 80;
  const DELETE_SPEED = 45;
  const PAUSE_END    = 1800;
  const PAUSE_START  = 400;

  function type() {
    const phrase = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = phrase.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === phrase.length) {
        deleting = true;
        setTimeout(type, PAUSE_END);
        return;
      }
    } else {
      el.textContent = phrase.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(type, PAUSE_START);
        return;
      }
    }
    setTimeout(type, deleting ? DELETE_SPEED : TYPING_SPEED);
  }

  // Start after loader
  setTimeout(type, 2200);
})();


/* ──────────────────────────────────────────────
   6. SCROLL REVEAL ANIMATIONS
────────────────────────────────────────────── */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Once revealed, unobserve to save performance
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
})();


/* ──────────────────────────────────────────────
   7. SKILL BAR ANIMATION
────────────────────────────────────────────── */
(function initSkillBars() {
  const skillItems = document.querySelectorAll('.skill-item');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill  = entry.target.querySelector('.skill-fill');
        const level = entry.target.dataset.level;
        // Small delay for stagger effect
        setTimeout(() => {
          fill.style.width = level + '%';
        }, 200);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  skillItems.forEach(item => observer.observe(item));
})();


/* ──────────────────────────────────────────────
   8. COUNTER ANIMATION (About stats)
────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num');

  function animateCounter(el, target) {
    const duration = 1600;
    const start    = performance.now();

    function update(ts) {
      const elapsed  = ts - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(ease * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();


/* ──────────────────────────────────────────────
   9. PROJECT CARD 3D TILT EFFECT
────────────────────────────────────────────── */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect   = card.getBoundingClientRect();
    const x      = e.clientX - rect.left;
    const y      = e.clientY - rect.top;
    const centerX = rect.width  / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) *  6;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});


/* ──────────────────────────────────────────────
   10. CONTACT FORM (frontend-only with validation)
────────────────────────────────────────────── */
function handleFormSubmit() {
  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();
  const note    = document.getElementById('formNote');

  // Simple validation
  if (!name || !email || !message) {
    note.style.color = '#ff6b6b';
    note.textContent = '⚠ Please fill in all required fields.';
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    note.style.color = '#ff6b6b';
    note.textContent = '⚠ Please enter a valid email address.';
    return;
  }

  // Simulate sending
  note.style.color = 'var(--accent-1)';
  note.textContent = '✓ Message sent! I\'ll get back to you soon.';

  // Clear form
  document.getElementById('name').value    = '';
  document.getElementById('email').value   = '';
  document.getElementById('subject').value = '';
  document.getElementById('message').value = '';

  setTimeout(() => { note.textContent = ''; }, 4000);
}


/* ──────────────────────────────────────────────
   11. CV DOWNLOAD BUTTON (placeholder alert)
────────────────────────────────────────────── */
document.getElementById('downloadBtn').addEventListener('click', e => {
  e.preventDefault();
  // Replace the alert below with an actual file link when deploying:
  // window.open('assets/Sahithi_Jallepalli_Resume.pdf', '_blank');
  window.open('assets/Sahithi_jallepalli Resume.pdf', '_blank');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));

    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth'
      });
    }
  });
});
