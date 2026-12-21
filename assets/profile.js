'use strict';

const root = document.documentElement;
const colourPreference = window.matchMedia('(prefers-color-scheme: dark)');
const themeButton = document.querySelector('.theme');
const modes = ['Light', 'Dark', 'Auto'];
let mode = 2;
try {
  const saved = localStorage.getItem('wcTheme');
  if (['0', '1', '2'].includes(saved)) mode = Number(saved);
} catch { /* The system theme still works with storage disabled. */ }

function applyTheme() {
  const dark = mode === 1 || (mode === 2 && colourPreference.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.querySelector('span').textContent = modes[mode];
  const next = modes[(mode + 1) % modes.length];
  const label = 'Theme: ' + modes[mode] + '. Switch to ' + next + '.';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}
applyTheme();
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  mode = (mode + 1) % modes.length;
  applyTheme();
  try {
    localStorage.setItem('wcTheme', String(mode));
  } catch { /* Use this choice for the current page. */ }
});
colourPreference.addEventListener('change', applyTheme);

const menuButton = document.querySelector('.menu-button');
const menu = document.getElementById('navbar-content');
if (menuButton && menu) {
  const compact = window.matchMedia('(max-width: 980px)');
  function toggleMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
  }
  function fitMenu() {
    menuButton.hidden = !compact.matches;
    toggleMenu(false);
  }
  fitMenu();
  compact.addEventListener('change', fitMenu);
  menuButton.addEventListener('click', () => {
    toggleMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.masthead')) toggleMenu(false);
  });
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let current;
  function markSection() {
    const bottom = window.innerHeight + window.scrollY >= root.scrollHeight - 3;
    const index = bottom ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= 145);
    const next = links[index];
    if (current === next) return;
    for (const link of links) link.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }
  markSection();
  window.addEventListener('scroll', markSection, {passive: true});
  window.addEventListener('resize', markSection);
}

const mapPanel = document.getElementById('contact-map');
if (mapPanel) {
  const loadMap = () => {
    const script = document.createElement('script');
    script.src = './assets/leaflet.js';
    script.addEventListener('load', () => {
      const coordinates = [43.847411, 125.400904];
      const map = L.map(mapPanel, {scrollWheelZoom: false}).setView(coordinates, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      const pin = L.divIcon({className: 'map-pin', iconSize: [18, 18], iconAnchor: [9, 9]});
      const link = document.querySelector('#contact .external').cloneNode(true);
      const popup = document.createElement('div');
      popup.append('CIOMP, Changchun', document.createElement('br'), link);
      L.marker(coordinates, {icon: pin, title: 'CIOMP, 3888 Dong Nanhu Road'}).addTo(map).bindPopup(popup);
    });
    document.head.append(script);
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      loadMap();
    }, {rootMargin: '500px'});
    observer.observe(mapPanel);
  } else {
    loadMap();
  }
}
