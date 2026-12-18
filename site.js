'use strict';

const projects = JSON.parse(document.getElementById('project-data').textContent);
const file = (key, index, size = '') =>
  'assets/work/' + key + '-' + String(index).padStart(2, '0') + size + '.webp';

const menu = document.querySelector('.menu');
const navigation = document.getElementById('navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Открыть меню');
}
menu.addEventListener('click', () => {
  if (navigation.classList.contains('open')) return closeMenu();
  navigation.classList.add('open');
  menu.setAttribute('aria-expanded', 'true');
  menu.setAttribute('aria-label', 'Закрыть меню');
});
navigation.addEventListener('click', closeMenu);
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const projectTiles = [...document.querySelectorAll('.project')];
const more = document.getElementById('load-more');
let category = 'Все';
const pageSize = 12;
let limit = pageSize;

function projectWord(count) {
  const last = count % 10;
  if (count % 100 >= 11 && count % 100 <= 14) return 'проектов';
  if (last === 1) return 'проект';
  return last >= 2 && last <= 4 ? 'проекта' : 'проектов';
}

function matchingProjects() {
  return projectTiles.filter(tile => category === 'Все' || tile.dataset.category === category);
}
function showProjects() {
  const matching = matchingProjects();
  const visible = new Set(matching.slice(0, limit));
  projectTiles.forEach(tile => { tile.hidden = !visible.has(tile); });
  const batch = Math.min(pageSize, matching.length - visible.size);
  more.parentElement.hidden = batch === 0;
  if (batch) more.textContent = 'Ещё ' + batch + ' ' + projectWord(batch);
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  limit = pageSize;
  showProjects();
}));
// Ссылки из писем ведут сразу в раздел: deyarts-studio.ru/#beauty, #auto, #tools и так далее.
const sections = { auto: 'Авто', beauty: 'Красота', tools: 'Инструменты', tech: 'Техника', home: 'Для дома',
  kids: 'Детям', clothes: 'Одежда', sport: 'Хобби и спорт' };
function openSection() {
  const wanted = sections[decodeURIComponent(location.hash.slice(1))];
  if (!wanted) return;
  category = wanted;
  limit = pageSize;
  showProjects();
  document.getElementById('works')?.scrollIntoView();
}
window.addEventListener('hashchange', openSection);
more.addEventListener('click', () => {
  const firstNew = matchingProjects()[limit];
  limit += pageSize;
  showProjects();
  firstNew?.querySelector('button')?.focus({ preventScroll: true });
});
showProjects();
openSection();

const viewer = document.getElementById('viewer');
const currentImage = document.getElementById('viewer-image');
const slides = document.getElementById('slide-list');
const previous = document.getElementById('prev');
const next = document.getElementById('next');
const zoom = document.getElementById('zoom-slide');
const canvas = document.getElementById('slide-canvas');
function setZoom(expanded) {
  canvas.classList.toggle('magnified', expanded);
  zoom.setAttribute('aria-pressed', String(expanded));
  zoom.textContent = expanded ? 'Уменьшить' : 'Увеличить';
  canvas.tabIndex = expanded ? 0 : -1;
  canvas.scrollTo(0, 0);
  if (expanded) canvas.focus({ preventScroll: true });
}
zoom.addEventListener('click', () => setZoom(zoom.getAttribute('aria-pressed') !== 'true'));

let currentKey = '';
let currentSlide = 1;
function setSlide(index) {
  const project = projects[currentKey];
  if (index < 1 || index > project.count) return;
  currentSlide = index;
  setZoom(false);
  currentImage.src = file(currentKey, index);
  currentImage.alt = project.title + ', слайд ' + index + ' из ' + project.count;
  previous.disabled = index === 1;
  next.disabled = index === project.count;
  document.getElementById('counter').textContent = index + ' / ' + project.count;
  [...slides.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i + 1 === index)));
}
function openProject(key) {
  const project = projects[key];
  currentKey = key;
  document.getElementById('viewer-title').textContent = project.title;
  document.getElementById('viewer-kind').textContent = project.type;
  document.getElementById('viewer-desc').textContent = project.description;
  slides.hidden = project.count === 1;
  viewer.querySelector('.viewer-controls').hidden = project.count === 1;
  slides.replaceChildren();
  for (let index = 1; index <= project.count; index++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Показать слайд ' + index);
    const thumbnail = new Image();
    thumbnail.src = file(key, index, '-tn');
    thumbnail.alt = '';
    button.append(thumbnail);
    button.addEventListener('click', () => setSlide(index));
    slides.append(button);
  }
  setSlide(1);
  viewer.showModal();
  viewer.scrollTop = 0;
}
document.querySelectorAll('[data-open]').forEach(button =>
  button.addEventListener('click', () => openProject(button.dataset.open))
);
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.target === canvas && canvas.classList.contains('magnified')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    setSlide(currentSlide + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
previous.addEventListener('click', () => setSlide(currentSlide - 1));
next.addEventListener('click', () => setSlide(currentSlide + 1));

const calculator = document.getElementById('calculator');
const inputs = [...calculator.querySelectorAll('input')];
const amount = document.getElementById('profit-result');
const error = document.getElementById('calc-error');
const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const change = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero'
});
const value = id => document.getElementById(id).valueAsNumber;

function calculate() {
  const invalid = inputs.find(input => !input.validity.valid || !Number.isFinite(input.valueAsNumber));
  error.hidden = !invalid;
  inputs.forEach(input => input.setAttribute('aria-invalid', String(!input.validity.valid)));
  if (invalid) {
    if (invalid.validity.valueMissing || invalid.validity.badInput) {
      error.textContent = 'Заполните все поля числами.';
    } else if (invalid.closest('.scenario')) {
      error.textContent = 'Введите CTR и CR в диапазоне от 0 до 100%.';
    } else {
      error.textContent = 'Проверьте число товаров, показов и прибыль с заказа.';
    }
    calculator.querySelectorAll('.scenario-count td, output').forEach(node => { node.textContent = '—'; });
    return;
  }

  const impressions = value('impressions') * value('products');
  function scenario(period) {
    const clicks = impressions * (value('ctr-' + period) / 100);
    const orders = clicks * (value('cr-' + period) / 100);
    document.getElementById('clicks-' + period).textContent = number.format(clicks);
    document.getElementById('orders-' + period).textContent = number.format(orders);
    return orders;
  }
  const currentOrders = scenario('now');
  const forecastOrders = scenario('next');
  amount.textContent = change.format((forecastOrders - currentOrders) * value('unit-profit')) + ' ₽';
}
calculator.addEventListener('input', calculate);
calculate();
