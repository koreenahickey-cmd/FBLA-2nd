// renderer.js - front-end logic for Venice Local
// Handles authentication, seeding data, rendering lists, detail modal, favorites, and CRUD for owners.

// ----- Data helpers -----
const STORAGE_KEYS = {
  users: 'veniceUsers',
  businesses: 'veniceBusinesses',
  favorites: 'veniceFavorites',
  session: 'veniceSessionUser',
};

let currentUser = null;
let editingBusinessId = null;

function loadLocal(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Seed initial users/businesses
function seedData() {
  const users = loadLocal(STORAGE_KEYS.users, null);
  if (!users) {
    const demoUsers = [
      { id: 'u1', name: 'Demo Patron', username: 'patron', password: 'password', role: 'patron' },
      { id: 'u2', name: 'Demo Owner', username: 'owner', password: 'password', role: 'owner' },
    ];
    saveLocal(STORAGE_KEYS.users, demoUsers);
  }

  const businesses = loadLocal(STORAGE_KEYS.businesses, null);
  if (!businesses) {
    const seed = [
      {
        id: 'b1',
        name: 'Gulf Breeze Café',
        category: 'Food',
        address: '210 Miami Ave W, Venice, FL',
        shortDescription: 'Cozy café with coastal vibes and homemade pastries.',
        description: 'A family-run café in downtown Venice serving local roast coffee, sandwiches, and pastries.',
        hours: 'Daily 7am - 3pm',
        specialDeals: 'Free refill Fridays and 10% off for locals.',
        reviews: [
          { user: 'Kayla', rating: 5, text: 'Love the Key lime scones!', date: '2024-11-02' },
          { user: 'Marco', rating: 4, text: 'Great patio seating.', date: '2024-12-15' },
        ],
        averageRating: 4.5,
        ownerUserId: 'u2',
      },
      {
        id: 'b2',
        name: 'Venice Beach Pizza',
        category: 'Food',
        address: '125 Tampa Ave E, Venice, FL',
        shortDescription: 'Thin-crust pies and sunset slices near Centennial Park.',
        description: 'Local pizzeria known for fresh dough, creative toppings, and sunset specials.',
        hours: 'Mon-Sat 11am - 9pm',
        specialDeals: 'Buy one get one slice from 3-5pm.',
        reviews: [
          { user: 'Sam', rating: 5, text: 'Best margherita in town.', date: '2025-01-08' },
          { user: 'Lena', rating: 3, text: 'Good but can be busy.', date: '2025-02-14' },
        ],
        averageRating: 4,
        ownerUserId: 'u2',
      },
      {
        id: 'b3',
        name: 'Sunset Boutique',
        category: 'Retail',
        address: '238 W Venice Ave, Venice, FL',
        shortDescription: 'Beach-inspired fashion and artisan gifts.',
        description: 'Curated apparel, jewelry, and decor from local Florida makers.',
        hours: 'Daily 10am - 6pm',
        specialDeals: 'Locals get a free tote with $50 purchase.',
        reviews: [
          { user: 'Jess', rating: 5, text: 'Adorable coastal dresses.', date: '2024-10-03' },
        ],
        averageRating: 5,
        ownerUserId: 'u2',
      },
      {
        id: 'b4',
        name: 'Harbor Wellness Spa',
        category: 'Services',
        address: '301 W Venice Ave, Venice, FL',
        shortDescription: 'Relaxing massages and skincare near the theater.',
        description: 'Day spa offering massages, facials, and aromatherapy tailored for locals.',
        hours: 'Tue-Sun 9am - 7pm',
        specialDeals: 'Mid-week calm: 15% off Wednesday appointments.',
        reviews: [],
        averageRating: 0,
        ownerUserId: 'u2',
      },
      {
        id: 'b5',
        name: 'Caspersen Crafts Co.',
        category: 'Arts',
        address: '140 Miami Ave E, Venice, FL',
        shortDescription: 'Workshops and handmade coastal art.',
        description: 'Community art studio hosting shell art, pottery, and watercolor sessions.',
        hours: 'Thu-Sun 11am - 7pm',
        specialDeals: 'First workshop 20% off for Venice residents.',
        reviews: [
          { user: 'Ava', rating: 4, text: 'Fun pottery night!', date: '2025-03-01' },
          { user: 'Noah', rating: 5, text: 'Great instructors.', date: '2025-03-11' },
        ],
        averageRating: 4.5,
        ownerUserId: 'u2',
      },
    ];
    saveLocal(STORAGE_KEYS.businesses, seed);
  }

  const favorites = loadLocal(STORAGE_KEYS.favorites, null);
  if (!favorites) saveLocal(STORAGE_KEYS.favorites, {});
}

// ----- Authentication -----
function setSession(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ id: user.id }));
  } else {
    localStorage.removeItem(STORAGE_KEYS.session);
  }
}

