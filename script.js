// =====================================================
//  MedNova AI — script.js
//  Handles: navbar, chatbot demo, health rings,
//           stat counters, scroll animations, mobile menu
// =====================================================

/* ── Wait for DOM ── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initScrollAnimations();
  initHealthRings();
  initStatCounters();
  initChatInput();
  initBackToTop();
});

// =====================================================
//  NAVBAR — scroll effect
// =====================================================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
}

// =====================================================
//  MOBILE MENU — hamburger toggle
// =====================================================
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

// =====================================================
//  SCROLL REVEAL — IntersectionObserver
// =====================================================
function initScrollAnimations() {
  // Add .reveal class to all feature cards, health cards, stat cards
  const targets = document.querySelectorAll(
    '.feature-card, .health-card, .stat-card, .testimonial-card, .info-card, .trust-bar'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger using existing data-delay or computed index
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
}

// =====================================================
//  HEALTH RINGS — animate SVG stroke on scroll
// =====================================================
function initHealthRings() {
  const cards = document.querySelectorAll('.health-card');
  const circumference = 201; // 2π × 32

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card    = entry.target;
        const metric  = parseInt(card.dataset.metric);
        const ring    = card.querySelector('.ring-fill');
        if (!ring) return;
        // Calculate offset: full = 201, empty = 0
        const offset  = circumference - (metric / 100) * circumference;
        // Animate with a short delay
        setTimeout(() => {
          ring.style.strokeDashoffset = offset;
        }, 200);
        observer.unobserve(card);
      }
    });
  }, { threshold: 0.3 });

  cards.forEach(card => observer.observe(card));
}

// =====================================================
//  STAT COUNTERS — animate numbers on scroll
// =====================================================
function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  statNumbers.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target   = parseInt(el.dataset.target);
  const duration = 1600; // ms
  const start    = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// =====================================================
//  AUTO-RESIZE CHAT TEXTAREA
// =====================================================
function initChatInput() {
  const input = document.getElementById('symptomInput');
  if (!input) return;

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });

  // Allow Ctrl/Cmd+Enter to send
  input.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      analyzeSymptoms();
    }
  });
}

// =====================================================
//  BACK TO TOP BUTTON
// =====================================================
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// =====================================================
//  QUICK PROMPT FILL
// =====================================================
function setPrompt(text) {
  const input = document.getElementById('symptomInput');
  if (!input) return;
  input.value = text;
  input.focus();
  input.dispatchEvent(new Event('input')); // trigger resize
}

// =====================================================
//  AI CHATBOT DEMO — fake responses
// =====================================================

// Symptom keyword matching database
const symptomDatabase = [
  {
    keywords: ['chest pain', 'chest', 'heart', 'shortness of breath', 'breathing', 'breath'],
    risk: 'high',
    riskEmoji: '🚨',
    riskLabel: 'HIGH RISK',
    causes: ['Cardiac event (angina or heart attack)', 'Pulmonary embolism', 'Pneumonia', 'Severe anxiety or panic attack'],
    recommendation: 'Seek emergency medical care immediately. Call 911 or go to the nearest emergency room. Do not drive yourself.',
    specialist: 'Cardiologist / Emergency Medicine'
  },
  {
    keywords: ['fever', 'headache', 'tired', 'fatigue', 'ache', 'flu', 'cold', 'runny nose', 'sore throat', 'cough'],
    risk: 'medium',
    riskEmoji: '⚠️',
    riskLabel: 'MEDIUM RISK',
    causes: ['Influenza (Flu)', 'Common cold / Upper respiratory infection', 'Dehydration', 'Stress or overexertion'],
    recommendation: 'Rest and stay well-hydrated. Monitor your temperature. Take over-the-counter pain relief if needed. Consult a doctor if symptoms persist beyond 3–5 days or worsen.',
    specialist: 'General Practitioner / Family Medicine'
  },
  {
    keywords: ['stomach', 'nausea', 'vomit', 'diarrhea', 'abdominal', 'belly', 'digestive', 'cramps', 'bloating'],
    risk: 'medium',
    riskEmoji: '⚠️',
    riskLabel: 'MEDIUM RISK',
    causes: ['Gastroenteritis (stomach bug)', 'Food poisoning', 'Irritable Bowel Syndrome (IBS)', 'Stress-related gastritis'],
    recommendation: 'Stay hydrated with clear fluids. Eat light, bland foods (BRAT diet). Avoid dairy and fatty foods. See a doctor if vomiting is severe, lasts more than 48 hours, or you notice blood.',
    specialist: 'Gastroenterologist / General Practitioner'
  },
  {
    keywords: ['dizziness', 'dizzy', 'lightheaded', 'faint', 'balance', 'spinning', 'vertigo'],
    risk: 'medium',
    riskEmoji: '⚠️',
    riskLabel: 'MEDIUM RISK',
    causes: ['Benign Positional Vertigo (BPPV)', 'Dehydration or low blood pressure', 'Inner ear infection', 'Low blood sugar (hypoglycemia)'],
    recommendation: 'Sit or lie down immediately to prevent falls. Drink water if dehydrated. If dizziness is sudden, severe, or accompanied by vision changes, seek emergency care right away.',
    specialist: 'ENT Specialist / Neurologist'
  },
  {
    keywords: ['rash', 'skin', 'itching', 'itch', 'hives', 'red', 'swelling', 'allergic', 'allergy'],
    risk: 'low',
    riskEmoji: '✅',
    riskLabel: 'LOW RISK',
    causes: ['Allergic reaction or contact dermatitis', 'Eczema or psoriasis flare-up', 'Heat rash', 'Insect bite or sting'],
    recommendation: 'Avoid scratching. Apply a cool compress or over-the-counter hydrocortisone cream. Take an antihistamine for itching. See a doctor if the rash spreads rapidly, blisters, or you experience breathing difficulty.',
    specialist: 'Dermatologist / Allergist'
  },
  {
    keywords: ['back pain', 'back', 'spine', 'lower back', 'neck pain', 'neck', 'shoulder'],
    risk: 'low',
    riskEmoji: '✅',
    riskLabel: 'LOW RISK',
    causes: ['Muscle strain or sprain', 'Poor posture', 'Herniated disc (if radiating pain)', 'Stress and tension'],
    recommendation: 'Rest, but stay gently active. Apply ice for the first 48 hours, then switch to heat. Over-the-counter pain relief (ibuprofen/acetaminophen) can help. See a doctor if pain radiates down your leg or is accompanied by numbness.',
    specialist: 'Orthopedist / Physiotherapist'
  },
  {
    keywords: ['sleep', 'insomnia', 'tired', 'exhausted', 'no energy', 'fatigue', 'weak'],
    risk: 'low',
    riskEmoji: '✅',
    riskLabel: 'LOW RISK',
    causes: ['Sleep deprivation or insomnia', 'Anemia or nutritional deficiency', 'Thyroid dysfunction', 'Depression or anxiety'],
    recommendation: 'Improve sleep hygiene: consistent schedule, dark room, limit screens before bed. Stay hydrated and eat balanced meals. If fatigue persists for more than 2 weeks, consult a doctor for blood tests.',
    specialist: 'General Practitioner / Sleep Specialist'
  },
  {
    keywords: ['anxiety', 'stress', 'mental', 'panic', 'depression', 'mood', 'sad', 'worried', 'nervous'],
    risk: 'low',
    riskEmoji: '✅',
    riskLabel: 'LOW RISK',
    causes: ['Generalized Anxiety Disorder (GAD)', 'Situational stress', 'Depression', 'Burnout syndrome'],
    recommendation: 'Practice mindfulness, deep breathing, or light exercise. Limit caffeine and alcohol. Talk to someone you trust. If symptoms significantly impact daily life, seek professional mental health support.',
    specialist: 'Psychiatrist / Licensed Counselor'
  }
];

// Default fallback response
const defaultResponse = {
  risk: 'medium',
  riskEmoji: '⚠️',
  riskLabel: 'MEDIUM RISK',
  causes: ['Stress or lifestyle factors', 'Minor infection or viral illness', 'Nutritional deficiency', 'Environmental factors'],
  recommendation: 'Monitor your symptoms closely for the next 24–48 hours. Rest well, stay hydrated, and maintain a balanced diet. If symptoms worsen or you develop new ones, please consult a licensed physician.',
  specialist: 'General Practitioner'
};

// Match user input to a symptom profile
function matchSymptoms(text) {
  const lower = text.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const entry of symptomDatabase) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }
  return bestScore > 0 ? bestMatch : defaultResponse;
}

// Build the AI response HTML
function buildAIResponse(match, inputText) {
  const riskClass = match.risk === 'high' ? 'risk-high'
                  : match.risk === 'medium' ? 'risk-medium'
                  : 'risk-low';

  const causesList = match.causes.map(c => `• ${c}`).join('\n');

  return `<span class="${riskClass}">${match.riskEmoji} ${match.riskLabel}</span>

<strong>Possible Causes:</strong>
${causesList}

<strong>Recommendation:</strong>
${match.recommendation}

<strong>Suggested Specialist:</strong> ${match.specialist}

<em style="font-size:0.78rem; color: #94A3B8;">⚕️ This is AI-generated guidance for informational purposes only. Always consult a licensed medical professional for diagnosis and treatment.</em>`;
}

// Format the message with line breaks for HTML display
function formatMessage(text) {
  return text
    .replace(/\n/g, '<br>')
    .replace(/•/g, '&bull;');
}

// Get current time string
function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Add a message bubble to the chat
function addMessage(text, isUser = false) {
  const chatMessages = document.getElementById('chatMessages');
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;

  const avatarText = isUser ? 'You' : 'AI';
  const bubbleContent = formatMessage(text);

  msgDiv.innerHTML = `
    <div class="msg-avatar">${avatarText}</div>
    <div class="msg-bubble">
      <p>${bubbleContent}</p>
      <span class="msg-time">${getTime()}</span>
    </div>
  `;

  chatMessages.appendChild(msgDiv);
  // Auto-scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show/hide typing indicator
function showTyping(show) {
  const indicator = document.getElementById('typingIndicator');
  if (!indicator) return;
  indicator.style.display = show ? 'flex' : 'none';
  if (show) {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

// Disable/enable send button
function setSendEnabled(enabled) {
  const btn = document.getElementById('sendBtn');
  const input = document.getElementById('symptomInput');
  if (btn) {
    btn.disabled = !enabled;
    btn.style.opacity = enabled ? '1' : '0.5';
    btn.style.cursor = enabled ? 'pointer' : 'not-allowed';
  }
  if (input) input.disabled = !enabled;
}

// Main analyze function — called from onclick
function analyzeSymptoms() {
  const input = document.getElementById('symptomInput');
  const text  = input ? input.value.trim() : '';

  if (!text) {
    // Shake the input if empty
    if (input) {
      input.style.borderColor = '#EF4444';
      input.placeholder = 'Please describe your symptoms first…';
      setTimeout(() => {
        input.style.borderColor = '';
        input.placeholder = 'Describe your symptoms…';
      }, 2000);
    }
    return;
  }

  // Add user message
  addMessage(text, true);

  // Clear input
  input.value = '';
  input.style.height = 'auto';

  // Disable while processing
  setSendEnabled(false);

  // Show typing indicator
  showTyping(true);

  // Simulate AI processing delay (1.5–2.5 seconds)
  const delay = 1500 + Math.random() * 1000;

  setTimeout(() => {
    showTyping(false);

    // Match and generate response
    const match    = matchSymptoms(text);
    const response = buildAIResponse(match, text);

    addMessage(response, false);

    // Add follow-up message after brief delay
    setTimeout(() => {
      addMessage('Would you like me to help you find a specialist near you, or do you have more symptoms to describe? 🏥', false);
      setSendEnabled(true);
    }, 800);

  }, delay);
}

// =====================================================
//  SMOOTH SCROLL for anchor links
// =====================================================
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navHeight = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// =====================================================
//  PROOF AVATARS — generate SVG placeholders
// =====================================================
// Since we don't have actual user images, create colored SVG avatar placeholders
// These are injected into the assets folder references
(function generateAvatarPlaceholders() {
  const avatars = document.querySelectorAll('.proof-avatars img');
  const colors  = ['#60A5FA', '#34D399', '#F472B6', '#FBBF24'];
  const initials = ['A', 'B', 'C', 'D'];

  avatars.forEach((img, i) => {
    // If image fails to load, replace with colored div
    img.onerror = function() {
      const div = document.createElement('div');
      div.style.cssText = `
        width: 36px; height: 36px; border-radius: 50%;
        background: ${colors[i]}; border: 2px solid white;
        display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 700; color: white;
        font-family: 'Syne', sans-serif;
        margin-left: ${i === 0 ? '0' : '-10px'};
        flex-shrink: 0;
      `;
      div.textContent = initials[i];
      img.parentNode.replaceChild(div, img);
    };
    // Trigger error check (since assets don't exist)
    if (!img.complete || img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'));
    }
  });
})();

// =====================================================
//  ACTIVE NAV LINK — highlight based on scroll
// =====================================================
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.style.color = '';
      if (link.getAttribute('href') === `#${current}`) {
        link.style.color = 'var(--blue-600)';
      }
    });
  }, { passive: true });
})();

// =====================================================
//  FEATURE CARDS — stagger delay fix
// =====================================================
// Apply animation delays computed from data-delay attribute
document.querySelectorAll('.feature-card[data-delay]').forEach(card => {
  const delay = parseInt(card.dataset.delay);
  card.style.animationDelay = `${delay}ms`;
});
