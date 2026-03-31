const App = {
  currentView: 'all',
  currentUserId: null,
  currentFilters: {
    type: 'all',
    search: ''
  },
  allCards: [],
  currentViewCards: [],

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

      const imageUrl = cardElement.querySelector('.card-img-top')?.src;
      const altText = cardElement.querySelector('.card-title')?.textContent || 'Card image';
      if (!imageUrl) {
        return;
      }

      UIService.openCardFocus(imageUrl, altText);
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

    document.addEventListener('click', (e) => {
      if (UIService.cardFocusOverlay) {
        e.preventDefault();
        e.stopPropagation();
        UIService.closeCardFocus();
        return;
      }

      if (!e.target.closest('.user-btn') && !e.target.closest('.user-list') && !e.target.closest('.modal')) {
        UIService.clearActiveUserButton();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        UIService.closeCardFocus();
      }
    }, true);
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
      UIService.renderCards(cards);
      UIService.renderTypeFilters(types);
      UIService.renderUsers(users);
    } catch (error) {
      console.error('Error loading initial data:', error);
      UIService.showError('Error loading data. Check that the server is running.');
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
    this.currentView = 'user-menu';
    UIService.setActiveUserButton(userId);
    
    UIService.showUserModal(userId, userName, cardCount);
  },

  async viewUserOwnedCards() {
    if (!this.currentUserId) return;

    UIService.hideUserModal();
    UIService.showLoading();
    this.currentView = 'owned';

    try {
      const cards = await ApiService.getUserOwnedCards(this.currentUserId);
      this.currentViewCards = cards;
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
    UIService.clearActiveUserButton();
    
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
    let cardsToUse = this.currentView === 'all' ? this.allCards : this.currentViewCards;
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
    UIService.clearActiveUserButton();
    UIService.updatePageTitle('');
    UIService.renderCards(this.allCards);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
