import { Ajax } from './ajax.js';
import Store from './store.js';
import './components/game-card.js';

const api = new Ajax({ timeout: 4000 });
const store = new Store();

let allGamesData = []; 

const grid = document.getElementById('games-grid');
const searchInput = document.getElementById('search-input');
const list = document.getElementById('library-list');
const countLabel = document.getElementById('library-counter');
const modal = document.getElementById('game-modal');

const loginOverlay = document.getElementById('login-overlay');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const usernameInput = document.getElementById('username-input');
const userPanel = document.getElementById('user-info-panel');
const userDisplayName = document.getElementById('user-display-name');

const sortSelect = document.getElementById('sort-select'); 
const totalValueLabel = document.getElementById('total-value'); 

const renderGrid = (gamesToRender) => {
    grid.innerHTML = ''; 
    
    if (gamesToRender.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #888;">Nie znaleziono gier spełniających kryteria.</p>';
        return;
    }

    gamesToRender.forEach(g => {
        const card = document.createElement('game-card');
        card.data = g;
        grid.appendChild(card);
    });
};

const syncUI = (state) => {
    if (state.currentUser) {
        loginOverlay.style.display = 'none';
        userPanel.style.display = 'flex';
        userDisplayName.textContent = state.currentUser;
        
        if(countLabel) countLabel.textContent = state.library.length;

        const total = state.library.reduce((sum, game) => sum + game.price, 0);
        if(totalValueLabel) totalValueLabel.textContent = total.toFixed(2) + ' zł';
        
        if(list) {
            list.innerHTML = state.library.length ? '' : '<li class="empty-msg">Biblioteka pusta.</li>';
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


if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase(); 
        
        const filteredGames = allGamesData.filter(game => 
            game.title.toLowerCase().includes(query)
        );
        
        renderGrid(filteredGames);
    });
}

// Obsługa sortowania
if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        const criteria = sortSelect.value;
        let sortedGames = [...allGamesData]; // Tworzymy kopię tablicy (żeby nie psuć oryginału)

        // Filtrujemy jeśli coś jest wpisane w wyszukiwarce
        const query = searchInput.value.toLowerCase();
        if (query) {
            sortedGames = sortedGames.filter(g => g.title.toLowerCase().includes(query));
        }

        // Algorytm sortowania
        if (criteria === 'price-asc') {
            sortedGames.sort((a, b) => a.price - b.price);
        } else if (criteria === 'price-desc') {
            sortedGames.sort((a, b) => b.price - a.price);
        } else if (criteria === 'az') {
            sortedGames.sort((a, b) => a.title.localeCompare(b.title));
        }

        renderGrid(sortedGames);
    });
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        
        let filteredGames = allGamesData.filter(game => 
            game.title.toLowerCase().includes(query)
        );

        const criteria = sortSelect.value;
        if (criteria === 'price-asc') {
            filteredGames.sort((a, b) => a.price - b.price);
        } else if (criteria === 'price-desc') {
            filteredGames.sort((a, b) => b.price - a.price);
        } else if (criteria === 'az') {
            filteredGames.sort((a, b) => a.title.localeCompare(b.title));
        }
        
        renderGrid(filteredGames);
    });
}

loginBtn.onclick = () => {
    const user = usernameInput.value.trim();
    if (user) store.login(user);
};

logoutBtn.onclick = () => {
    store.logout();
    usernameInput.value = '';
};

document.addEventListener('add-to-lib', e => store.addGame(e.detail));

document.addEventListener('open-details', e => {
    const g = e.detail;
    const setContent = (id, val) => { const el = document.getElementById(id); if(el) el.textContent = val; };
    
    setContent('m-title', g.title);
    setContent('m-desc', g.description);
    setContent('m-platform', g.platform);
    setContent('m-price', g.price === 0 ? "FREE" : `${g.price} zł`);
    setContent('m-date', g.releaseDate);
    setContent('m-dev', g.developer);
    setContent('m-pub', g.publisher);
    
    const img = document.getElementById('m-img');
    if(img) img.src = g.image;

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
        allGamesData = await api.get('data/games.json');
        
        renderGrid(allGamesData);
    
        syncUI(store.state);
    } catch (err) {
        console.error(err);
        grid.innerHTML = `<p style="color:red">Błąd: ${err.message}</p>`;
    }
})();