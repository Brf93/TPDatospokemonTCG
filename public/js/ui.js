const UIService = {
  elements: {},

  init() {
    this.elements = {
      cardsGrid: document.getElementById('cardsGrid'),
      userList: document.getElementById('userList'),
      typeFilterMenu: document.getElementById('typeFilterMenu'),
      searchInput: document.getElementById('searchInput'),
      loadingIndicator: document.getElementById('loadingIndicator'),
      errorMessage: document.getElementById('errorMessage'),
      emptyState: document.getElementById('emptyState'),
      userModal: new bootstrap.Modal(document.getElementById('userModal')),
      modalUserName: document.getElementById('modalUserName'),
      modalCardCount: document.getElementById('modalCardCount'),
      btnViewOwned: document.getElementById('btnViewOwned'),
      btnViewMissing: document.getElementById('btnViewMissing'),
      btnViewAllHeader: document.getElementById('btnViewAllHeader')
    };

    this.cardFocusOverlay = null;
  },

  showLoading() {
    this.elements.loadingIndicator.classList.remove('d-none');
    this.elements.errorMessage.classList.add('d-none');
    this.elements.emptyState.classList.add('d-none');
    this.elements.cardsGrid.innerHTML = '';
  },

  hideLoading() {
    this.elements.loadingIndicator.classList.add('d-none');
  },

  showError(message) {
    this.hideLoading();
    this.elements.errorMessage.textContent = message;
    this.elements.errorMessage.classList.remove('d-none');
  },

  hideError() {
    this.elements.errorMessage.classList.add('d-none');
  },

  showEmpty(message = 'No cards found') {
    this.hideLoading();
    this.elements.cardsGrid.innerHTML = '';
    this.elements.emptyState.querySelector('p').textContent = message;
    this.elements.emptyState.classList.remove('d-none');
  },

  hideEmpty() {
    this.elements.emptyState.classList.add('d-none');
  },

  renderCards(cards) {
    this.hideLoading();
    this.hideError();
    this.hideEmpty();

    if (!cards || cards.length === 0) {
      this.showEmpty();
      return;
    }

    this.elements.cardsGrid.innerHTML = cards.map(card => this.createCardHTML(card)).join('');
  },

  createCardHTML(card) {
    const types = card.types || [];
    const primaryType = types.length > 0 ? types[0].toLowerCase() : 'incoloro';
    const typeLabel = types.length > 0 ? types[0] : 'Incoloro';
    const rarity = card.rarity || 'Common';
    const imageUrl = card.images?.large || card.images?.small || 'https://via.placeholder.com/250x350?text=No+Image';
    const normalizedSupertype = (card.supertype || '')
      .toString()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    let statsHTML = '';
    if (card.count !== undefined) {
      statsHTML = `<p class="mb-1">Count: <span class="stat-count fw-bold text-warning">${card.count}</span></p>`;
    } else if (normalizedSupertype === 'pokemon') {
      const hp = card.hp || 'N/A';
      statsHTML = `<p class="mb-1">HP: <span class="stat-hp">${hp}</span></p>`;
    }

    return `
      <div class="col-6 col-md-4 col-lg-3 col-xl-2">
        <div class="card pokemon-card h-100" role="button" tabindex="0" onclick="UIService.openCardFocus(this.querySelector('.card-img-top').src, this.querySelector('.card-title').textContent)">
          <div class="card-image-container">
            <img src="${imageUrl}" class="card-img-top" alt="${card.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/250x350?text=No+Image'">
          </div>
          <div class="card-body">
            <h5 class="card-title" title="${card.name}">${card.name}</h5>
            <div class="card-stats">
              ${statsHTML}
              <p class="mb-1">Rarity: ${rarity}</p>
              ${types.length > 0 ? `<p class="stat-type type-${primaryType} mb-0">${typeLabel}</p>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  openCardFocus(imageUrl, altText) {
    this.closeCardFocus();

    const overlay = document.createElement('div');
    overlay.className = 'card-focus-overlay';
    overlay.innerHTML = `
      <div class="card-focus-backdrop"></div>
      <div class="card-focus-stage" role="dialog" aria-modal="true" aria-label="${altText}">
        <button type="button" class="card-focus-close" aria-label="Close zoom">
          <i class="bi bi-x-lg"></i>
        </button>
        <img class="card-focus-image" src="${imageUrl}" alt="${altText}" loading="eager">
      </div>
    `;

    overlay.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.closeCardFocus();
    });

    document.body.appendChild(overlay);
    document.body.classList.add('card-focus-active');
    this.cardFocusOverlay = overlay;

    window.requestAnimationFrame(() => {
      overlay.classList.add('is-open');
    });
  },

  closeCardFocus() {
    if (!this.cardFocusOverlay) {
      return;
    }

    this.cardFocusOverlay.remove();
    this.cardFocusOverlay = null;
    document.body.classList.remove('card-focus-active');
  },

  renderTypeFilters(types) {
    let html = '<li><a class="dropdown-item active" href="#" data-type="all">All</a></li>';

    const sortedTypes = [...types].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

    sortedTypes.forEach(type => {
      html += `<li><a class="dropdown-item" href="#" data-type="${type}">${type}</a></li>`;
    });
 
    html += '<li><a class="dropdown-item" href="#" data-type="no-type">No Type</a></li>';

    this.elements.typeFilterMenu.innerHTML = html;
  },

  renderUsers(users) {
    if (!users || users.length === 0) {
      this.elements.userList.innerHTML = '<p class="text-muted text-center">No users registered</p>';
      return;
    }

    this.elements.userList.innerHTML = users.map(user => `
      <button class="user-btn" data-user-id="${user._id}" data-user-name="${user.nombre}">
        <i class="bi bi-person-fill me-2"></i>
        <span class="user-name">${user.nombre}</span>
        <span class="user-count">(${user.cantidadDeCartas} cards)</span>
      </button>
    `).join('');
  },

  showUserModal(userId, userName, cardCount) {
    this.elements.modalUserName.textContent = userName;
    this.elements.modalCardCount.textContent = cardCount;
    this.elements.userModal.show();
    return { userId };
  },

  hideUserModal() {
    this.elements.userModal.hide();
  },

  setActiveUserButton(userId) {
    document.querySelectorAll('.user-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.userId === userId) {
        btn.classList.add('active');
      }
    });
  },

  clearActiveUserButton() {
    document.querySelectorAll('.user-btn').forEach(btn => {
      btn.classList.remove('active');
    });
  },

  getActiveUserId() {
    const activeBtn = document.querySelector('.user-btn.active');
    return activeBtn ? activeBtn.dataset.userId : null;
  },

  updatePageTitle(subtitle) {
    const titleEl = document.querySelector('.pokemon-title');
    if (subtitle) {
      titleEl.innerHTML = `<i class="bi bi-collection-fill text-warning"></i> Pokémon TCG Gallery <small class="text-muted">- ${subtitle}</small>`;
    } else {
      titleEl.innerHTML = `<i class="bi bi-collection-fill text-warning"></i> Pokémon TCG Gallery`;
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIService;
}
