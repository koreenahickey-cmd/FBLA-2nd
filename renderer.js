// renderer.js - Front-end logic for Venice Local
// Handles authentication, seeding data, business rendering, reviews, and favorites using localStorage.

// ---------- Data helpers ----------
const storageKeys = {
  users: 'venice_users',
  businesses: 'venice_businesses',
  favorites: 'venice_favorites',
  seeded: 'venice_seeded',
  session: 'venice_session'
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('Read error', key, e);
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- Seed data ----------
function seedDataIfNeeded() {
  if (localStorage.getItem(storageKeys.seeded)) return;

  const users = [
    { id: 'u1', name: 'Sofia Owner', email: 'sofia@canalcoffee.com', password: 'pass123', role: 'owner' },
    { id: 'u2', name: 'Marco Patron', email: 'marco@example.com', password: 'pass123', role: 'patron' }
  ];

  const businesses = [
    {
      id: 'b1',
      name: 'Canal Coffee',
      category: 'Food',
      address: '201 W Venice Ave, Venice, FL',
      shortDescription: 'Cozy waterfront café serving local roasts and pastries.',
      hours: 'Mon-Sat 7a-5p',
      specialDeals: '10% off for FBLA students',
      reviews: [
        { reviewer: 'Marco Patron', rating: 5, date: '2024-12-01', comment: 'Best cold brew in Venice!' },
        { reviewer: 'Guest', rating: 4, date: '2024-12-15', comment: 'Friendly staff and sunny patio.' }
      ],
      averageRating: 4.5,
      ownerUserId: 'u1'
    },
    {
      id: 'b2',
      name: 'Sunset Slice Pizzeria',
      category: 'Food',
      address: '101 Tampa Ave W, Venice, FL',
      shortDescription: 'Family-run pizza with coastal-inspired toppings.',
      hours: 'Daily 11a-10p',
      specialDeals: 'Buy 1 get 2nd 50% off on Tuesdays',
      reviews: [
        { reviewer: 'Marco Patron', rating: 5, date: '2025-01-05', comment: 'Try the Gulf Shrimp pie!' }
      ],
      averageRating: 5,
      ownerUserId: 'u1'
    },
    {
      id: 'b3',
      name: 'Pelican Boutique',
      category: 'Retail',
      address: '234 Miami Ave W, Venice, FL',
      shortDescription: 'Beach-inspired apparel and handmade gifts.',
      hours: 'Mon-Sat 10a-6p',
      specialDeals: 'Local loyalty punch card',
      reviews: [
        { reviewer: 'Guest', rating: 4, date: '2025-02-10', comment: 'Cute finds and friendly owner.' }
      ],
      averageRating: 4,
      ownerUserId: 'u1'
    },
    {
      id: 'b4',
      name: 'Gulf Glow Salon',
      category: 'Services',
      address: '300 Nokomis Ave S, Venice, FL',
      shortDescription: 'Sun-safe hair and skin services with coastal vibes.',
      hours: 'Tue-Sat 9a-7p',
      specialDeals: 'Free sea-salt scalp treatment on Wednesdays',
      reviews: [
        { reviewer: 'Marco Patron', rating: 5, date: '2025-03-01', comment: 'Relaxing atmosphere and great stylists.' },
        { reviewer: 'Guest', rating: 4, date: '2025-03-05', comment: 'Loved the scalp treatment!' }
      ],
      averageRating: 4.5,
      ownerUserId: 'u1'
    }
  ];

  const favorites = { u2: ['b1'] };

  writeJSON(storageKeys.users, users);
  writeJSON(storageKeys.businesses, businesses);
  writeJSON(storageKeys.favorites, favorites);
  localStorage.setItem(storageKeys.seeded, 'true');
}

// ---------- State ----------
let state = {
  currentUser: null,
  users: [],
  businesses: [],
  favorites: {},
};

function loadState() {
  seedDataIfNeeded();
  state.users = readJSON(storageKeys.users, []);
  state.businesses = readJSON(storageKeys.businesses, []);
  state.favorites = readJSON(storageKeys.favorites, {});

  const session = readJSON(storageKeys.session, null);
  if (session) {
    state.currentUser = session;
    showApp();
  }
}

function persist() {
  writeJSON(storageKeys.users, state.users);
  writeJSON(storageKeys.businesses, state.businesses);
  writeJSON(storageKeys.favorites, state.favorites);
}

// ---------- Auth handling ----------
function signup(evt) {
  evt.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const role = document.getElementById('signupRole').value;
  const robotChecked = document.getElementById('robotCheck').checked;
  const verifyWord = document.getElementById('verifyWord').value.trim().toUpperCase();
  const errorEl = document.getElementById('signupError');
  errorEl.textContent = '';

  if (!name || !email || !password || !role) {
    errorEl.textContent = 'Please complete all fields.';
    return;
  }
  if (!robotChecked || verifyWord !== 'VENICE') {
    errorEl.textContent = 'Verification failed. Please confirm you are human.';
    return;
  }
  if (state.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    errorEl.textContent = 'An account with that email/username already exists.';
    return;
  }

  const newUser = { id: 'u' + Date.now(), name, email, password, role };
  state.users.push(newUser);
  persist();
  loginUser(newUser);
}

function login(evt) {
  evt.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const math = document.getElementById('loginMath').value.trim();
  const errorEl = document.getElementById('loginError');
  errorEl.textContent = '';

  if (math !== '5') {
    errorEl.textContent = 'Bot check failed. Try again.';
    return;
  }

  const user = state.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    errorEl.textContent = 'Invalid credentials.';
    return;
  }
  loginUser(user);
}