function loadSession() {
  const session = loadLocal(STORAGE_KEYS.session, null);
  if (!session) return;
  const users = loadLocal(STORAGE_KEYS.users, []);
  const found = users.find((u) => u.id === session.id);
  if (found) currentUser = found;
}

function handleSignup() {
  const name = document.getElementById('signup-name').value.trim();
  const username = document.getElementById('signup-username').value.trim();
  const password = document.getElementById('signup-password').value.trim();
  const role = document.getElementById('signup-role').value;
  const human = document.getElementById('signup-human').checked;
  const captcha = document.getElementById('signup-captcha').value.trim();
  const errorEl = document.getElementById('signup-error');
  errorEl.textContent = '';

  if (!name || !username || !password) {
    errorEl.textContent = 'Please fill in all required fields.';
    return;
  }
  if (!human || captcha.toUpperCase() !== 'VENICE') {
    errorEl.textContent = 'Verification failed. Confirm you are human.';
    return;
  }

  const users = loadLocal(STORAGE_KEYS.users, []);
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    errorEl.textContent = 'Username already exists.';
    return;
  }

  const newUser = {
    id: `u${Date.now()}`,
    name,
    username,
    password,
    role,
  };
  users.push(newUser);
  saveLocal(STORAGE_KEYS.users, users);
  setSession(newUser);
  showApp();
}

function handleSignin() {
  const username = document.getElementById('signin-username').value.trim();
  const password = document.getElementById('signin-password').value.trim();
  const captcha = document.getElementById('signin-captcha').value.trim();
  const errorEl = document.getElementById('signin-error');
  errorEl.textContent = '';

  if (captcha !== '7') {
    errorEl.textContent = 'Verification failed. 4 + 3 = 7.';
    return;
  }

  const users = loadLocal(STORAGE_KEYS.users, []);
  const user = users.find(
    (u) => (u.username.toLowerCase() === username.toLowerCase()) && u.password === password
  );
  if (!user) {
    errorEl.textContent = 'Invalid credentials.';
    return;
  }
  setSession(user);
  showApp();
}

function logout() {
  setSession(null);
  currentUser = null;
  editingBusinessId = null;
  document.getElementById('app-screen').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  document.querySelectorAll('.form-block').forEach((el) => el.classList.add('hidden'));
  clearAuthFields();
}

function clearAuthFields() {
  ['signin-username', 'signin-password', 'signin-captcha', 'signup-name', 'signup-username', 'signup-password', 'signup-captcha'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['signup-human'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.checked = false;
  });
  document.getElementById('signin-error').textContent = '';
  document.getElementById('signup-error').textContent = '';
}

// ----- Rendering helpers -----
function showApp() {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-screen').classList.remove('hidden');
  updateNavForRole();
  switchTab('list');
  renderBusinesses();
  renderProfile();
  renderFavorites();
}

