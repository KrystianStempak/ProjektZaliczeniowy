import loadTemplate from '../loader.js';

class GameCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._data = null;
    }

    set data(val) {
        this._data = val;
        this.render();
    }

    async connectedCallback() {
        const tmpl = await loadTemplate('templates/game-card.html');
        this.shadowRoot.appendChild(tmpl.content.cloneNode(true));
        
        // Zdarzenie dodawania
        this.shadowRoot.getElementById('btn-add').onclick = () => {
            this.dispatchEvent(new CustomEvent('add-to-lib', { 
                detail: this._data, bubbles: true, composed: true 
            }));
        };

        // Zdarzenie otwierania opisu
        this.shadowRoot.getElementById('btn-info').onclick = () => {
            this.dispatchEvent(new CustomEvent('open-details', { 
                detail: this._data, bubbles: true, composed: true 
            }));
        };

        if (this._data) this.render();
    }

    render() {
        const root = this.shadowRoot;
        if (!root.getElementById('g-title')) return;
        
        root.getElementById('g-title').textContent = this._data.title;
        root.getElementById('g-platform').textContent = this._data.platform;
        root.getElementById('g-price').textContent = this._data.price === 0 ? "FREE" : `${this._data.price} zł`;
        root.getElementById('g-img').src = this._data.image;
    }
}
customElements.define('game-card', GameCard);