function loginUser(user) {
  state.currentUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  writeJSON(storageKeys.session, state.currentUser);
  showApp();
}

function guestLogin() {
  state.currentUser = { id: 'guest', name: 'Guest', email: 'guest', role: 'guest' };
  writeJSON(storageKeys.session, state.currentUser);
  showApp();
}

function logout() {
  state.currentUser = null;
  localStorage.removeItem(storageKeys.session);
  document.getElementById('appScreen').hidden = true;
  document.getElementById('navBar').hidden = true;
  document.getElementById('authScreen').hidden = false;
}

// ---------- UI Rendering ----------
function showApp() {
  document.getElementById('authScreen').hidden = true;
  document.getElementById('appScreen').hidden = false;
  document.getElementById('navBar').hidden = false;
  updateNavVisibility();
  renderProfile();
  renderBusinesses();
  renderFavorites();
}

function updateNavVisibility() {
  const isOwner = state.currentUser?.role === 'owner';
  document.querySelectorAll('.owner-only').forEach(btn => {
    btn.hidden = !isOwner;
  });
}

function switchView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.hidden = true);
  document.getElementById(`view-${viewName}`).hidden = false;
  if (viewName === 'favorites') renderFavorites();
  if (viewName === 'businesses') renderBusinesses();
}

function filteredAndSortedBusinesses() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const sortBy = document.getElementById('sortSelect').value;

  let list = state.businesses.filter(b =>
    b.name.toLowerCase().includes(search) ||
    b.shortDescription.toLowerCase().includes(search)
  );

  if (category !== 'all') {
    list = list.filter(b => b.category === category);
  }

  if (sortBy === 'alpha') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'rating') {
    list.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
  } else if (sortBy === 'reviews') {
    list.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
  }
  return list;
}

function renderBusinesses() {
  const listEl = document.getElementById('businessList');
  listEl.innerHTML = '';
  const list = filteredAndSortedBusinesses();
  document.getElementById('emptyBusiness').hidden = list.length !== 0;

  list.forEach(biz => {
    const card = document.createElement('div');
    card.className = 'card biz-card';
    card.innerHTML = `
      <div class="biz-header">
        <div>
          <h3>${biz.name}</h3>
          <p class="muted">${biz.category} • ${biz.address}</p>
        </div>
        <div class="rating">⭐ ${biz.averageRating?.toFixed(1) || 'N/A'}</div>
      </div>
      <p>${biz.shortDescription}</p>
      <div class="tags">${biz.specialDeals ? '<span class="tag deal">Deal</span>' : ''}</div>
    `;
    card.onclick = () => openDetail(biz.id);
    listEl.appendChild(card);
  });
}

function renderFavorites() {
  const favList = document.getElementById('favoritesList');
  favList.innerHTML = '';
  const favIds = state.favorites[state.currentUser?.id] || [];
  const favBusinesses = state.businesses.filter(b => favIds.includes(b.id));
  document.getElementById('emptyFavorites').hidden = favBusinesses.length !== 0;

  favBusinesses.forEach(biz => {
    const card = document.createElement('div');
    card.className = 'card biz-card';
    card.innerHTML = `
      <div class="biz-header">
        <div>
          <h3>${biz.name}</h3>
          <p class="muted">${biz.category} • ${biz.address}</p>
        </div>
        <div class="rating">⭐ ${biz.averageRating?.toFixed(1) || 'N/A'}</div>
      </div>
      <p>${biz.shortDescription}</p>
    `;
    card.onclick = () => openDetail(biz.id);
    favList.appendChild(card);
  });
}

