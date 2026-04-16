const API_BASE = 'http://localhost:3000/api';

const ApiService = {
  async getCards(params = {}) {
    const queryParams = new URLSearchParams(params);
    const response = await fetch(`${API_BASE}/cards?${queryParams}`);
    if (!response.ok) throw new Error('Error loading cards');
    return response.json();
  },

  async getCardTypes() {
    const response = await fetch(`${API_BASE}/cards/types/list`);
    if (!response.ok) throw new Error('Error loading types');
    return response.json();
  },

  async createCard(cardData) {
    const response = await fetch(`${API_BASE}/cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(cardData)
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Error creating card');
    }

    return response.json();
  },

  async deleteCard(cardId) {
    const response = await fetch(`${API_BASE}/cards/${encodeURIComponent(cardId)}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Error deleting card');
    }

    return response.json();
  },

  async getUsers() {
    const response = await fetch(`${API_BASE}/users`);
    if (!response.ok) throw new Error('Error loading users');
    return response.json();
  },

  async createUser(userData) {
    const response = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Error creating user');
    }

    return response.json();
  },

  async deleteUsers(userIds) {
    const response = await fetch(`${API_BASE}/users/delete-many`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userIds })
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Error deleting users');
    }

    return response.json();
  },

  async getUser(userId) {
    const response = await fetch(`${API_BASE}/users/${userId}`);
    if (!response.ok) throw new Error('Error loading user');
    return response.json();
  },

  async getUserOwnedCards(userId) {
    const response = await fetch(`${API_BASE}/users/${userId}/owned`);
    if (!response.ok) throw new Error('Error loading the user cards');
    return response.json();
  },

  async getUserMissingCards(userId) {
    const response = await fetch(`${API_BASE}/users/${userId}/missing`);
    if (!response.ok) throw new Error('Error loading missing cards');
    return response.json();
  },

  async addCardToUser(userId, cardData) {
    const response = await fetch(`${API_BASE}/users/${userId}/cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(cardData)
    });

    if (!response.ok) throw new Error('Error adding card to user');
    return response.json();
  },

  async removeCardFromUser(userId, cardData) {
    const response = await fetch(`${API_BASE}/users/${userId}/cards/remove`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(cardData)
    });

    if (!response.ok) throw new Error('Error removing card from user');
    return response.json();
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ApiService;
}
