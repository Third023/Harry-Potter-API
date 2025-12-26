const API = 'https://hp-api.onrender.com/api/characters';  // API endpoint for all characters
const STAFF_API = 'https://hp-api.onrender.com/api/characters/staff'; // API endpoint for staff characters
const SPELLS_API = 'https://hp-api.onrender.com/api/spells'; // API endpoint for spells

const el = {
  search: null,      // Search input element
  houseFilter: null, // Dropdown for house filter
  roleFilter: null,  // Dropdown for role filter (student/staff)
  cards: null,       // Container element for character/spell cards
  status: null,      // Status message element
};

let allCharacters = []; // Stores all fetched characters
let spellsList = []; // Stores fetched spells

// Function to display a status message to the user
function showStatus(text){
  el.status.textContent = text;
}

// Function to create a placeholder SVG image when a character image is missing
function createPlaceholderSVG(name){
  const bg = encodeURIComponent('#0b1220');
  const fg = encodeURIComponent('#7dd3fc');
  const txt = encodeURIComponent(name ? name.charAt(0) : '?');
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='100%' height='100%' fill='${bg}'/><text x='50%' y='50%' font-family='Arial,Helvetica,sans-serif' font-size='120' fill='${fg}' text-anchor='middle' dominant-baseline='central'>${txt}</text></svg>`;
}

// Function to render character cards in the page
function renderCards(list){
  el.cards.innerHTML = '';
  if(!list.length){
    showStatus('No characters match your search/filters.');
    return;
  }
  showStatus(`${list.length} character${list.length>1? 's':''} found`);
  const frag = document.createDocumentFragment();
  list.forEach(c => {
    const card = document.createElement('article');
    card.className = 'card';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    const img = document.createElement('img');
    img.alt = c.name;
    img.src = c.image || createPlaceholderSVG(c.name);
    img.onerror = () => { img.src = createPlaceholderSVG(c.name); };
    avatar.appendChild(img);

    const body = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.textContent = c.name || 'Unknown';

    const meta = document.createElement('div');
    meta.className = 'meta';
    const house = c.house || '—';
    const actor = c.actor || '—';
    const species = c.species || '—';
    meta.innerHTML = `
      <div><strong>House:</strong> ${house}</div>
      <div><strong>Actor:</strong> ${actor}</div>
      <div><strong>Species:</strong> ${species}</div>
    `;

    const pill = document.createElement('div');
    pill.className = 'pill';
    const role = c.hogwartsStudent ? 'Student' : (c.hogwartsStaff ? 'Staff' : 'Other');
    pill.textContent = role;

    body.appendChild(h3);
    body.appendChild(meta);
    body.appendChild(pill);

    card.appendChild(avatar);
    card.appendChild(body);
    frag.appendChild(card);
  });
  el.cards.appendChild(frag);
}


// Function to render spell cards in the page
function renderSpells(list){
  el.cards.innerHTML = '';
  if(!list.length){ showStatus('No spells match your search.'); return; }
  showStatus(`${list.length} spell${list.length>1? 's':''} found`);
  const frag = document.createDocumentFragment();
  list.forEach(s => {
    const card = document.createElement('article');
    card.className = 'card';
    const body = document.createElement('div');
    const h3 = document.createElement('h3'); h3.textContent = s.name || 'Unknown Spell';
    const meta = document.createElement('div'); meta.className = 'meta';
    const type = s.type || '—';
    const incantation = s.incantation || '—';
    const desc = s.description || '';
    meta.innerHTML = `
      <div><strong>Type:</strong> ${type}</div>
      <div><strong>Incantation:</strong> ${incantation}</div>
      <div>${desc}</div>
    `;
    body.appendChild(h3);
    body.appendChild(meta);
    card.appendChild(body);
    frag.appendChild(card);
  });
  el.cards.appendChild(frag);
}

// Function to populate the house filter dropdown with available houses
function populateHouseFilter(list){
  const houses = new Set();
  list.forEach(c => { if(c.house) houses.add(c.house); });
  const opts = ['all', ...[...houses].sort()];
  el.houseFilter.innerHTML = '';
  opts.forEach(o => {
    const option = document.createElement('option');
    option.value = o;
    option.textContent = o === 'all' ? 'All Houses' : o;
    el.houseFilter.appendChild(option);
  });
}

// Function to apply filters based on search, house, role, and view type
function applyFilters(){
  const q = el.search.value.trim().toLowerCase();
  const house = el.houseFilter.value;
  const role = el.roleFilter.value;
  const view = el.viewSelect ? el.viewSelect.value : 'characters';

  // If viewing spells
  if(view === 'spells'){
    showStatus('Fetching spells from HP API…');
    fetch(SPELLS_API)
      .then(res => {
        if(!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        const filtered = list.filter(s => {
          if(q && !((s.name||'').toLowerCase().includes(q) || (s.description||'').toLowerCase().includes(q))) return false;
          return true;
        });
        renderSpells(filtered);
      })
      .catch(err => {
        console.error(err);
        showStatus('Failed to fetch spells. See console for details.');
      });
    return;
  }

  // If the user requested staff specifically, fetch the staff endpoint
  if(role === 'staff'){
    showStatus('Fetching staff characters from HP API…');
    fetch(STAFF_API)
      .then(res => {
        if(!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        const filtered = list.filter(c => {
          if(q && !(c.name || '').toLowerCase().includes(q)) return false;
          if(house !== 'all' && (c.house || '') !== house) return false;
          return true;
        });
        renderCards(filtered);
      })
      .catch(err => {
        console.error(err);
        showStatus('Failed to fetch staff characters. See console for details.');
      });
    return;
  }
    // Apply filters to all characters (default)
  const filtered = allCharacters.filter(c => {
    if(q && !(c.name || '').toLowerCase().includes(q)) return false;
    if(house !== 'all' && (c.house || '') !== house) return false;
    if(role === 'student' && !c.hogwartsStudent) return false;
    return true;
  });
  renderCards(filtered);
}

function fetchCharacters(){
  showStatus('Fetching characters from HP API…');
  // Use promise style as requested by the user
  fetch('https://hp-api.onrender.com/api/characters')
    .then(res => {
      if(!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json();
    })
    .then(data => {
      allCharacters = Array.isArray(data) ? data : [];
      populateHouseFilter(allCharacters);
      applyFilters();
    })
    .catch(err => {
      console.error(err);
      showStatus('Failed to fetch characters. See console for details.');
    });
}

document.addEventListener('DOMContentLoaded',()=>{
  el.search = document.getElementById('search');
  el.houseFilter = document.getElementById('houseFilter');
  el.roleFilter = document.getElementById('roleFilter');
  el.cards = document.getElementById('cards');
  el.status = document.getElementById('status');
  el.viewSelect = document.getElementById('viewSelect');

  const applyBtn = document.getElementById('applySearch');
  // Apply filters only when the Search button is clicked
  applyBtn.addEventListener('click', () => applyFilters());
  // Allow Enter key in the search box to trigger the search
  el.search.addEventListener('keydown', (ev) => {
    if(ev.key === 'Enter') applyFilters();
  });

  // Toggle filters visibility when switching view
  if(el.viewSelect){
    el.viewSelect.addEventListener('change', () => {
      const view = el.viewSelect.value;
      if(view === 'spells'){
        el.houseFilter.style.display = 'none';
        el.roleFilter.style.display = 'none';
        el.search.placeholder = 'Search spells by name or description...';
      } else {
        el.houseFilter.style.display = '';
        el.roleFilter.style.display = '';
        el.search.placeholder = 'Search characters by name...';
      }
    });

    // initialize visibility
    const initView = el.viewSelect.value;
    if(initView === 'spells'){
      el.houseFilter.style.display = 'none';
      el.roleFilter.style.display = 'none';
      el.search.placeholder = 'Search spells by name or description...';
    }
  }


  fetchCharacters();
});