function renderProfile() {
  const user = state.currentUser;
  if (!user) return;
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileRole').textContent = user.role;
}

// ---------- Business detail & review ----------
function openDetail(bizId) {
  const biz = state.businesses.find(b => b.id === bizId);
  if (!biz) return;
  const modal = document.getElementById('detailModal');
  modal.hidden = false;
  const isOwner = state.currentUser?.id === biz.ownerUserId;
  const canReview = state.currentUser && state.currentUser.role !== 'guest';
  const isFavorite = (state.favorites[state.currentUser?.id] || []).includes(biz.id);

  const reviewsHTML = biz.reviews?.length ? biz.reviews.map(r => `
    <div class="review">
      <div class="review-header">
        <strong>${r.reviewer}</strong>
        <span>⭐ ${r.rating}</span>
        <span class="muted">${r.date}</span>
      </div>
      <p>${r.comment}</p>
    </div>
  `).join('') : '<p class="empty">Be the first to review this business!</p>';

  const reviewForm = canReview ? `
    <form id="reviewForm" class="form-grid">
      <label>Rating (1-5)</label>
      <input type="number" id="reviewRating" min="1" max="5" required>
      <label>Comment</label>
      <textarea id="reviewComment" required></textarea>
      <label>Type LOCAL to confirm you are human</label>
      <input type="text" id="reviewVerification" placeholder="LOCAL" required>
      <div id="reviewError" class="error"></div>
      <button type="submit" class="primary">Submit Review</button>
    </form>
  ` : '<p class="muted">Sign in to leave a review.</p>';

  const ownerActions = isOwner ? `<button class="secondary" id="editBizBtn">Edit Business</button>` : '';
  const favoriteBtn = state.currentUser?.role === 'guest' ? '' : `<button class="secondary" id="favBtn">${isFavorite ? 'Remove Favorite' : '♡ Save'}</button>`;

  document.getElementById('detailBody').innerHTML = `
    <div class="card">
      <div class="detail-header">
        <div>
          <h2>${biz.name}</h2>
          <p class="muted">${biz.category} • ${biz.address}</p>
        </div>
        <div class="rating">⭐ ${biz.averageRating?.toFixed(1) || 'N/A'}</div>
      </div>
      <p>${biz.shortDescription}</p>
      <p><strong>Hours:</strong> ${biz.hours}</p>
      <div class="deals">Special Deals/Coupons: <span>${biz.specialDeals || 'No deals listed.'}</span></div>
      <div class="detail-actions">${favoriteBtn} ${ownerActions}</div>
    </div>
    <div class="card">
      <h3>Reviews</h3>
      <div id="reviewsContainer">${reviewsHTML}</div>
      ${reviewForm}
    </div>
  `;

  if (canReview) {
    document.getElementById('reviewForm').onsubmit = (e) => submitReview(e, biz.id);
  }
  if (ownerActions) {
    document.getElementById('editBizBtn').onclick = () => startEditBusiness(biz.id);
  }
  if (favoriteBtn) {
    document.getElementById('favBtn').onclick = () => toggleFavorite(biz.id);
  }
}

function closeDetail() {
  document.getElementById('detailModal').hidden = true;
}

function submitReview(evt, bizId) {
  evt.preventDefault();
  const rating = Number(document.getElementById('reviewRating').value);
  const comment = document.getElementById('reviewComment').value.trim();
  const verify = document.getElementById('reviewVerification').value.trim().toUpperCase();
  const errorEl = document.getElementById('reviewError');
  errorEl.textContent = '';

  if (!rating || rating < 1 || rating > 5) {
    errorEl.textContent = 'Rating must be between 1 and 5.';
    return;
  }
  if (!comment) {
    errorEl.textContent = 'Please add a comment.';
    return;
  }
  if (verify !== 'LOCAL') {
    errorEl.textContent = 'Verification failed. Type LOCAL to submit.';
    return;
  }

  const biz = state.businesses.find(b => b.id === bizId);
  if (!biz) return;

  const review = {
    reviewer: state.currentUser.name,
    rating,
    date: new Date().toISOString().split('T')[0],
    comment
  };
  biz.reviews = biz.reviews || [];
  biz.reviews.push(review);
  biz.averageRating = biz.reviews.reduce((sum, r) => sum + Number(r.rating), 0) / biz.reviews.length;
  persist();
  renderBusinesses();
  openDetail(bizId); // refresh modal
}

