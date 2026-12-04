(() => {
  'use strict';
  let trial;
  try { trial = JSON.parse(sessionStorage.getItem('maistroMenuTrial') || 'null'); }
  catch { return; }
  if (!trial || !['sample-menu', 'menu-import-demo'].includes(trial.kind)) return;
  const imported = trial.kind === 'menu-import-demo' && trial.verified === true && ['public-menu', 'saved-menu-page'].includes(trial.sourceType) && Array.isArray(trial.items);
  const fromSavedPage = imported && trial.sourceType === 'saved-menu-page';
  const importedItems = imported ? trial.items.filter(item => item && typeof item.name === 'string' && item.name.trim()) : [];
  const currencyCode = value => typeof value === 'string' && /^[A-Z]{3}$/.test(value) ? value : null;
  const listedPrice = item => {
    const currency = currencyCode(item.currency) || currencyCode(trial.currency);
    return typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0 && currency
      ? new Intl.NumberFormat(currency === 'GBP' ? 'en-GB' : 'en-IE', { style: 'currency', currency }).format(item.price)
      : 'Price unavailable';
  };

  function addKitchenPreview() {
    if (route !== 'kitchen') return;
    const main = document.querySelector('#main');
    if (!main) return;
    let note = main.querySelector('#menu-link-preview-note');
    if (!note) {
      note = document.createElement('div');
      note.id = 'menu-link-preview-note';
      note.className = 'menu-link-preview-note';
      main.prepend(note);
    }

    note.classList.toggle('is-imported', imported);
    note.textContent = imported
      ? (fromSavedPage ? 'Saved menu page for ' : 'Public menu snapshot for ') + trial.venueName + ' · ' + importedItems.length + ' menu listings loaded. '
        + (fromSavedPage ? 'Extracted from your saved file; the source page was not checked live. ' : '') + 'This snapshot is not a live provider sync.'
      : 'This Kitchen workspace uses Maistro products. Import your restaurant menu again to load a supported menu snapshot.';

    const oldPreview = main.querySelector('#imported-kitchen-menu');
    if (!imported) {
      oldPreview?.remove();
      return;
    }
    if (oldPreview) return;

    const section = document.createElement('section');
    section.id = 'imported-kitchen-menu';
    section.className = 'menu-import-kitchen-preview card';
    const heading = document.createElement('div');
    heading.className = 'imported-kitchen-heading';
    const titleBlock = document.createElement('div');
    const eyebrow = document.createElement('span');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = (fromSavedPage ? 'SAVED MENU PAGE · ' : 'PUBLIC MENU SNAPSHOT · ') + String(trial.provider || 'Menu').toUpperCase();
    const title = document.createElement('h2');
    title.textContent = trial.venueName + ' menu';
    titleBlock.append(eyebrow, title);
    const count = document.createElement('span');
    count.className = 'badge teal';
    count.textContent = importedItems.length + ' items';
    heading.append(titleBlock, count);

    const intro = document.createElement('p');
    intro.className = 'imported-kitchen-intro';
    intro.textContent = 'These menu listings and any available base prices '
      + (fromSavedPage ? 'were extracted from a saved HTML file ' : 'came from the public snapshot imported ')
      + (trial.importedAt || trial.checkedOn || 'for this session') + '. '
      + (fromSavedPage ? 'The source page was not checked live; the saved file may be older. ' : '')
      + 'Choices, extras and meal deals still need mapping to kitchen products and prep stations.';

    const wrap = document.createElement('div');
    wrap.className = 'tablewrap';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['MENU ITEM', 'TYPE', 'LISTED PRICE', 'KITCHEN MAPPING'].forEach(label => {
      const cell = document.createElement('th');
      cell.textContent = label;
      headerRow.append(cell);
    });
    thead.append(headerRow);
    const tbody = document.createElement('tbody');
    importedItems.forEach(item => {
      const row = document.createElement('tr');
      [item.name, item.category || 'Menu', listedPrice(item), 'Needs product mapping'].forEach((value, index) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        if (index === 0) cell.className = 'imported-kitchen-name';
        if (index === 2) cell.className = 'imported-kitchen-price';
        row.append(cell);
      });
      tbody.append(row);
    });
    table.append(thead, tbody);
    wrap.append(table);
    const footer = document.createElement('p');
    footer.className = 'imported-kitchen-footnote';
    footer.textContent = 'Kitchen stations and preparation times remain Maistro settings; the imported menu does not include those details.';
    section.append(heading, intro, wrap, footer);
    main.insertBefore(section, note.nextSibling);
  }

  const renderPage = render;
  render = function () {
    renderPage();
    addKitchenPreview();
  };
  addKitchenPreview();
})();
