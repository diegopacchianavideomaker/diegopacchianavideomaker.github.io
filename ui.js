// Accessibilità tastiera + sezioni dell'archivio aperte
document.querySelectorAll('.accordion-header, .video-item').forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
});
document.querySelectorAll('.accordion-header').forEach(el => el.click());
