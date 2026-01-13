export default class Store {
    constructor() {
        this.observers = [];
        this.state = {
            currentUser: localStorage.getItem('gv_active_user') || null,
            library: [] 
        };

        if (this.state.currentUser) {
            this.loadUserData();
        }
    }

    subscribe(fn) { this.observers.push(fn); }

    notify() {
        if (this.state.currentUser) {
            const allUsersData = JSON.parse(localStorage.getItem('gv_all_users') || '{}');
            allUsersData[this.state.currentUser] = this.state.library;
            localStorage.setItem('gv_all_users', JSON.stringify(allUsersData));
        }
        this.observers.forEach(fn => fn(this.state));
    }

    login(username) {
        this.state.currentUser = username;
        localStorage.setItem('gv_active_user', username);
        this.loadUserData();
        this.notify();
    }

    logout() {
        this.state.currentUser = null;
        this.state.library = [];
        localStorage.removeItem('gv_active_user');
        this.notify();
    }

    loadUserData() {
        const allUsersData = JSON.parse(localStorage.getItem('gv_all_users') || '{}');
        this.state.library = allUsersData[this.state.currentUser] || [];
    }

    addGame(game) {
        if (!this.state.library.find(g => g.id === game.id)) {
            this.state.library.push(game);
            this.notify();
        }
    }

    removeGame(id) {
        this.state.library = this.state.library.filter(g => g.id !== id);
        this.notify();
    }
}