function updateNavForRole() {
  const addBtn = document.getElementById('add-business-btn');
  if (currentUser && currentUser.role === 'owner') {
    addBtn.classList.remove('hidden');
  } else {
    addBtn.classList.add('hidden');
  }
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach((tab) => tab.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach((btn) => btn.classList.remove('active'));
  const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');
  document.getElementById(`${tabName}-view`).classList.remove('hidden');
}

function renderBusinesses() {
  const listEl = document.getElementById('business-list');
  const emptyEl = document.getElementById('list-empty');
  listEl.innerHTML = '';
  const search = document.getElementById('search-input').value.toLowerCase();
  const category = document.getElementById('category-filter').value;
  const sort = document.getElementById('sort-filter').value;

  let businesses = loadLocal(STORAGE_KEYS.businesses, []);
  if (search) {
    businesses = businesses.filter((b) =>
      b.name.toLowerCase().includes(search) || b.shortDescription.toLowerCase().includes(search)
    );
  }
  if (category !== 'all') {
    businesses = businesses.filter((b) => b.category === category);
  }

  // Sorting logic
  businesses.sort((a, b) => {
    if (sort === 'rating') return (b.averageRating || 0) - (a.averageRating || 0);
    if (sort === 'reviews') return (b.reviews?.length || 0) - (a.reviews?.length || 0);
    if (sort === 'alpha') return a.name.localeCompare(b.name);
    return 0;
  });

  if (!businesses.length) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  businesses.forEach((biz) => {
    const card = document.createElement('div');
    card.className = 'card biz-card';
    card.innerHTML = `
      <div class="biz-header">
        <div>
          <h3>${biz.name}</h3>
          <p class="muted">${biz.category}</p>
        </div>
        <div class="rating">⭐ ${biz.averageRating ? biz.averageRating.toFixed(1) : 'No reviews'}</div>
      </div>
      <p>${biz.shortDescription}</p>
      <div class="biz-footer">
        <span class="badge">${biz.category}</span>
        ${biz.specialDeals ? '<span class="deal">Deal</span>' : ''}
        <button class="btn-sm" data-view="${biz.id}">View</button>
        ${canFavorite() ? `<button class="btn-sm ghost" data-fav="${biz.id}">${isFavorite(biz.id) ? '★ Saved' : '♡ Save'}</button>` : ''}
        ${canEditBusiness(biz) ? `<button class="btn-sm" data-edit="${biz.id}">Edit</button>` : ''}
      </div>
    `;
    listEl.appendChild(card);
  });
}

function renderFavorites() {
  const listEl = document.getElementById('favorites-list');
  const emptyEl = document.getElementById('favorites-empty');
  listEl.innerHTML = '';
  if (!currentUser) {
    emptyEl.textContent = 'Login to save favorites.';
    return;
  }
  const favorites = loadLocal(STORAGE_KEYS.favorites, {});
  const ids = favorites[currentUser.id] || [];
  const businesses = loadLocal(STORAGE_KEYS.businesses, []);
  const favBusinesses = businesses.filter((b) => ids.includes(b.id));
  if (!favBusinesses.length) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  favBusinesses.forEach((biz) => {
    const card = document.createElement('div');
    card.className = 'card biz-card';
    card.innerHTML = `
      <div class="biz-header">
        <div>
          <h3>${biz.name}</h3>
          <p class="muted">${biz.category}</p>
        </div>
        <div class="rating">⭐ ${biz.averageRating ? biz.averageRating.toFixed(1) : 'No reviews'}</div>
      </div>
      <p>${biz.shortDescription}</p>
      <div class="biz-footer">
        <span class="badge">${biz.category}</span>
        ${biz.specialDeals ? '<span class="deal">Deal</span>' : ''}
        <button class="btn-sm" data-view="${biz.id}">View</button>
        <button class="btn-sm ghost" data-fav="${biz.id}">Remove</button>
      </div>
    `;
    listEl.appendChild(card);
  });
}

function renderProfile() {
  const profile = document.getElementById('profile-details');
  if (!currentUser) {
    profile.innerHTML = '<p>Please login.</p>';
    return;
  }
  profile.innerHTML = `
    <p><strong>Name:</strong> ${currentUser.name}</p>
    <p><strong>Username:</strong> ${currentUser.username}</p>
    <p><strong>Role:</strong> ${currentUser.role === 'owner' ? 'Business Owner' : 'Local Patron'}</p>
    <p class="muted">You can logout anytime using the navigation.</p>
  `;
}

// ----- Favorites helpers -----
function canFavorite() {
  return currentUser && currentUser.role !== 'guest';
}

function isFavorite(bizId) {
  if (!currentUser) return false;
  const favorites = loadLocal(STORAGE_KEYS.favorites, {});
  const ids = favorites[currentUser.id] || [];
  return ids.includes(bizId);
}

function toggleFavorite(bizId) {
  if (!currentUser) return;
  const favorites = loadLocal(STORAGE_KEYS.favorites, {});
  const ids = favorites[currentUser.id] || [];
  if (ids.includes(bizId)) {
    favorites[currentUser.id] = ids.filter((id) => id !== bizId);
  } else {
    ids.push(bizId);
    favorites[currentUser.id] = ids;
  }
  saveLocal(STORAGE_KEYS.favorites, favorites);
  renderBusinesses();
  renderFavorites();
}

// ----- Business add/edit -----
function clearBusinessForm() {
  ['biz-name', 'biz-address', 'biz-description', 'biz-hours', 'biz-deals'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('biz-category').value = 'Food';
  document.getElementById('biz-error').textContent = '';
  editingBusinessId = null;
  document.getElementById('business-form-title').textContent = 'Add My Business';
}

function canEditBusiness(biz) {
  return currentUser && currentUser.role === 'owner' && biz.ownerUserId === currentUser.id;
}

function populateBusinessForm(biz) {
  document.getElementById('biz-name').value = biz.name;
  document.getElementById('biz-category').value = biz.category;
  document.getElementById('biz-address').value = biz.address;
  document.getElementById('biz-description').value = biz.description;
  document.getElementById('biz-hours').value = biz.hours;
  document.getElementById('biz-deals').value = biz.specialDeals;
  editingBusinessId = biz.id;
  document.getElementById('business-form-title').textContent = 'Edit Business';
  switchTab('add-business');
}

function handleBusinessSave() {
  if (!currentUser || currentUser.role !== 'owner') {
    document.getElementById('biz-error').textContent = 'Only business owners can add or edit listings.';
    return;
  }
  const name = document.getElementById('biz-name').value.trim();
  const category = document.getElementById('biz-category').value;
  const address = document.getElementById('biz-address').value.trim();
  const description = document.getElementById('biz-description').value.trim();
  const hours = document.getElementById('biz-hours').value.trim();
  const deals = document.getElementById('biz-deals').value.trim();
  const errorEl = document.getElementById('biz-error');
  errorEl.textContent = '';

  if (!name || !category || !address || !description || !hours) {
    errorEl.textContent = 'All fields except deals are required.';
    return;
  }
  if (!address.toLowerCase().includes('venice')) {
    errorEl.textContent = 'Address must be in downtown Venice, FL.';
    return;
  }

  const businesses = loadLocal(STORAGE_KEYS.businesses, []);
  if (editingBusinessId) {
    const idx = businesses.findIndex((b) => b.id === editingBusinessId);
    if (idx !== -1) {
      businesses[idx] = {
        ...businesses[idx],
        name,
        category,
        address,
        description,
        shortDescription: description.slice(0, 80) + (description.length > 80 ? '...' : ''),
        hours,
        specialDeals: deals,
      };
    }
  } else {
    businesses.push({
      id: `b${Date.now()}`,
      name,
      category,
      address,
      description,
      shortDescription: description.slice(0, 80) + (description.length > 80 ? '...' : ''),
      hours,
      specialDeals: deals,
      reviews: [],
      averageRating: 0,
      ownerUserId: currentUser.id,
    });
  }
  saveLocal(STORAGE_KEYS.businesses, businesses);
  clearBusinessForm();
  renderBusinesses();
  switchTab('list');
}

// ----- Business detail -----
function openDetail(bizId) {
  const businesses = loadLocal(STORAGE_KEYS.businesses, []);
  const biz = businesses.find((b) => b.id === bizId);
  if (!biz) return;
  const modal = document.getElementById('detail-modal');
  const body = document.getElementById('detail-body');
  const canReview = currentUser && currentUser.role !== 'guest';

  const reviewsMarkup = (biz.reviews && biz.reviews.length)
    ? biz.reviews.map((r) => `<li><strong>${r.user}</strong> - ⭐ ${r.rating} <span class="muted">${r.date}</span><br/>${r.text}</li>`).join('')
    : '<li class="muted">Be the first to review this business!</li>';

  body.innerHTML = `
    <h2>${biz.name}</h2>
    <p class="muted">${biz.category} • ${biz.address}</p>
    <p>${biz.description}</p>
    <p><strong>Hours:</strong> ${biz.hours}</p>
    <div class="deal-box">${biz.specialDeals || 'No current deals.'}</div>
    <p class="rating-large">Average Rating: ${biz.averageRating ? biz.averageRating.toFixed(1) : 'No reviews yet'}</p>
    <h3>Reviews</h3>
    <ul class="reviews">${reviewsMarkup}</ul>
    ${canReview ? `
      <div class="card review-form">
        <h4>Leave a Review</h4>
        <label>Star Rating (1-5)</label>
        <input type="number" id="review-rating" min="1" max="5" />
        <label>Comment</label>
        <textarea id="review-text"></textarea>
        <label>Type the word "LOCAL" to confirm you are human</label>
        <input type="text" id="review-captcha" />
        <div class="input-group error" id="review-error"></div>
        <button class="btn" data-submit-review="${biz.id}">Submit Review</button>
      </div>
    ` : '<p class="muted">Login to leave a review.</p>'}
  `;

  modal.classList.remove('hidden');
}

function closeDetail() {
  document.getElementById('detail-modal').classList.add('hidden');
  document.getElementById('detail-body').innerHTML = '';
}

function handleReviewSubmit(bizId) {
  const rating = parseInt(document.getElementById('review-rating').value, 10);
  const text = document.getElementById('review-text').value.trim();
  const captcha = document.getElementById('review-captcha').value.trim();
  const errorEl = document.getElementById('review-error');
  errorEl.textContent = '';

  if (!rating || rating < 1 || rating > 5) {
    errorEl.textContent = 'Rating must be between 1 and 5.';
    return;
  }
  if (!text) {
    errorEl.textContent = 'Please enter a comment.';
    return;
  }
  if (captcha.toUpperCase() !== 'LOCAL') {
    errorEl.textContent = 'Verification failed. Type LOCAL to submit.';
    return;
  }

  const businesses = loadLocal(STORAGE_KEYS.businesses, []);
  const idx = businesses.findIndex((b) => b.id === bizId);
  if (idx === -1) return;
  const today = new Date().toISOString().split('T')[0];
  businesses[idx].reviews = businesses[idx].reviews || [];
  businesses[idx].reviews.push({ user: currentUser.name, rating, text, date: today });
  const sum = businesses[idx].reviews.reduce((acc, r) => acc + r.rating, 0);
  businesses[idx].averageRating = sum / businesses[idx].reviews.length;
  saveLocal(STORAGE_KEYS.businesses, businesses);
  openDetail(bizId);
  renderBusinesses();
  renderFavorites();
}

// ----- Event bindings -----
function bindAuth() {
  document.getElementById('show-signin').addEventListener('click', () => {
    document.getElementById('signin-form').classList.remove('hidden');
    document.getElementById('signup-form').classList.add('hidden');
  });
  document.getElementById('show-signup').addEventListener('click', () => {
    document.getElementById('signup-form').classList.remove('hidden');
    document.getElementById('signin-form').classList.add('hidden');
  });
  document.getElementById('continue-guest').addEventListener('click', () => {
    currentUser = { id: 'guest', name: 'Guest', role: 'guest', username: 'guest' };
    showApp();
  });
  document.getElementById('signin-submit').addEventListener('click', handleSignin);
  document.getElementById('signup-submit').addEventListener('click', handleSignup);
}

function bindNavigation() {
  document.querySelectorAll('.nav-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTab(tab);
      if (tab === 'favorites') renderFavorites();
      if (tab === 'profile') renderProfile();
    });
  });
  document.getElementById('logout-btn').addEventListener('click', logout);
  document.getElementById('add-business-btn').addEventListener('click', () => {
    clearBusinessForm();
    switchTab('add-business');
  });
  document.getElementById('biz-submit').addEventListener('click', handleBusinessSave);
}

