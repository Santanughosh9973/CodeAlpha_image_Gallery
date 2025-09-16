const gallery = document.getElementById('gallery');
const cards = Array.from(gallery.querySelectorAll('.card'));

const filters = document.querySelectorAll('.btn[data-filter]');
const searchInput = document.getElementById('search');


const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbText = document.getElementById('lbText');
const lbCounter = document.getElementById('lbCounter');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

let activeIndex = 0;       
let viewList = cards;      

function applyFilter(filter) {
  filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter)));

  viewList = cards.filter(card => {
    const catOk = (filter === 'all') || card.dataset.category === filter;
    const q = searchInput.value.trim().toLowerCase();
    const textOk = !q || card.dataset.caption.toLowerCase().includes(q);
    card.style.display = (catOk && textOk) ? '' : 'none';
    return (catOk && textOk);
  });


  if (!viewList.includes(cards[activeIndex])) activeIndex = 0;
  updateTabIndexes();
}

function updateTabIndexes() {

  cards.forEach(card => {
    card.tabIndex = (card.style.display === 'none') ? -1 : 0;
  });
}

filters.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

searchInput.addEventListener('input', () => {
  const activeFilterBtn = document.querySelector('.btn[aria-pressed="true"]');
  applyFilter(activeFilterBtn ? activeFilterBtn.dataset.filter : 'all');
});


function openLightbox(fromCard) {

  viewList = cards.filter(c => c.style.display !== 'none');
  activeIndex = viewList.indexOf(fromCard);
  if (activeIndex < 0) activeIndex = 0;
  renderLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderLightbox() {
  const card = viewList[activeIndex];
  if (!card) return;
  const imgEl = card.querySelector('img');
  lbImg.src = imgEl.src;
  lbImg.alt = imgEl.alt;
  lbText.textContent = card.dataset.caption || '';
  lbCounter.textContent = `${activeIndex + 1} / ${viewList.length}`;
}

function nextImg() { if (viewList.length === 0) return; activeIndex = (activeIndex + 1) % viewList.length; renderLightbox(); }
function prevImg() { if (viewList.length === 0) return; activeIndex = (activeIndex - 1 + viewList.length) % viewList.length; renderLightbox(); }


cards.forEach(card => {
  card.addEventListener('click', () => openLightbox(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(card); }
  });
});


lbClose.addEventListener('click', closeLightbox);
lbNext.addEventListener('click', nextImg);
lbPrev.addEventListener('click', prevImg);


window.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextImg();
  if (e.key === 'ArrowLeft') prevImg();
});


lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});


let touchStartX = 0;
lbImg.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
lbImg.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 40) { dx < 0 ? nextImg() : prevImg(); }
});


applyFilter('all');
