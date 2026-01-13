import { Ajax } from './ajax.js';
import Store from './store.js';
import './components/game-card.js';

const api = new Ajax({ timeout: 4000 });
const store = new Store();

// Elementy DOM
const grid = document.getElementById('games-grid');
const list = document.getElementById('library-list');
const countLabel = document.getElementById('library-counter');
const modal = document.getElementById('game-modal');

// Elementy Logowania
const loginOverlay = document.getElementById('login-overlay');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const usernameInput = document.getElementById('username-input');
const userPanel = document.getElementById('user-info-panel');
const userDisplayName = document.getElementById('user-display-name');

const syncUI = (state) => {
    if (state.currentUser) {
        loginOverlay.style.display = 'none';
        userPanel.style.display = 'flex';
        userDisplayName.textContent = state.currentUser;
        
        if(countLabel) countLabel.textContent = state.library.length;
        if(list) {
            list.innerHTML = state.library.length ? '' : '<li class="empty-msg">Twoja biblioteka jest pusta.</li>';
            state.library.forEach(game => {
                const li = document.createElement('li');
                li.innerHTML = `<span>${game.title}</span><button class="remove-btn" data-id="${game.id}">&times;</button>`;
                list.appendChild(li);
            });
        }
    } else {
        loginOverlay.style.display = 'flex';
        userPanel.style.display = 'none';
    }
};

store.subscribe(syncUI);

// Logowanie / Wylogowanie
loginBtn.onclick = () => {
    const user = usernameInput.value.trim();
    if (user) store.login(user);
};

logoutBtn.onclick = () => {
    store.logout();
    usernameInput.value = '';
};

// Eventy gier
document.addEventListener('add-to-lib', e => store.addGame(e.detail));

document.addEventListener('open-details', e => {
    const g = e.detail;
    document.getElementById('m-title').textContent = g.title;
    document.getElementById('m-desc').textContent = g.description;
    document.getElementById('m-img').src = g.image;
    document.getElementById('m-platform').textContent = g.platform;
    document.getElementById('m-price').textContent = g.price === 0 ? "FREE" : `${g.price} zł`;
    document.getElementById('m-date').textContent = g.releaseDate;
    document.getElementById('m-dev').textContent = g.developer;
    document.getElementById('m-pub').textContent = g.publisher;
    modal.style.display = 'flex';
});

document.getElementById('close-modal').onclick = () => modal.style.display = 'none';

list.onclick = e => {
    if (e.target.classList.contains('remove-btn')) {
        store.removeGame(parseInt(e.target.dataset.id));
    }
};

(async () => {
    try {
        const games = await api.get('data/games.json');
        grid.innerHTML = '';
        games.forEach(g => {
            const card = document.createElement('game-card');
            card.data = g;
            grid.appendChild(card);
        });
        syncUI(store.state);
    } catch (err) {
        grid.innerHTML = `<p style="color:red">Błąd: ${err.message}</p>`;
    }
})();