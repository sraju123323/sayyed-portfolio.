document.addEventListener('DOMContentLoaded', () => {

  // Fetch all site data and render it dynamically
  fetch('/api/data')
    .then(response => response.json())
    .then(data => {
      renderProfile(data.profile);
      renderMilestones(data.milestones);
      renderTargets(data.targets);
      
      // Initialize core animations after rendering completes
      initTypewriter();
      initScrollSpy();
    })
    .catch(err => {
      console.error('Error fetching website data:', err);
    });

  // ==========================================
  // Render Profile & Bio Section
  // ==========================================
  function renderProfile(profile) {
    if (!profile) return;
    
    document.getElementById('hero-badge').textContent = profile.badge;
    document.getElementById('hero-description').textContent = profile.description;
    document.getElementById('card-profile-name').textContent = profile.name;
    document.getElementById('hero-name').textContent = profile.name;
    
    const detailsContainer = document.getElementById('profile-details-list');
    detailsContainer.innerHTML = '';
    
    const svgIcons = {
      edu: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
      focus: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
      status: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
    };

    profile.details.forEach(detail => {
      const div = document.createElement('div');
      div.className = 'profile-detail-item';
      const icon = svgIcons[detail.id] || svgIcons['status'];
      div.innerHTML = `${icon}<span>${detail.label}</span>`;
      detailsContainer.appendChild(div);
    });
  }

  // ==========================================
  // Render 2025 Milestones (Timeline)
  // ==========================================
  function renderMilestones(milestones) {
    const timelineContainer = document.getElementById('timeline-container-list');
    if (!timelineContainer || !milestones) return;
    
    timelineContainer.innerHTML = '';
    
    milestones.forEach(milestone => {
      const item = document.createElement('div');
      item.className = 'timeline-item';
      
      item.innerHTML = `
        <div class="timeline-node"></div>
        <div class="glass-panel timeline-card" id="card-${milestone.id}">
          <div class="timeline-badge">${milestone.quarter}</div>
          <h3>${milestone.title}</h3>
          <p class="timeline-desc">${milestone.description}</p>
          <button class="result-reveal-btn" data-target="result-${milestone.id}" id="btn-reveal-${milestone.id}">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            Reveal Results
          </button>
          
          <div class="result-box" id="result-${milestone.id}">
            <div class="result-content">
              <span><strong>Result:</strong> ${milestone.result}</span>
            </div>
          </div>
        </div>
      `;
      
      // Hook up collapse click action directly
      const btn = item.querySelector('.result-reveal-btn');
      btn.addEventListener('click', () => {
        const resultBox = item.querySelector('.result-box');
        const isActive = resultBox.classList.toggle('active');
        
        if (isActive) {
          btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
            Hide Results
          `;
          btn.style.borderColor = 'var(--accent-cyan)';
          btn.style.color = 'var(--accent-cyan)';
          btn.style.background = 'rgba(6, 182, 212, 0.08)';
        } else {
          btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            Reveal Results
          `;
          btn.style.borderColor = 'var(--accent-emerald)';
          btn.style.color = 'var(--accent-emerald)';
          btn.style.background = 'transparent';
        }
      });
      
      timelineContainer.appendChild(item);
    });
  }

  // ==========================================
  // Render 2026 Target Board & Checklist Math
  // ==========================================
  function renderTargets(targets) {
    const targetsContainer = document.getElementById('targets-container-list');
    if (!targetsContainer || !targets) return;
    
    targetsContainer.innerHTML = '';
    
    const svgIcons = {
      'target-fullstack': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
      'target-portfolio': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>`,
      'target-career': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`
    };

    targets.forEach(target => {
      const card = document.createElement('div');
      card.className = 'glass-panel target-card';
      card.id = target.id;
      
      const iconSvg = svgIcons[target.id] || svgIcons['target-fullstack'];
      
      card.innerHTML = `
        <div class="target-header">
          <div class="target-icon">
            ${iconSvg}
          </div>
          <span class="target-badge">${target.badge}</span>
        </div>
        
        <h3>${target.title}</h3>
        <p>${target.description}</p>
        
        <div class="target-milestones">
          <!-- Milestones injected below -->
        </div>

        <div class="progress-container">
          <div class="progress-header">
            <span>Target Progress</span>
            <span class="progress-percent">0%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill"></div>
          </div>
        </div>
      `;
      
      const milestoneContainer = card.querySelector('.target-milestones');
      const progressBar = card.querySelector('.progress-fill');
      const progressText = card.querySelector('.progress-percent');
      
      function recalculateProgress() {
        let percentage = 0;
        const items = milestoneContainer.querySelectorAll('.milestone-item');
        items.forEach(item => {
          if (item.classList.contains('checked')) {
            percentage += parseInt(item.getAttribute('data-value')) || 0;
          }
        });
        percentage = Math.min(Math.max(percentage, 0), 100);
        
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}%`;
      }
      
      target.milestones.forEach(m => {
        const item = document.createElement('div');
        item.className = 'milestone-item' + (m.checked ? ' checked' : '');
        item.setAttribute('data-value', m.value);
        item.id = m.id;
        
        item.innerHTML = `
          <div class="milestone-checkbox">
            <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <span>${m.label}</span>
        `;
        
        item.addEventListener('click', () => {
          item.classList.toggle('checked');
          recalculateProgress();
        });
        
        milestoneContainer.appendChild(item);
      });
      
      targetsContainer.appendChild(card);
      recalculateProgress(); // Run once initially
    });
  }

  // ==========================================
  // Typewriter Animation
  // ==========================================
  function initTypewriter() {
    const typewriterText = document.getElementById('typewriter-text');
    if (!typewriterText) return;
    
    const phrases = [
      "Completed B.Com Graduate.",
      "Web Development Student.",
      "Building interactive interfaces.",
      "Targeting Full-Stack in 2026."
    ];
    let phraseIndex = 0;
    let characterIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
      const currentPhrase = phrases[phraseIndex];
      
      if (isDeleting) {
        typewriterText.textContent = currentPhrase.substring(0, characterIndex - 1);
        characterIndex--;
        typingSpeed = 50;
      } else {
        typewriterText.textContent = currentPhrase.substring(0, characterIndex + 1);
        characterIndex++;
        typingSpeed = 100;
      }

      if (!isDeleting && characterIndex === currentPhrase.length) {
        typingSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && characterIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 500;
      }

      setTimeout(type, typingSpeed);
    }
    
    type();
  }

  // ==========================================
  // ScrollSpy Active Link Indicators
  // ==========================================
  function initScrollSpy() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
      let currentSection = '';
      
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= (sectionTop - 150)) {
          currentSection = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href').substring(1);
        if (href === currentSection) {
          link.classList.add('active');
        }
      });
    });
  }

  // ==========================================
  // 5. Contact Form Submission Handler
  // ==========================================
  const contactForm = document.getElementById('form-contact');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('input-name').value;
      const email = document.getElementById('input-email').value;
      const message = document.getElementById('input-message').value;

      formStatus.style.display = 'block';
      formStatus.style.color = 'var(--text-secondary)';
      formStatus.textContent = 'Sending message...';

      fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      })
      .then(res => {
        if (!res.ok) throw new Error('Failed to send message.');
        return res.json();
      })
      .then(data => {
        if (data.success) {
          formStatus.style.color = 'var(--accent-emerald)';
          formStatus.textContent = 'Message sent successfully! Sayyed will get back to you soon.';
          contactForm.reset();
          setTimeout(() => {
            formStatus.style.display = 'none';
          }, 5000);
        } else {
          throw new Error(data.error || 'Server error.');
        }
      })
      .catch(err => {
        formStatus.style.color = '#ef4444';
        formStatus.textContent = err.message || 'An error occurred while sending.';
      });
    });
  }

});
