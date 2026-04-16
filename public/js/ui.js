const UIService = {
  elements: {},
  cardFocusOverlay: null,
  selectedCard: null,
  renderMode: 'all',
  confirmationAction: null,
  confirmationCancelMessage: '',
  confirmationWasConfirmed: false,
  feedbackHideTimer: null,

  init() {
    this.elements = {
      cardsGrid: document.getElementById('cardsGrid'),
      userList: document.getElementById('userList'),
      typeFilterMenu: document.getElementById('typeFilterMenu'),
      searchInput: document.getElementById('searchInput'),
      loadingIndicator: document.getElementById('loadingIndicator'),
      feedbackModal: document.getElementById('feedbackModal'),
      feedbackModalMessage: document.getElementById('feedbackModalMessage'),
      feedbackModalIcon: document.getElementById('feedbackModalIcon'),
      emptyState: document.getElementById('emptyState'),
      userPopup: document.getElementById('userPopup'),
      btnCloseUserPopup: document.getElementById('btnCloseUserPopup'),
      modalUserName: document.getElementById('modalUserName'),
      modalCardCount: document.getElementById('modalCardCount'),
      btnViewOwned: document.getElementById('btnViewOwned'),
      btnViewMissing: document.getElementById('btnViewMissing'),
      btnViewAllHeader: document.getElementById('btnViewAllHeader'),
      btnAddUser: document.getElementById('btnAddUser'),
      btnDeleteUsers: document.getElementById('btnDeleteUsers'),
      btnSortUsers: document.getElementById('btnSortUsers'),
      btnManageCards: document.getElementById('btnManageCards'),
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
      addMoreCardQuantity: document.getElementById('addMoreCardQuantity'),
      btnAddMoreCardDecrease: document.getElementById('btnAddMoreCardDecrease'),
      btnAddMoreCardIncrease: document.getElementById('btnAddMoreCardIncrease'),
      btnConfirmAddMoreCard: document.getElementById('btnConfirmAddMoreCard'),
      removeCardQuantity: document.getElementById('removeCardQuantity'),
      btnRemoveCardDecrease: document.getElementById('btnRemoveCardDecrease'),
      btnRemoveCardIncrease: document.getElementById('btnRemoveCardIncrease'),
      btnConfirmRemoveCard: document.getElementById('btnConfirmRemoveCard'),
      createUserModal: new bootstrap.Modal(document.getElementById('createUserModal')),
      createUserName: document.getElementById('createUserName'),
      btnConfirmCreateUser: document.getElementById('btnConfirmCreateUser'),
      deleteUserModal: new bootstrap.Modal(document.getElementById('deleteUserModal')),
      deleteUserList: document.getElementById('deleteUserList'),
      btnConfirmDeleteUsers: document.getElementById('btnConfirmDeleteUsers'),
      manageCardsModal: new bootstrap.Modal(document.getElementById('manageCardsModal')),
      manageCardsCreateForm: document.getElementById('manageCardsCreateForm'),
      createCardId: document.getElementById('createCardId'),
      createCardName: document.getElementById('createCardName'),
      createCardTypes: document.getElementById('createCardTypes'),
      createCardHp: document.getElementById('createCardHp'),
      createCardRarity: document.getElementById('createCardRarity'),
      createCardSupertype: document.getElementById('createCardSupertype'),
      createCardSubtypes: document.getElementById('createCardSubtypes'),
      createCardNumber: document.getElementById('createCardNumber'),
      createCardArtist: document.getElementById('createCardArtist'),
      createCardLevel: document.getElementById('createCardLevel'),
      createCardFlavorText: document.getElementById('createCardFlavorText'),
      createCardEvolvesFrom: document.getElementById('createCardEvolvesFrom'),
      createCardEvolvesTo: document.getElementById('createCardEvolvesTo'),
      createCardImagesSmall: document.getElementById('createCardImagesSmall'),
      createCardImagesLarge: document.getElementById('createCardImagesLarge'),
      createCardRetreatCost: document.getElementById('createCardRetreatCost'),
      createCardConvertedRetreatCost: document.getElementById('createCardConvertedRetreatCost'),
      createCardNationalPokedexNumbers: document.getElementById('createCardNationalPokedexNumbers'),
      createCardLegalitiesExpanded: document.getElementById('createCardLegalitiesExpanded'),
      createCardLegalitiesStandard: document.getElementById('createCardLegalitiesStandard'),
      createCardLegalitiesUnlimited: document.getElementById('createCardLegalitiesUnlimited'),
      createCardRules: document.getElementById('createCardRules'),
      createCardAttacks: document.getElementById('createCardAttacks'),
      createCardWeaknesses: document.getElementById('createCardWeaknesses'),
      createCardResistances: document.getElementById('createCardResistances'),
      btnCreateLibraryCard: document.getElementById('btnCreateLibraryCard'),
      deleteLibraryCardId: document.getElementById('deleteLibraryCardId'),
      btnDeleteLibraryCard: document.getElementById('btnDeleteLibraryCard'),
      confirmationModal: new bootstrap.Modal(document.getElementById('confirmationModal')),
      confirmationModalTitle: document.getElementById('confirmationModalTitle'),
      confirmationModalMessage: document.getElementById('confirmationModalMessage'),
      confirmationModalConfirmButton: document.getElementById('confirmationModalConfirmButton')
    };

    this.cardFocusOverlay = null;
    this.selectedCard = null;
    this.renderMode = 'all';
    this.confirmationAction = null;
    this.confirmationCancelMessage = '';
    this.confirmationWasConfirmed = false;
    this.feedbackHideTimer = null;

    this.elements.confirmationModalConfirmButton.addEventListener('click', async () => {
      try {
        this.confirmationWasConfirmed = true;
        if (typeof this.confirmationAction === 'function') {
          await this.confirmationAction();
        }
      } finally {
        this.hideConfirmationModal();
      }
    });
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
    this.hideFeedback();
    this.elements.emptyState.classList.add('d-none');
    this.elements.cardsGrid.innerHTML = '';
  },

  hideLoading() {
    this.elements.loadingIndicator.classList.add('d-none');
  },

  showError(message) {
    this.showFeedback(message, 'danger');
  },

  showFeedback(message, type = 'success') {
    if (this.feedbackHideTimer) {
      clearTimeout(this.feedbackHideTimer);
      this.feedbackHideTimer = null;
    }

    const iconByType = {
      success: 'bi-check-circle-fill',
      info: 'bi-info-circle-fill',
      danger: 'bi-exclamation-triangle-fill'
    };

    const normalizedType = Object.prototype.hasOwnProperty.call(iconByType, type) ? type : 'info';
    const iconClass = iconByType[normalizedType];

    this.elements.feedbackModal.classList.remove('d-none', 'feedback-modal-success', 'feedback-modal-info', 'feedback-modal-danger');
    this.elements.feedbackModal.classList.add('show', `feedback-modal-${normalizedType}`);
    this.elements.feedbackModal.setAttribute('aria-hidden', 'false');
    this.elements.feedbackModalMessage.textContent = message;
    this.elements.feedbackModalIcon.innerHTML = `<i class="bi ${iconClass}"></i>`;

    this.feedbackHideTimer = window.setTimeout(() => {
      this.hideFeedback();
    }, 1000);
  },

  hideFeedback() {
    if (this.feedbackHideTimer) {
      clearTimeout(this.feedbackHideTimer);
      this.feedbackHideTimer = null;
    }

    if (this.elements.feedbackModal) {
      this.elements.feedbackModal.classList.remove('show', 'feedback-modal-success', 'feedback-modal-info', 'feedback-modal-danger');
      this.elements.feedbackModal.classList.add('d-none');
      this.elements.feedbackModal.setAttribute('aria-hidden', 'true');
    }

    if (this.elements.feedbackModalMessage) {
      this.elements.feedbackModalMessage.textContent = '';
    }
  },

  hideError() {
    this.hideFeedback();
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
    const isNonPokemonCard = normalizedSupertype !== 'pokemon';
    const isStandardPokemonCard = normalizedSupertype === 'pokemon' && types.length > 0;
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
        <div class="card pokemon-card h-100${isNonPokemonCard ? ' non-pokemon-card' : ''}${isStandardPokemonCard ? ' centered-name-card' : ''}" role="button" tabindex="0"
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
    this.setAddMoreCardQuantity(1);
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

  setAddMoreCardQuantity(quantity) {
    const parsed = Number.parseInt(quantity, 10);
    const normalized = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
    this.elements.addMoreCardQuantity.value = String(normalized);
    return normalized;
  },

  getAddMoreCardQuantity() {
    return this.setAddMoreCardQuantity(this.elements.addMoreCardQuantity.value);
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
    this.elements.userPopup.classList.remove('d-none');
    this.elements.userPopup.classList.add('show');
    this.elements.userPopup.setAttribute('aria-hidden', 'false');
    return { userId };
  },

  showCreateUserModal() {
    this.elements.createUserName.value = '';
    this.elements.createUserModal.show();
    window.requestAnimationFrame(() => {
      this.elements.createUserName.focus();
    });
  },

  showManageCardsModal() {
    this.resetManageCardsForm();
    this.elements.manageCardsModal.show();
  },

  hideManageCardsModal() {
    this.elements.manageCardsModal.hide();
  },

  hideCreateUserModal() {
    this.elements.createUserModal.hide();
  },

  getCreateUserName() {
    return this.elements.createUserName.value.trim();
  },

  showDeleteUsersModal(users) {
    this.elements.deleteUserList.innerHTML = users.map(user => `
      <label class="list-group-item bg-dark text-light border-warning d-flex align-items-center gap-2">
        <input class="form-check-input delete-user-checkbox m-0" type="checkbox" value="${this.escapeAttribute(user._id)}">
        <span>${this.escapeAttribute(user.nombre)}</span>
      </label>
    `).join('');
    this.elements.deleteUserModal.show();
  },

  hideDeleteUsersModal() {
    this.elements.deleteUserModal.hide();
  },

  resetManageCardsForm() {
    if (this.elements.manageCardsCreateForm) {
      this.elements.manageCardsCreateForm.reset();
    }
    if (this.elements.deleteLibraryCardId) {
      this.elements.deleteLibraryCardId.value = '';
    }
  },

  getCreateCardRawData() {
    return {
      id: this.elements.createCardId.value,
      name: this.elements.createCardName.value,
      types: this.elements.createCardTypes.value,
      hp: this.elements.createCardHp.value,
      rarity: this.elements.createCardRarity.value,
      supertype: this.elements.createCardSupertype.value,
      subtypes: this.elements.createCardSubtypes.value,
      number: this.elements.createCardNumber.value,
      artist: this.elements.createCardArtist.value,
      level: this.elements.createCardLevel.value,
      flavorText: this.elements.createCardFlavorText.value,
      evolvesFrom: this.elements.createCardEvolvesFrom.value,
      evolvesTo: this.elements.createCardEvolvesTo.value,
      imagesSmall: this.elements.createCardImagesSmall.value,
      imagesLarge: this.elements.createCardImagesLarge.value,
      retreatCost: this.elements.createCardRetreatCost.value,
      convertedRetreatCost: this.elements.createCardConvertedRetreatCost.value,
      nationalPokedexNumbers: this.elements.createCardNationalPokedexNumbers.value,
      legalitiesExpanded: this.elements.createCardLegalitiesExpanded.value,
      legalitiesStandard: this.elements.createCardLegalitiesStandard.value,
      legalitiesUnlimited: this.elements.createCardLegalitiesUnlimited.value,
      rules: this.elements.createCardRules.value,
      attacks: this.elements.createCardAttacks.value,
      weaknesses: this.elements.createCardWeaknesses.value,
      resistances: this.elements.createCardResistances.value
    };
  },

  getDeleteLibraryCardId() {
    return String(this.elements.deleteLibraryCardId.value || '').trim();
  },

  showConfirmationModal({ title, message, confirmText = 'Confirm', confirmClass = 'btn-warning', onConfirm, cancelMessage = '' }) {
    this.elements.confirmationModalTitle.textContent = title || 'Confirm action';
    this.elements.confirmationModalMessage.textContent = message || 'Are you sure?';
    this.elements.confirmationModalConfirmButton.textContent = confirmText;
    this.elements.confirmationModalConfirmButton.className = `btn ${confirmClass}`;
    this.confirmationAction = onConfirm || null;
    this.confirmationCancelMessage = cancelMessage || '';
    this.confirmationWasConfirmed = false;
    this.elements.confirmationModal.show();
  },

  hideConfirmationModal() {
    this.elements.confirmationModal.hide();
  },

  getSelectedDeleteUserIds() {
    return Array.from(document.querySelectorAll('.delete-user-checkbox:checked')).map(input => input.value);
  },

  setUserSortButton(mode) {
    if (mode === 'cards') {
      this.elements.btnSortUsers.innerHTML = '<i class="bi bi-sort-numeric-down"></i> Sort users: Cards';
    } else {
      this.elements.btnSortUsers.innerHTML = '<i class="bi bi-sort-alpha-down"></i> Sort users: Name';
    }
  },

  hideUserModal() {
    this.elements.userPopup.classList.remove('show');
    this.elements.userPopup.classList.add('d-none');
    this.elements.userPopup.setAttribute('aria-hidden', 'true');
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
