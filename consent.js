// Consenso cookie: YouTube e Google Drive restano bloccati finché l'utente non accetta
window.cookieConsent = (function () {
    const KEY = 'cookie-consent';
    const DURATION = 180 * 24 * 60 * 60 * 1000; // la scelta vale 6 mesi, poi si richiede
    const waiting = [];
    let choice = null;
    let box = null;
    let pending = null;
    let opener = null;

    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved && Date.now() - saved.time < DURATION && (saved.value === 'yes' || saved.value === 'no')) choice = saved.value;
    } catch (e) { /* memoria non disponibile: si chiede di nuovo */ }

    function decide(value) {
        const before = choice;
        const action = pending;
        choice = value;
        try { localStorage.setItem(KEY, JSON.stringify({ value: value, time: Date.now() })); } catch (e) { }
        close();
        if (value === 'yes') {
            waiting.splice(0).forEach(fn => fn());
            if (action) action();
        } else if (before === 'yes') {
            location.reload(); // consenso revocato: si tolgono i video già caricati
        }
    }

    function close() {
        if (box) box.remove();
        box = pending = null;
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
        opener = null;
    }

    // action: cosa fare dopo "Accetta"; link: dove vedere il video senza accettare
    function open(action, link) {
        if (box) box.remove();
        else opener = action || link || choice ? document.activeElement : null;
        pending = action || null;
        box = document.createElement('section');
        box.className = 'cookie-box';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-labelledby', 'cookieTitle');
        box.setAttribute('aria-describedby', 'cookieText');
        box.tabIndex = -1;
        box.innerHTML = `
            <button type="button" class="cookie-x" aria-label="Chiudi e rifiuta i cookie">X</button>
            <h2 id="cookieTitle"><span class="vhs-rec-dot"></span> COOKIE</h2>
            <p id="cookieText">${action ? 'Per vedere il video qui serve il tuo consenso. ' : ''}I video di questo sito arrivano da YouTube e Google Drive, che usano cookie anche per riconoscerti e per la pubblicità. Partono solo se accetti. Se rifiuti o chiudi con la X, il sito funziona lo stesso, ma senza video. Puoi cambiare idea quando vuoi da “Preferenze cookie” in fondo alla pagina. <a href="privacy.html">Privacy e cookie</a></p>
            <div class="cookie-actions">
                <button type="button" data-choice="no">Rifiuta</button>
                <button type="button" data-choice="yes">Accetta</button>
            </div>`;
        if (link) {
            const a = document.createElement('a');
            a.className = 'cookie-link';
            a.href = link;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = link.includes('drive.google') ? 'Guardalo su Google Drive' : 'Guardalo su YouTube';
            box.append(a);
        }
        box.querySelector('.cookie-x').onclick = () => decide('no');
        box.querySelectorAll('[data-choice]').forEach(b => { b.onclick = () => decide(b.dataset.choice); });
        document.body.append(box);
        if (opener) box.focus({ preventScroll: true });
    }

    document.querySelectorAll('[data-cookie-settings]').forEach(b => { b.onclick = () => open(); });
    if (!choice) open();

    return {
        granted: () => choice === 'yes',
        whenGranted: fn => { if (choice === 'yes') fn(); else waiting.push(fn); },
        ask: open
    };
})();
