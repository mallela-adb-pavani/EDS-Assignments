import fetchPlaceholders from '../../scripts/placeholders.js';

const PAGE_SIZE = 20;

function renderPage(container, controls, items, page, placeholders = {}) {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = items.slice(start, start + PAGE_SIZE);

  const list = document.createElement('ul');
  list.className = 'sheet-list-items';

  pageItems.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'sheet-list-item';
    li.innerHTML = `
      <span class="sheet-list-badge">${item.Category || 'General'}</span>
      <h3>${item.Title || 'Untitled'}</h3>
      <p>${item.Description || ''}</p>
      ${item.Link ? `<a href="${item.Link}">Learn more</a>` : ''}
    `;
    list.append(li);
  });

  container.replaceChildren(list);

  controls.innerHTML = '';
  if (totalPages > 1) {
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = placeholders.prevPage || 'Previous';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      renderPage(container, controls, items, currentPage - 1, placeholders);
    });

    const info = document.createElement('span');
    info.textContent = `Page ${currentPage} of ${totalPages} (${items.length} items)`;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.textContent = placeholders.nextPage || 'Next';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      renderPage(container, controls, items, currentPage + 1, placeholders);
    });

    controls.append(prevBtn, info, nextBtn);
  }
}

export default async function decorate(block) {
  const link = block.querySelector('a');
  const jsonUrl = link ? new URL(link.href).pathname : block.textContent.trim();

  const placeholders = await fetchPlaceholders();
  block.textContent = placeholders.loadingItems || 'Loading items...';

  try {
    const resp = await fetch(jsonUrl);
    if (!resp.ok) throw new Error(`Failed to fetch ${jsonUrl}: ${resp.status}`);
    const payload = await resp.json();
    const items = payload.data || [];

    const container = document.createElement('div');
    container.className = 'sheet-list-container';

    const controls = document.createElement('div');
    controls.className = 'sheet-list-pagination';

    block.replaceChildren(container, controls);
    renderPage(container, controls, items, 1, placeholders);
  } catch (error) {
    block.textContent = 'Unable to load spreadsheet data.';
    // eslint-disable-next-line no-console
    console.error(error);
  }
}
