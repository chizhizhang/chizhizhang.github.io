'use strict';

const search = document.getElementById('activity-search');
const sections = [...document.querySelectorAll('.activity-section')];
const navigation = document.querySelector('.activity-navigation');
const counter = document.getElementById('activity-results');
const records = [...document.querySelectorAll('.activity-record')].map(element => {
  const links = [...element.querySelectorAll('a')].map(link => link.getAttribute('href'));
  const terms = [element.textContent, ...links].join(' ').toLowerCase().replace(/\s+/g, ' ');
  return {element, terms};
});

function filterActivities() {
  const query = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const {element, terms} of records) {
    element.hidden = !query.every(word => terms.includes(word));
    if (!element.hidden) count++;
  }
  for (const section of sections) {
    section.hidden = !section.querySelector('.activity-record:not([hidden])');
  }
  counter.textContent = query.length ? count + ' of ' + records.length + ' records' : records.length + ' records';
  document.getElementById('activity-empty').hidden = count > 0;
}
search.addEventListener('input', filterActivities);
const narrow = window.matchMedia('(max-width: 980px)');
function fitNavigation() {
  navigation.open = !narrow.matches;
}
fitNavigation();
narrow.addEventListener('change', fitNavigation);
navigation.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  if (search.value) {
    search.value = '';
    filterActivities();
  }
  if (narrow.matches) navigation.open = false;
});
filterActivities();
