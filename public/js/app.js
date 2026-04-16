const App = {
  currentView: 'all',
  currentUserId: null,
  currentUserName: '',
  currentFilters: {
    type: 'all',
    search: ''
  },
  allCards: [],
  currentViewCards: [],
  currentUsers: [],
  currentUserSort: 'name',
  selectedMissingCard: null,
  selectedOwnedCard: null,

  async init() {
    UIService.init();
    this.bindEvents();
    await this.loadInitialData();
  },

  bindEvents() {
    UIService.elements.searchInput.addEventListener('input',
      this.debounce((e) => this.handleSearch(e.target.value), 300)
    );

    UIService.elements.typeFilterMenu.addEventListener('click', (e) => {
      if (e.target.classList.contains('dropdown-item')) {
        e.preventDefault();
        this.handleTypeFilter(e.target);
      }
    });

    UIService.elements.userList.addEventListener('click', (e) => {
      const userBtn = e.target.closest('.user-btn');
      if (userBtn) {
        this.handleUserClick(userBtn);
      }
    });

    UIService.elements.cardsGrid.addEventListener('click', (e) => {
      if (UIService.cardFocusOverlay) {
        return;
      }

      const cardElement = e.target.closest('.pokemon-card');
      if (!cardElement) {
        return;
      }

      this.handleCardClick(cardElement);
    });

    UIService.elements.btnViewOwned.addEventListener('click', () => {
      this.viewUserOwnedCards();
    });

    UIService.elements.btnViewMissing.addEventListener('click', () => {
      this.viewUserMissingCards();
    });

    UIService.elements.btnViewAllHeader.addEventListener('click', () => {
      this.viewAllCards();
    });

    UIService.elements.btnAddUser.addEventListener('click', () => {
      UIService.showCreateUserModal();
    });

    UIService.elements.btnManageCards.addEventListener('click', () => {
      UIService.showManageCardsModal();
    });

    UIService.elements.btnDeleteUsers.addEventListener('click', () => {
      UIService.showDeleteUsersModal(this.currentUsers);
    });

    UIService.elements.btnSortUsers.addEventListener('click', () => {
      this.toggleUserSort();
    });

    UIService.elements.btnCloseUserPopup.addEventListener('click', () => {
      UIService.hideUserModal();
    });

    UIService.elements.btnAddCardDecrease.addEventListener('click', () => {
      this.changeAddCardQuantity(-1);
    });

    UIService.elements.btnAddCardIncrease.addEventListener('click', () => {
      this.changeAddCardQuantity(1);
    });

    UIService.elements.addCardQuantity.addEventListener('input', () => {
      UIService.setAddCardQuantity(UIService.elements.addCardQuantity.value);
    });

    UIService.elements.btnConfirmAddCard.addEventListener('click', () => {
      UIService.showConfirmationModal({
        title: 'Confirm add card',
        message: 'Do you want to add this card to the selected user?',
        confirmText: 'Confirm',
        confirmClass: 'btn-warning',
        cancelMessage: 'Add card cancelled.',
        onConfirm: () => this.addSelectedMissingCardToUser()
      });
    });

    UIService.elements.btnRemoveCardDecrease.addEventListener('click', () => {
      this.changeRemoveCardQuantity(-1);
    });

    UIService.elements.btnRemoveCardIncrease.addEventListener('click', () => {
      this.changeRemoveCardQuantity(1);
    });

    UIService.elements.btnAddMoreCardDecrease.addEventListener('click', () => {
      this.changeAddMoreCardQuantity(-1);
    });

    UIService.elements.btnAddMoreCardIncrease.addEventListener('click', () => {
      this.changeAddMoreCardQuantity(1);
    });

    UIService.elements.addMoreCardQuantity.addEventListener('input', () => {
      UIService.setAddMoreCardQuantity(UIService.elements.addMoreCardQuantity.value);
    });

    UIService.elements.btnConfirmAddMoreCard.addEventListener('click', () => {
      UIService.showConfirmationModal({
        title: 'Confirm add more cards',
        message: 'Do you want to add more copies of this card to the selected user?',
        confirmText: 'Confirm',
        confirmClass: 'btn-warning',
        cancelMessage: 'Add cards cancelled.',
        onConfirm: () => this.addMoreCardsToUser()
      });
    });

    UIService.elements.removeCardQuantity.addEventListener('input', () => {
      const maxQuantity = Number.parseInt(UIService.elements.removeCardQuantity.max || '1', 10);
      UIService.setRemoveCardQuantity(UIService.elements.removeCardQuantity.value, maxQuantity);
    });

    UIService.elements.btnConfirmRemoveCard.addEventListener('click', () => {
      UIService.showConfirmationModal({
        title: 'Confirm remove card',
        message: 'Do you want to remove this card from the selected user?',
        confirmText: 'Confirm',
        confirmClass: 'btn-danger',
        cancelMessage: 'Remove card cancelled.',
        onConfirm: () => this.removeSelectedOwnedCardFromUser()
      });
    });

    UIService.elements.btnConfirmCreateUser.addEventListener('click', () => {
      UIService.showConfirmationModal({
        title: 'Confirm new user',
        message: 'Do you want to create this user with 0 cards?',
        confirmText: 'Confirm',
        confirmClass: 'btn-warning',
        cancelMessage: 'User creation cancelled.',
        onConfirm: () => this.createNewUser()
      });
    });

    UIService.elements.btnConfirmDeleteUsers.addEventListener('click', () => {
      const selectedUserIds = UIService.getSelectedDeleteUserIds();
      if (selectedUserIds.length === 0) {
        UIService.showError('Select at least one user to delete.');
        return;
      }

      const selectedCount = selectedUserIds.length;
      UIService.showConfirmationModal({
        title: 'Confirm delete users',
        message: `Do you want to delete ${selectedCount} selected user${selectedCount === 1 ? '' : 's'}?`,
        confirmText: 'Confirm',
        confirmClass: 'btn-danger',
        cancelMessage: 'Delete users cancelled.',
        onConfirm: () => this.deleteSelectedUsers()
      });
    });

    UIService.elements.btnCreateLibraryCard.addEventListener('click', () => {
      UIService.showConfirmationModal({
        title: 'Confirm create card',
        message: 'Do you want to create this card in the library?',
        confirmText: 'Create',
        confirmClass: 'btn-warning',
        cancelMessage: 'Card creation cancelled.',
        onConfirm: () => this.createLibraryCard()
      });
    });

    UIService.elements.btnDeleteLibraryCard.addEventListener('click', () => {
      const cardId = UIService.getDeleteLibraryCardId();
      if (!cardId) {
        UIService.showError('Card ID is required to delete.');
        return;
      }

      UIService.showConfirmationModal({
        title: 'Confirm delete card',
        message: `Do you want to delete the card "${cardId}" from the library?`,
        confirmText: 'Delete',
        confirmClass: 'btn-danger',
        cancelMessage: 'Card deletion cancelled.',
        onConfirm: () => this.deleteLibraryCard(cardId)
      });
    });

    document.getElementById('addCardModal').addEventListener('hidden.bs.modal', () => {
      this.selectedMissingCard = null;
    });

    document.getElementById('removeCardModal').addEventListener('hidden.bs.modal', () => {
      this.selectedOwnedCard = null;
    });

    document.getElementById('createUserModal').addEventListener('hidden.bs.modal', () => {
      UIService.elements.createUserName.value = '';
    });

    document.getElementById('deleteUserModal').addEventListener('hidden.bs.modal', () => {
      UIService.elements.deleteUserList.innerHTML = '';
    });

    document.getElementById('manageCardsModal').addEventListener('hidden.bs.modal', () => {
      UIService.resetManageCardsForm();
    });

    document.getElementById('confirmationModal').addEventListener('hidden.bs.modal', () => {
      if (!UIService.confirmationWasConfirmed && UIService.confirmationCancelMessage) {
        UIService.showFeedback(UIService.confirmationCancelMessage, 'info');
      }
      UIService.confirmationAction = null;
      UIService.confirmationCancelMessage = '';
      UIService.confirmationWasConfirmed = false;
    });

    document.addEventListener('pointerdown', (e) => {
      if (UIService.cardFocusOverlay) {
        e.preventDefault();
        e.stopPropagation();
        UIService.closeCardFocus();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && UIService.cardFocusOverlay) {
        e.preventDefault();
        e.stopPropagation();
        UIService.closeCardFocus();
      }

      if (e.key === 'Escape' && UIService.elements.userPopup && !UIService.elements.userPopup.classList.contains('d-none')) {
        UIService.hideUserModal();
      }
    }, true);

    UIService.elements.userPopup.addEventListener('click', (e) => {
      if (e.target.classList.contains('user-popup-backdrop')) {
        UIService.hideUserModal();
      }
    });
  },

  async loadInitialData() {
    try {
      UIService.showLoading();
      const [cards, types, users] = await Promise.all([
        ApiService.getCards(),
        ApiService.getCardTypes(),
        ApiService.getUsers()
      ]);

      this.allCards = cards;
      this.currentViewCards = cards;
      UIService.setRenderMode('all');
      UIService.renderCards(cards);
      UIService.renderTypeFilters(types);
      this.currentUsers = users;
      this.renderUsersList();
    } catch (error) {
      console.error('Error loading initial data:', error);
      UIService.showError('Error loading data. Check that the server is running.');
    }
  },

  async refreshUsers() {
    const users = await ApiService.getUsers();
    this.currentUsers = users;
    this.renderUsersList();

    if (this.currentUserId) {
      const activeUserStillExists = users.some(user => user._id === this.currentUserId);
      if (activeUserStillExists) {
        UIService.setActiveUserButton(this.currentUserId);
      } else {
        await this.resetToCatalog();
      }
    }
  },

  handleSearch(searchTerm) {
    this.currentFilters.search = searchTerm.trim().toLowerCase();
    this.applyFiltersAndRender();
  },

  handleTypeFilter(target) {
    document.querySelectorAll('#typeFilterMenu .dropdown-item').forEach(item => {
      item.classList.remove('active');
    });
    target.classList.add('active');

    const selectedType = target.dataset.type;
    this.currentFilters.type = selectedType === 'all' ? 'all' : selectedType;

    this.applyFiltersAndRender();
  },

  async handleUserClick(userBtn) {
    const userId = userBtn.dataset.userId;
    const userName = userBtn.dataset.userName;
    const cardCount = userBtn.querySelector('.user-count').textContent.replace(/[()]/g, '');

    this.currentUserId = userId;
    this.currentUserName = userName;
    this.currentView = 'user-menu';
    UIService.setActiveUserButton(userId);
    UIService.showUserModal(userId, userName, cardCount);
  },

  handleCardClick(cardElement) {
    const cardData = {
      id: cardElement.dataset.cardId,
      name: cardElement.dataset.cardName,
      rarity: cardElement.dataset.cardRarity,
      imageUrl: cardElement.dataset.cardImage,
      count: Number.parseInt(cardElement.dataset.cardCount || '0', 10) || 0
    };

    if (this.currentView === 'missing' && this.currentUserId) {
      this.selectedMissingCard = cardData;
      UIService.showAddCardModal(cardData, this.currentUserName);
      return;
    }

    if (this.currentView === 'owned' && this.currentUserId) {
      this.selectedOwnedCard = cardData;
      UIService.showRemoveCardModal(cardData, this.currentUserName);
      return;
    }

    UIService.openCardFocus(cardData.imageUrl, cardData.name);
  },

  changeAddCardQuantity(delta) {
    const currentQuantity = UIService.getAddCardQuantity();
    UIService.setAddCardQuantity(currentQuantity + delta);
  },

  changeRemoveCardQuantity(delta) {
    const maxQuantity = Number.parseInt(UIService.elements.removeCardQuantity.max || '1', 10);
    const currentQuantity = UIService.getRemoveCardQuantity();
    UIService.setRemoveCardQuantity(currentQuantity + delta, maxQuantity);
  },

  changeAddMoreCardQuantity(delta) {
    const currentQuantity = UIService.getAddMoreCardQuantity();
    UIService.setAddMoreCardQuantity(currentQuantity + delta);
  },

  async addSelectedMissingCardToUser() {
    if (!this.currentUserId || !this.selectedMissingCard) {
      return;
    }

    const quantity = UIService.getAddCardQuantity();
    if (quantity < 1) {
      return;
    }

    try {
      UIService.hideAddCardModal();
      await ApiService.addCardToUser(this.currentUserId, {
        cardId: this.selectedMissingCard.id,
        name: this.selectedMissingCard.name,
        rarity: this.selectedMissingCard.rarity,
        count: quantity
      });

      this.selectedMissingCard = null;
      await this.refreshUsers();
      await this.viewUserMissingCards();
      UIService.showFeedback('Card added successfully.', 'success');
    } catch (error) {
      console.error('Error adding card to user:', error);
      UIService.showError('Error adding the card to the user.');
    }
  },

  async createNewUser() {
    UIService.hideCreateUserModal();

    const nombre = UIService.getCreateUserName();

    if (!nombre) {
      UIService.showError('User name is required.');
      return;
    }

    try {
      await ApiService.createUser({ nombre });
      await this.refreshUsers();
      UIService.showFeedback('User created successfully.', 'success');
    } catch (error) {
      console.error('Error creating user:', error);
      UIService.showError(error.message || 'Error creating user.');
    }
  },

  async deleteSelectedUsers() {
    UIService.hideDeleteUsersModal();

    const selectedUserIds = UIService.getSelectedDeleteUserIds();

    if (selectedUserIds.length === 0) {
      UIService.showError('Select at least one user to delete.');
      return;
    }

    try {
      await ApiService.deleteUsers(selectedUserIds);
      await this.refreshUsers();

      if (selectedUserIds.includes(this.currentUserId)) {
        await this.resetToCatalog();
      }

      UIService.showFeedback(`Deleted ${selectedUserIds.length} user${selectedUserIds.length === 1 ? '' : 's'} successfully.`, 'success');
    } catch (error) {
      console.error('Error deleting users:', error);
      UIService.showError(error.message || 'Error deleting users.');
    }
  },

  async createLibraryCard() {
    const raw = UIService.getCreateCardRawData();
    const cardId = this.normalizeText(raw.id);
    const name = this.normalizeText(raw.name);

    if (!cardId || !name) {
      UIService.showError('Card ID and name are required.');
      return;
    }

    try {
      const payload = this.buildCardPayload(raw);
      await ApiService.createCard(payload);
      await this.refreshCardsAndTypes();
      UIService.resetManageCardsForm();
      UIService.showFeedback('Card created successfully.', 'success');
    } catch (error) {
      console.error('Error creating card:', error);
      UIService.showError(error.message || 'Error creating card.');
    }
  },

  async deleteLibraryCard(cardId) {
    try {
      await ApiService.deleteCard(cardId);
      await this.refreshUsers();
      await this.refreshCardsAndTypes();
      UIService.resetManageCardsForm();
      UIService.showFeedback('Card deleted successfully.', 'success');
    } catch (error) {
      console.error('Error deleting card:', error);
      UIService.showError(error.message || 'Error deleting card.');
    }
  },

  toggleUserSort() {
    this.currentUserSort = this.currentUserSort === 'name' ? 'cards' : 'name';
    this.renderUsersList();
  },

  renderUsersList() {
    const sortedUsers = [...this.currentUsers].sort((left, right) => {
      if (this.currentUserSort === 'cards') {
        const leftCount = left.cantidadDeCartas || 0;
        const rightCount = right.cantidadDeCartas || 0;
        if (leftCount !== rightCount) {
          return rightCount - leftCount;
        }
      }

      return String(left.nombre || '').localeCompare(String(right.nombre || ''), 'es', { sensitivity: 'base' });
    });

    UIService.renderUsers(sortedUsers);
    UIService.setUserSortButton(this.currentUserSort);

    if (this.currentUserId) {
      UIService.setActiveUserButton(this.currentUserId);
    }
  },

  async removeSelectedOwnedCardFromUser() {
    if (!this.currentUserId || !this.selectedOwnedCard) {
      return;
    }

    const quantity = UIService.getRemoveCardQuantity();
    const ownedCount = this.selectedOwnedCard.count || 0;

    if (quantity < 1 || quantity > ownedCount) {
      UIService.showError('The quantity to remove cannot exceed the cards owned by the user.');
      return;
    }

    try {
      UIService.hideRemoveCardModal();
      await ApiService.removeCardFromUser(this.currentUserId, {
        cardId: this.selectedOwnedCard.id,
        count: quantity
      });

      this.selectedOwnedCard = null;
      await this.refreshUsers();
      await this.viewUserOwnedCards();
      UIService.showFeedback('Card removed successfully.', 'success');
    } catch (error) {
      console.error('Error removing card from user:', error);
      UIService.showError('Error removing the card from the user.');
    }
  },

  async addMoreCardsToUser() {
    if (!this.currentUserId || !this.selectedOwnedCard) {
      return;
    }

    const quantity = UIService.getAddMoreCardQuantity();
    if (quantity < 1) {
      return;
    }

    try {
      UIService.hideRemoveCardModal();
      await ApiService.addCardToUser(this.currentUserId, {
        cardId: this.selectedOwnedCard.id,
        name: this.selectedOwnedCard.name,
        rarity: this.selectedOwnedCard.rarity,
        count: quantity
      });

      this.selectedOwnedCard = null;
      await this.refreshUsers();
      await this.viewUserOwnedCards();
      UIService.showFeedback('Cards added successfully.', 'success');
    } catch (error) {
      console.error('Error adding cards to user:', error);
      UIService.showError('Error adding cards to the user.');
    }
  },

  async viewUserOwnedCards() {
    if (!this.currentUserId) return;

    UIService.hideUserModal();
    UIService.showLoading();
    this.currentView = 'owned';

    try {
      const cards = await ApiService.getUserOwnedCards(this.currentUserId);
      this.currentViewCards = cards;
      UIService.setRenderMode('owned');
      UIService.renderCards(cards);
      UIService.updatePageTitle('');
    } catch (error) {
      console.error('Error loading owned cards:', error);
      UIService.showError('Error loading user cards.');
    }
  },

  async viewUserMissingCards() {
    if (!this.currentUserId) return;

    UIService.hideUserModal();
    UIService.showLoading();
    this.currentView = 'missing';

    try {
      const cards = await ApiService.getUserMissingCards(this.currentUserId);
      this.currentViewCards = cards;
      UIService.setRenderMode('missing');
      UIService.renderCards(cards);
      UIService.updatePageTitle('');
    } catch (error) {
      console.error('Error loading missing cards:', error);
      UIService.showError('Error loading missing cards.');
    }
  },

  async viewAllCards() {
    UIService.hideUserModal();
    UIService.showLoading();
    this.currentView = 'all';
    this.currentUserId = null;
    this.currentUserName = '';
    this.selectedMissingCard = null;
    this.selectedOwnedCard = null;
    UIService.clearActiveUserButton();
    UIService.setRenderMode('all');

    try {
      const cards = await ApiService.getCards();
      this.allCards = cards;
      this.currentViewCards = cards;
      UIService.renderCards(cards);
      UIService.updatePageTitle('');
    } catch (error) {
      console.error('Error loading all cards:', error);
      UIService.showError('Error loading cards.');
    }
  },

  async refreshCardsAndTypes() {
    try {
      const [cards, types] = await Promise.all([
        ApiService.getCards(),
        ApiService.getCardTypes()
      ]);

      this.allCards = cards;
      UIService.renderTypeFilters(types);

      if (this.currentView === 'owned') {
        await this.viewUserOwnedCards();
        return;
      }

      if (this.currentView === 'missing') {
        await this.viewUserMissingCards();
        return;
      }

      this.currentViewCards = cards;
      UIService.setRenderMode('all');
      this.applyFiltersAndRender();
    } catch (error) {
      console.error('Error refreshing cards:', error);
      UIService.showError('Error refreshing cards.');
    }
  },

  applyFiltersAndRender() {
    const cardsToUse = this.currentView === 'all' ? this.allCards : this.currentViewCards;
    let filteredCards = [...cardsToUse];

    if (this.currentFilters.type !== 'all') {
      if (this.currentFilters.type === 'no-type') {
        filteredCards = filteredCards.filter(card => !(card.types && card.types.length > 0));
      } else {
        filteredCards = filteredCards.filter(card => {
          const cardTypes = card.types || [];
          return cardTypes.some(t => t.toLowerCase() === this.currentFilters.type.toLowerCase());
        });
      }
    }

    if (this.currentFilters.search) {
      filteredCards = filteredCards.filter(card =>
        card.name.toLowerCase().includes(this.currentFilters.search)
      );
    }

    UIService.setRenderMode(this.currentView === 'missing' ? 'missing' : this.currentView === 'owned' ? 'owned' : 'all');
    UIService.renderCards(filteredCards);
  },

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  normalizeText(value) {
    const normalized = String(value || '').trim();
    return normalized.length > 0 ? normalized : '';
  },

  parseCommaList(value) {
    return String(value || '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);
  },

  parseNumberList(value) {
    return this.parseCommaList(value)
      .map(item => Number.parseInt(item, 10))
      .filter(item => !Number.isNaN(item));
  },

  parseJsonArray(value, label) {
    const raw = String(value || '').trim();
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error(`${label} must be a JSON array`);
      }
      return parsed;
    } catch (error) {
      throw new Error(`Invalid JSON for ${label}.`);
    }
  },

  buildCardPayload(raw) {
    const payload = {
      id: this.normalizeText(raw.id),
      name: this.normalizeText(raw.name)
    };

    const types = this.parseCommaList(raw.types);
    if (types.length > 0) {
      payload.types = types;
    }

    const subtypes = this.parseCommaList(raw.subtypes);
    if (subtypes.length > 0) {
      payload.subtypes = subtypes;
    }

    const evolvesTo = this.parseCommaList(raw.evolvesTo);
    if (evolvesTo.length > 0) {
      payload.evolvesTo = evolvesTo;
    }

    const retreatCost = this.parseCommaList(raw.retreatCost);
    if (retreatCost.length > 0) {
      payload.retreatCost = retreatCost;
    }

    const pokedexNumbers = this.parseNumberList(raw.nationalPokedexNumbers);
    if (pokedexNumbers.length > 0) {
      payload.nationalPokedexNumbers = pokedexNumbers;
    }

    const convertedRetreatCost = Number.parseInt(raw.convertedRetreatCost, 10);
    if (!Number.isNaN(convertedRetreatCost)) {
      payload.convertedRetreatCost = convertedRetreatCost;
    }

    const rules = String(raw.rules || '')
      .split('\n')
      .map(rule => rule.trim())
      .filter(Boolean);
    if (rules.length > 0) {
      payload.rules = rules;
    }

    const attacks = this.parseJsonArray(raw.attacks, 'attacks');
    if (attacks.length > 0) {
      payload.attacks = attacks;
    }

    const weaknesses = this.parseJsonArray(raw.weaknesses, 'weaknesses');
    if (weaknesses.length > 0) {
      payload.weaknesses = weaknesses;
    }

    const resistances = this.parseJsonArray(raw.resistances, 'resistances');
    if (resistances.length > 0) {
      payload.resistances = resistances;
    }

    const imagesSmall = this.normalizeText(raw.imagesSmall);
    const imagesLarge = this.normalizeText(raw.imagesLarge);
    if (imagesSmall || imagesLarge) {
      payload.images = {
        small: imagesSmall,
        large: imagesLarge
      };
    }

    const legalitiesExpanded = this.normalizeText(raw.legalitiesExpanded);
    const legalitiesStandard = this.normalizeText(raw.legalitiesStandard);
    const legalitiesUnlimited = this.normalizeText(raw.legalitiesUnlimited);
    if (legalitiesExpanded || legalitiesStandard || legalitiesUnlimited) {
      payload.legalities = {
        expanded: legalitiesExpanded,
        standard: legalitiesStandard,
        unlimited: legalitiesUnlimited
      };
    }

    const optionalFields = {
      hp: this.normalizeText(raw.hp),
      rarity: this.normalizeText(raw.rarity),
      supertype: this.normalizeText(raw.supertype),
      number: this.normalizeText(raw.number),
      artist: this.normalizeText(raw.artist),
      level: this.normalizeText(raw.level),
      flavorText: this.normalizeText(raw.flavorText),
      evolvesFrom: this.normalizeText(raw.evolvesFrom)
    };

    Object.entries(optionalFields).forEach(([key, value]) => {
      if (value) {
        payload[key] = value;
      }
    });

    return payload;
  },

  async resetToCatalog() {
    this.currentView = 'all';
    this.currentUserId = null;
    this.currentUserName = '';
    this.selectedMissingCard = null;
    this.selectedOwnedCard = null;
    UIService.clearActiveUserButton();
    UIService.updatePageTitle('');
    UIService.setRenderMode('all');
    UIService.renderCards(this.allCards);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
