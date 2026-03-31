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
