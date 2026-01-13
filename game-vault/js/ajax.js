export class Ajax {
    constructor(settings = {}) {
        this.baseURL = settings.baseURL || '';
        this.headers = { 
            'Content-Type': 'application/json', 
            ...settings.headers 
        };
        this.timeout = settings.timeout || 5000;
    }

    async _request(url, method, data = null) {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), this.timeout);

        const options = {
            method,
            headers: this.headers,
            signal: controller.signal,
            body: data ? JSON.stringify(data) : null
        };

        try {
            const response = await fetch(this.baseURL + url, options);
            clearTimeout(tid);

            if (!response.ok) {
                throw new Error(`Błąd HTTP! Status: ${response.status}`);
            }
            return await response.json();
        } catch (err) {
            if (err.name === 'AbortError') {
                throw new Error('Przekroczono limit czasu połączenia (Timeout)');
            }
            throw err;
        }
    }

    get(url) { return this._request(url, 'GET'); }
    post(url, data) { return this._request(url, 'POST', data); }
    put(url, data) { return this._request(url, 'PUT', data); }
    delete(url) { return this._request(url, 'DELETE'); }
}