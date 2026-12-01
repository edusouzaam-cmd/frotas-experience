(() => {
  const data = document.getElementById('fx-lots-data');
  if (!data) return;
  const lots = JSON.parse(data.textContent).map(lot => ({
    ...lot,
    opensAt: Date.parse(lot.opensAt),
    closesAt: Date.parse(lot.closesAt),
  }));
  const titles = document.querySelectorAll('#fx-calendar-title, #fx-hero-calendar-title');
  const timers = document.querySelectorAll('.fx-timer');

  function getStatus(lot, now) {
    if (now >= lot.closesAt) return 'closed';
    // O primeiro lote também aceitava inscrições antecipadas.
    return lot.id === 1 || now >= lot.opensAt ? 'open' : 'upcoming';
  }

  function update() {
    const now = Date.now();
    const active = lots.find(lot => getStatus(lot, now) === 'open');
    const next = lots.find(lot => getStatus(lot, now) === 'upcoming');
    const target = active?.closesAt ?? next?.opensAt;
    const label = active
      ? `O ${active.name.toLowerCase()} encerra em`
      : next
        ? `O ${next.name.toLowerCase()} abre em`
        : 'Inscrições encerradas';

    titles.forEach(title => {
      if (title.textContent !== label) title.textContent = label;
    });
    timers.forEach(timer => {
      timer.hidden = target === undefined;
      if (timer.hidden) return;
      const seconds = Math.ceil((target - now) / 1000);
      const remaining = [
        Math.floor(seconds / 86400),
        Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ];
      timer.setAttribute('aria-label', label);
      timer.querySelectorAll('[data-time]').forEach(el => {
        el.textContent = String(remaining[Number(el.dataset.time)]).padStart(2, '0');
      });
    });

    lots.forEach(lot => {
      const card = document.querySelector(`.fx-lot[data-lot="${lot.id}"]`);
      const status = getStatus(lot, now);
      if (card.dataset.status === status) return;
      card.dataset.status = status;
      card.querySelector('.fx-status').textContent = status === 'open'
        ? 'Inscrições abertas'
        : status === 'closed'
          ? 'Encerrado'
          : `A partir de ${lot.openLabel}`;
      const action = card.querySelector('.fx-action');
      const control = document.createElement(status === 'open' ? 'a' : 'button');
      if (status === 'open') {
        control.href = lot.checkout;
        control.target = '_blank';
        control.rel = 'noopener noreferrer';
        control.setAttribute('aria-label', `Garantir minha vaga no ${lot.name.toLowerCase()} — abre o checkout Hotmart em nova aba`);
        control.textContent = 'Garantir minha vaga';
      } else {
        control.type = 'button';
        control.disabled = true;
        control.className = 'fx-unavailable';
        control.textContent = status === 'closed' ? 'Lote encerrado' : `Disponível em ${lot.openLabel}`;
      }
      action.replaceChildren(control);
    });
  }
  update();
  window.setInterval(update, 1000);
  window.addEventListener('focus', update);
  document.addEventListener('visibilitychange', update);
})();
