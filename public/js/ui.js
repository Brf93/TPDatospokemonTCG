const UIService = {
  elements: {},
  cardFocusOverlay: null,
  selectedCard: null,
  renderMode: 'all',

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
      btnViewAllHeader: document.getElementById('btnViewAllHeader'),
      addCardModal: new bootstrap.Modal(document.getElementById('addCardModal')),
      addCardTargetUser: document.getElementById('addCardTargetUser'),
      addCardImage: document.getElementById('addCardImage'),
      addCardName: document.getElementById('addCardName'),
      addCardRarity: document.getElementById('addCardRarity'),
      addCardQuantity: document.getElementById('addCardQuantity'),
      btnAddCardDecrease: document.getElementById('btnAddCardDecrease'),
      btnAddCardIncrease: document.getElementById('btnAddCardIncrease'),
      btnConfirmAddCard: document.getElementById('btnConfirmAddCard'),
      removeCardModal: new bootstrap.Modal(document.getElementById('removeCardModal')),
      removeCardTargetUser: document.getElementById('removeCardTargetUser'),
      removeCardImage: document.getElementById('removeCardImage'),
      removeCardName: document.getElementById('removeCardName'),
      removeCardRarity: document.getElementById('removeCardRarity'),
      removeCardCount: document.getElementById('removeCardCount'),
      removeCardQuantity: document.getElementById('removeCardQuantity'),
      btnRemoveCardDecrease: document.getElementById('btnRemoveCardDecrease'),
      btnRemoveCardIncrease: document.getElementById('btnRemoveCardIncrease'),
      btnConfirmRemoveCard: document.getElementById('btnConfirmRemoveCard')
    };

    this.cardFocusOverlay = null;
    this.selectedCard = null;
    this.renderMode = 'all';
  },

  setRenderMode(mode) {
    this.renderMode = mode || 'all';
  },

  escapeAttribute(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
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

    const cardId = this.escapeAttribute(card.id || card._id || '');
    const cardName = this.escapeAttribute(card.name || '');
    const cardRarity = this.escapeAttribute(rarity);
    const cardCount = card.count !== undefined ? this.escapeAttribute(card.count) : '';
    const cardImageClass = this.renderMode === 'missing'
      ? 'card-img-top missing-card-image'
      : 'card-img-top';

    let statsHTML = '';
    if (card.count !== undefined) {
      statsHTML = `<p class="mb-1">Count: <span class="stat-count fw-bold text-warning">${card.count}</span></p>`;
    } else if (normalizedSupertype === 'pokemon') {
      const hp = card.hp || 'N/A';
      statsHTML = `<p class="mb-1">HP: <span class="stat-hp">${hp}</span></p>`;
    }

    return `
      <div class="col-6 col-md-4 col-lg-3 col-xl-2">
        <div class="card pokemon-card h-100" role="button" tabindex="0"
          data-card-id="${cardId}"
          data-card-name="${cardName}"
          data-card-rarity="${cardRarity}"
          ${cardCount ? `data-card-count="${cardCount}"` : ''}
          data-card-image="${this.escapeAttribute(imageUrl)}">
          <div class="card-image-container">
            <img src="${this.escapeAttribute(imageUrl)}" class="${cardImageClass}" alt="${cardName}" loading="lazy" onerror="this.src='https://via.placeholder.com/250x350?text=No+Image'">
          </div>
          <div class="card-body">
            <h5 class="card-title" title="${cardName}">${cardName}</h5>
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
      <div class="card-focus-stage" role="dialog" aria-modal="true" aria-label="${this.escapeAttribute(altText)}">
        <img class="card-focus-image" src="${this.escapeAttribute(imageUrl)}" alt="${this.escapeAttribute(altText)}" loading="eager">
      </div>
    `;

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

  showAddCardModal(cardData, userName) {
    this.selectedCard = cardData;
    this.elements.addCardTargetUser.textContent = userName || 'selected user';
    this.elements.addCardImage.src = cardData.imageUrl;
    this.elements.addCardImage.alt = cardData.name;
    this.elements.addCardName.textContent = cardData.name;
    this.elements.addCardRarity.textContent = `Rarity: ${cardData.rarity || 'Common'}`;
    this.setAddCardQuantity(1);
    this.elements.addCardModal.show();
  },

  showRemoveCardModal(cardData, userName) {
    this.selectedCard = cardData;
    this.elements.removeCardTargetUser.textContent = userName || 'selected user';
    this.elements.removeCardImage.src = cardData.imageUrl;
    this.elements.removeCardImage.alt = cardData.name;
    this.elements.removeCardName.textContent = cardData.name;
    this.elements.removeCardRarity.textContent = `Rarity: ${cardData.rarity || 'Common'}`;
    this.elements.removeCardCount.textContent = String(cardData.count || 1);
    this.setRemoveCardQuantity(1, cardData.count || 1);
    this.elements.removeCardModal.show();
  },

  hideAddCardModal() {
    this.elements.addCardModal.hide();
  },

  setAddCardQuantity(quantity) {
    const parsed = Number.parseInt(quantity, 10);
    const normalized = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
    this.elements.addCardQuantity.value = String(normalized);
    return normalized;
  },

  getAddCardQuantity() {
    return this.setAddCardQuantity(this.elements.addCardQuantity.value);
  },

  hideRemoveCardModal() {
    this.elements.removeCardModal.hide();
  },

  setRemoveCardQuantity(quantity, maxQuantity = Infinity) {
    const parsed = Number.parseInt(quantity, 10);
    const maxParsed = Number.parseInt(maxQuantity, 10);
    const upperBound = Number.isNaN(maxParsed) || maxParsed < 1 ? 1 : maxParsed;
    const normalized = Number.isNaN(parsed) || parsed < 1 ? 1 : Math.min(parsed, upperBound);
    this.elements.removeCardQuantity.value = String(normalized);
    this.elements.removeCardQuantity.max = String(upperBound);
    return normalized;
  },

  getRemoveCardQuantity() {
    return this.setRemoveCardQuantity(
      this.elements.removeCardQuantity.value,
      this.elements.removeCardQuantity.max || 1
    );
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
