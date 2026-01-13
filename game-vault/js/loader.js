export default async function loadTemplate(url) {
    const template = document.createElement('template');

    const html = await fetch(url).then((r) => {
        if (!r.ok) throw new Error(`Błąd ładowania szablonu: ${url}`);
        return r.text();
    });

    template.innerHTML = html;
    return template;
}