// ---------- Favorites ----------
function toggleFavorite(bizId) {
  if (!state.currentUser || state.currentUser.role === 'guest') return;
  const userId = state.currentUser.id;
  const favs = state.favorites[userId] || [];
  const idx = favs.indexOf(bizId);
  if (idx >= 0) {
    favs.splice(idx, 1);
  } else {
    favs.push(bizId);
  }
  state.favorites[userId] = favs;
  persist();
  renderFavorites();
  openDetail(bizId);
}

// ---------- Business owner actions ----------
function startEditBusiness(bizId) {
  const biz = state.businesses.find(b => b.id === bizId);
  if (!biz) return;
  document.getElementById('view-addBusiness').hidden = false;
  document.getElementById('view-businesses').hidden = true;
  document.getElementById('view-favorites').hidden = true;
  document.getElementById('view-profile').hidden = true;
  document.getElementById('bizName').value = biz.name;
  document.getElementById('bizCategory').value = biz.category;
  document.getElementById('bizAddress').value = biz.address;
  document.getElementById('bizDescription').value = biz.shortDescription;
  document.getElementById('bizHours').value = biz.hours;
  document.getElementById('bizDeals').value = biz.specialDeals;
  document.getElementById('addBizError').textContent = 'Editing existing listing';
  document.getElementById('addBusinessForm').dataset.editing = biz.id;
}

function addBusiness(evt) {
  evt.preventDefault();
  const errorEl = document.getElementById('addBizError');
  errorEl.textContent = '';
  const name = document.getElementById('bizName').value.trim();
  const category = document.getElementById('bizCategory').value;
  const address = document.getElementById('bizAddress').value.trim();
  const description = document.getElementById('bizDescription').value.trim();
  const hours = document.getElementById('bizHours').value.trim();
  const deals = document.getElementById('bizDeals').value.trim();

  if (!name || !category || !address || !description || !hours) {
    errorEl.textContent = 'Please fill out all required fields.';
    return;
  }
  if (!address.toLowerCase().includes('venice')) {
    errorEl.textContent = 'Address must be in downtown Venice, FL.';
    return;
  }

  const editingId = document.getElementById('addBusinessForm').dataset.editing;
  if (editingId) {
    const biz = state.businesses.find(b => b.id === editingId);
    if (biz && biz.ownerUserId === state.currentUser.id) {
      biz.name = name;
      biz.category = category;
      biz.address = address;
      biz.shortDescription = description;
      biz.hours = hours;
      biz.specialDeals = deals;
    }
    document.getElementById('addBusinessForm').dataset.editing = '';
    errorEl.textContent = 'Business updated!';
  } else {
    const newBiz = {
      id: 'b' + Date.now(),
      name,
      category,
      address,
      shortDescription: description,
      hours,
      specialDeals: deals,
      reviews: [],
      averageRating: 0,
      ownerUserId: state.currentUser.id
    };
    state.businesses.push(newBiz);
    errorEl.textContent = 'Business added!';
  }
  persist();
  renderBusinesses();
  switchView('businesses');
}

// ---------- Event bindings ----------
function bindEvents() {
  document.getElementById('signupForm').addEventListener('submit', signup);
  document.getElementById('loginForm').addEventListener('submit', login);
  document.getElementById('guestBtn').addEventListener('click', guestLogin);
  document.getElementById('logoutBtn').addEventListener('click', logout);
  document.getElementById('logoutBtnProfile').addEventListener('click', logout);
  document.getElementById('addBusinessForm').addEventListener('submit', addBusiness);
  document.getElementById('searchInput').addEventListener('input', renderBusinesses);
  document.getElementById('categoryFilter').addEventListener('change', renderBusinesses);
  document.getElementById('sortSelect').addEventListener('change', renderBusinesses);
  document.getElementById('closeDetail').addEventListener('click', closeDetail);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const view = btn.dataset.view;
    if (view) {
      btn.addEventListener('click', () => switchView(view));
    }
  });

  // Close modal when clicking outside content
  document.getElementById('detailModal').addEventListener('click', (e) => {
    if (e.target.id === 'detailModal') closeDetail();
  });
}

// ---------- Init ----------
window.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  loadState();
});

