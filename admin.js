document.addEventListener('DOMContentLoaded', () => {
  let siteData = null;
  let adminPassword = '';

  const loginBox = document.getElementById('login-box');
  const dashboardBox = document.getElementById('dashboard-box');
  const loginForm = document.getElementById('form-login');
  const pwdInput = document.getElementById('admin-password');
  
  const toastEl = document.getElementById('admin-toast');

  // ==========================================
  // Helper: Show status toasts
  // ==========================================
  function showToast(message, type = 'success') {
    toastEl.textContent = message;
    toastEl.className = `toast ${type} show`;
    setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  // ==========================================
  // Login Handler
  // ==========================================
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const enteredPassword = pwdInput.value.trim();
    
    // Test fetch to populate dashboard
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        siteData = data;
        adminPassword = enteredPassword;
        
        // Hide login, show dashboard
        loginBox.style.display = 'none';
        dashboardBox.style.display = 'flex';
        
        // Populate inputs
        populateDashboard(siteData);
        fetchMessages();
        showToast('Access Granted. Welcome back Sayyed!', 'success');
      })
      .catch(err => {
        showToast('Error loading data: ' + err.message, 'error');
      });
  });

  // Logout Handler
  document.getElementById('btn-logout').addEventListener('click', () => {
    adminPassword = '';
    siteData = null;
    loginBox.style.display = 'block';
    dashboardBox.style.display = 'none';
    pwdInput.value = '';
    showToast('Logged out successfully', 'success');
  });

  // ==========================================
  // Tab Switcher
  // ==========================================
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');
      
      if (tabId === 'tab-messages') {
        fetchMessages();
      }
    });
  });

  // ==========================================
  // Populate Dashboard Forms
  // ==========================================
  function populateDashboard(data) {
    if (!data) return;

    // Tab 1: Profile
    document.getElementById('profile-name-input').value = data.profile.name || '';
    document.getElementById('profile-badge-input').value = data.profile.badge || '';
    document.getElementById('profile-desc-input').value = data.profile.description || '';

    // Profile details (dynamic input boxes)
    const detailsContainer = document.getElementById('profile-details-inputs-container');
    detailsContainer.innerHTML = '';
    
    data.profile.details.forEach(detail => {
      const group = document.createElement('div');
      group.className = 'form-group';
      group.innerHTML = `
        <label style="text-transform: capitalize;">${detail.id} Line Label</label>
        <input type="text" class="form-input profile-detail-field" data-id="${detail.id}" value="${detail.label}" required>
      `;
      detailsContainer.appendChild(group);
    });

    // Tab 2: Milestones (2025)
    renderMilestonesEdit(data.milestones);

    // Tab 3: Targets (2026)
    renderTargetsEdit(data.targets);
  }

  // ==========================================
  // Milestone Edit Renderers (Tab 2)
  // ==========================================
  const milestonesContainer = document.getElementById('milestones-list-inputs');

  function renderMilestonesEdit(milestones) {
    milestonesContainer.innerHTML = '';
    if (!milestones) return;

    milestones.forEach(m => {
      createMilestoneRow(m);
    });
  }

  function createMilestoneRow(m = { id: '', quarter: '', title: '', description: '', result: '' }) {
    const row = document.createElement('div');
    row.className = 'glass-panel dynamic-row milestone-row';
    const rowId = m.id || 'milestone-' + Date.now();
    row.setAttribute('data-milestone-id', rowId);

    row.innerHTML = `
      <button class="btn-delete btn-delete-milestone">Delete</button>
      <div class="form-row" style="margin-bottom: 1rem; padding-right: 5rem;">
        <div class="form-group">
          <label>Quarter / Date Badge</label>
          <input type="text" class="form-input milestone-quarter" value="${m.quarter}" placeholder="e.g. Q3 2025" required>
        </div>
        <div class="form-group">
          <label>Milestone Title</label>
          <input type="text" class="form-input milestone-title" value="${m.title}" placeholder="e.g. Completed Course" required>
        </div>
      </div>
      <div class="form-group" style="margin-bottom: 1rem;">
        <label>Description of Activities</label>
        <textarea class="form-input milestone-desc" style="min-height: 70px;" placeholder="Brief details about the task..." required>${m.description}</textarea>
      </div>
      <div class="form-group">
        <label>Outcome / Result (Hidden until user clicks Reveal)</label>
        <input type="text" class="form-input milestone-result" value="${m.result}" placeholder="Result achieved..." required>
      </div>
    `;

    // Hook delete button
    row.querySelector('.btn-delete-milestone').addEventListener('click', () => {
      row.remove();
    });

    milestonesContainer.appendChild(row);
  }

  document.getElementById('btn-add-milestone').addEventListener('click', () => {
    createMilestoneRow();
    showToast('Empty milestone row appended. Scroll down to edit!', 'success');
  });

  // ==========================================
  // Targets Edit Renderers (Tab 3)
  // ==========================================
  const targetsContainer = document.getElementById('targets-list-inputs');

  function renderTargetsEdit(targets) {
    targetsContainer.innerHTML = '';
    if (!targets) return;

    targets.forEach(t => {
      const card = document.createElement('div');
      card.className = 'glass-panel dynamic-row target-edit-card';
      card.setAttribute('data-target-id', t.id);

      card.innerHTML = `
        <div class="form-row" style="margin-bottom: 1rem;">
          <div class="form-group">
            <label>Target Title</label>
            <input type="text" class="form-input target-title" value="${t.title}" required>
          </div>
          <div class="form-group">
            <label>Category Badge</label>
            <input type="text" class="form-input target-badge" value="${t.badge}" required>
          </div>
        </div>
        <div class="form-group" style="margin-bottom: 1.5rem;">
          <label>Description</label>
          <textarea class="form-input target-desc" style="min-height: 60px;" required>${t.description}</textarea>
        </div>
        
        <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 0.75rem; color: var(--accent-cyan);">Milestone Checkpoints</h4>
        <div class="sub-milestones-container">
          <!-- Populated checklist lines -->
        </div>
        <button type="button" class="btn-add btn-add-subtarget" style="padding: 0.4rem; font-size: 0.8rem; margin-top: 0.5rem; width: auto; align-self: flex-start;">
          + Add Checkpoint
        </button>
      `;

      const subContainer = card.querySelector('.sub-milestones-container');
      
      t.milestones.forEach(m => {
        createSubMilestoneRow(subContainer, m);
      });

      // Hook add checkpoint button
      card.querySelector('.btn-add-subtarget').addEventListener('click', () => {
        createSubMilestoneRow(subContainer);
      });

      targetsContainer.appendChild(card);
    });
  }

  function createSubMilestoneRow(container, m = { id: '', label: '', value: 30, checked: false }) {
    const row = document.createElement('div');
    row.className = 'milestone-sub-item-row';
    const subId = m.id || 'm-sub-' + Date.now();
    row.setAttribute('data-sub-id', subId);

    row.innerHTML = `
      <input type="text" class="form-input sub-label" value="${m.label}" placeholder="Milestone task..." required>
      <input type="number" class="form-input sub-value" value="${m.value}" placeholder="Weight %" style="text-align: center;" required>
      <div style="display: flex; align-items: center; gap: 0.5rem; justify-content: center;">
        <input type="checkbox" class="sub-checked" ${m.checked ? 'checked' : ''} style="transform: scale(1.2); cursor: pointer;">
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Start Checked</span>
      </div>
      <button type="button" class="btn-icon-del">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    row.querySelector('.btn-icon-del').addEventListener('click', () => {
      row.remove();
    });

    container.appendChild(row);
  }

  // ==========================================
  // Save All Changes (POST Payload Builder)
  // ==========================================
  document.getElementById('btn-save-all').addEventListener('click', () => {
    // 1. Gather Profile
    const profileDetails = [];
    document.querySelectorAll('.profile-detail-field').forEach(el => {
      profileDetails.push({
        id: el.getAttribute('data-id'),
        label: el.value
      });
    });

    const profile = {
      badge: document.getElementById('profile-badge-input').value,
      name: document.getElementById('profile-name-input').value,
      description: document.getElementById('profile-desc-input').value,
      details: profileDetails
    };

    // 2. Gather Milestones
    const milestones = [];
    document.querySelectorAll('.milestone-row').forEach(row => {
      milestones.push({
        id: row.getAttribute('data-milestone-id'),
        quarter: row.querySelector('.milestone-quarter').value,
        title: row.querySelector('.milestone-title').value,
        description: row.querySelector('.milestone-desc').value,
        result: row.querySelector('.milestone-result').value
      });
    });

    // 3. Gather Targets
    const targets = [];
    document.querySelectorAll('.target-edit-card').forEach(card => {
      const milestonesList = [];
      card.querySelectorAll('.milestone-sub-item-row').forEach(subRow => {
        milestonesList.push({
          id: subRow.getAttribute('data-sub-id'),
          label: subRow.querySelector('.sub-label').value,
          value: parseInt(subRow.querySelector('.sub-value').value) || 0,
          checked: subRow.querySelector('.sub-checked').checked
        });
      });

      targets.push({
        id: card.getAttribute('data-target-id'),
        badge: card.querySelector('.target-badge').value,
        title: card.querySelector('.target-title').value,
        description: card.querySelector('.target-desc').value,
        milestones: milestonesList
      });
    });

    // Combine into final payload
    const updatedData = { profile, milestones, targets };

    // Post to Server
    fetch('/api/data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        password: adminPassword,
        data: updatedData
      })
    })
    .then(res => {
      if (!res.ok) {
        throw new Error('Incorrect Admin Password! Cannot save changes.');
      }
      return res.json();
    })
    .then(res => {
      if (res.success) {
        showToast('All changes saved to data.json successfully!', 'success');
      } else {
        throw new Error(res.error || 'Server saving failed');
      }
    })
    .catch(err => {
      showToast(err.message, 'error');
    });
  });

  // ==========================================
  // Inbox Messages Handler (Tab 4)
  // ==========================================
  const messagesContainer = document.getElementById('messages-list-inputs');

  function fetchMessages() {
    if (!adminPassword) return;
    
    fetch(`/api/messages?password=${encodeURIComponent(adminPassword)}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch messages');
        return res.json();
      })
      .then(messages => {
        renderMessages(messages);
      })
      .catch(err => {
        showToast('Error loading messages: ' + err.message, 'error');
      });
  }

  function renderMessages(messages) {
    messagesContainer.innerHTML = '';
    
    if (!messages || messages.length === 0) {
      messagesContainer.innerHTML = `
        <div class="glass-panel" style="padding: 2rem; text-align: center; color: var(--text-secondary);">
          No messages received yet.
        </div>
      `;
      return;
    }

    // Sort messages newest first
    const sorted = [...messages].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    sorted.forEach(msg => {
      const card = document.createElement('div');
      card.className = 'glass-panel dynamic-row';
      card.style.padding = '1.75rem';
      
      const dateStr = new Date(msg.timestamp).toLocaleString();
      
      card.innerHTML = `
        <button class="btn-delete btn-delete-msg" data-id="${msg.id}">Delete</button>
        <div style="margin-bottom: 0.75rem; padding-right: 5rem;">
          <h4 style="font-weight: 700; color: var(--accent-cyan); font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem;">
            ${msg.name}
          </h4>
          <span style="font-size: 0.8rem; color: var(--text-muted);">${dateStr}</span>
        </div>
        <div style="margin-bottom: 1rem;">
          <span style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Email: </span>
          <a href="mailto:${msg.email}" style="color: var(--accent-purple); text-decoration: none; font-size: 0.85rem;">${msg.email}</a>
        </div>
        <div class="form-input" style="background: rgba(11, 15, 25, 0.4); border-color: rgba(255,255,255,0.03); cursor: default; white-space: pre-wrap;">${msg.message}</div>
      `;
      
      card.querySelector('.btn-delete-msg').addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete the message from ${msg.name}?`)) {
          deleteMessage(msg.id, card);
        }
      });
      
      messagesContainer.appendChild(card);
    });
  }

  function deleteMessage(id, cardElement) {
    fetch(`/api/messages?password=${encodeURIComponent(adminPassword)}&id=${id}`, {
      method: 'DELETE'
    })
    .then(res => {
      if (!res.ok) throw new Error('Failed to delete message');
      return res.json();
    })
    .then(data => {
      if (data.success) {
        cardElement.remove();
        showToast('Message deleted successfully!', 'success');
        if (messagesContainer.children.length === 0) {
          renderMessages([]);
        }
      } else {
        throw new Error(data.error || 'Server deletion failed');
      }
    })
    .catch(err => {
      showToast(err.message, 'error');
    });
  }

});