function bindFilters() {
  ['search-input', 'category-filter', 'sort-filter'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderBusinesses);
  });
}

function bindListActions() {
  document.getElementById('business-list').addEventListener('click', (e) => {
    if (e.target.dataset.view) {
      openDetail(e.target.dataset.view);
    }
    if (e.target.dataset.fav) {
      toggleFavorite(e.target.dataset.fav);
    }
    if (e.target.dataset.edit) {
      const businesses = loadLocal(STORAGE_KEYS.businesses, []);
      const biz = businesses.find((b) => b.id === e.target.dataset.edit);
      if (biz && canEditBusiness(biz)) {
        populateBusinessForm(biz);
      }
    }
  });

  document.getElementById('favorites-list').addEventListener('click', (e) => {
    if (e.target.dataset.view) openDetail(e.target.dataset.view);
    if (e.target.dataset.fav) toggleFavorite(e.target.dataset.fav);
  });

  document.getElementById('detail-body').addEventListener('click', (e) => {
    if (e.target.dataset.submitReview) handleReviewSubmit(e.target.dataset.submitReview);
  });

  document.getElementById('detail-close').addEventListener('click', closeDetail);
  document.getElementById('detail-modal').addEventListener('click', (e) => {
    if (e.target.id === 'detail-modal') closeDetail();
  });
}

// ----- Init -----
function init() {
  seedData();
  loadSession();
  bindAuth();
  bindNavigation();
  bindFilters();
  bindListActions();

  if (currentUser) {
    showApp();
  }
}

document.addEventListener('DOMContentLoaded', init);
