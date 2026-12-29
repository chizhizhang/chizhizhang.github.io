'use strict';

// Match old section and record links only when they belong to the other catalog.
function followLegacyLink() {
  const fragment = window.location.hash.slice(1);
  const catalog = document.body.dataset.catalog;
  const other = catalog === 'publications' ? 'activities' : 'publications';
  const moved = other === 'activities'
    ? /^(presentations|academic-service|research-projects|software|patents|teaching|honours)(-|$)/
    : /^(journal-articles|conference-proceedings)(-|$)/;
  if (moved.test(fragment) && !document.getElementById(fragment)) {
    window.location.replace('../' + other + '/' + window.location.search + window.location.hash);
  }
}
followLegacyLink();
window.addEventListener('hashchange', followLegacyLink);
const activitySearch = document.getElementById('activity-search');
const activitySections = Array.from(document.querySelectorAll('.activity-section'));
const activityRecords = Array.from(document.querySelectorAll('.activity-record'));
const activityResults = document.getElementById('activity-results');
const activityNavigation = document.querySelector('.activity-navigation');
if (window.matchMedia('(max-width: 991.98px)').matches) activityNavigation.open = false;
function filterActivities() {
  const query = activitySearch.value.trim().toLocaleLowerCase();
  let visible = 0;
  for (const record of activityRecords) {
    record.hidden = query !== '' && !record.textContent.toLocaleLowerCase().includes(query);
    if (!record.hidden) visible++;
  }
  for (const section of activitySections) {
    section.hidden = !Array.from(section.querySelectorAll('.activity-record')).some(record => !record.hidden);
  }
  const unit = document.body.dataset.catalog === 'publications' ? 'publications' : 'activities';
  activityResults.textContent = query ? `${visible} of ${activityRecords.length} ${unit}` : `${activityRecords.length} ${unit}`;
  document.getElementById('activity-empty').hidden = visible !== 0;
}
activitySearch.addEventListener('input', filterActivities);
activityNavigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  if (activitySearch.value) { activitySearch.value = ''; filterActivities(); }
  if (window.matchMedia('(max-width: 991.98px)').matches) activityNavigation.open = false;
}));
filterActivities();
