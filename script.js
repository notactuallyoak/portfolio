// --- PROJECT DATA (Detail-page) ---
const PROJECTS = {
  conehead: {
    role: 'Gameplay Programmer & Game Design',
    linkLabel: 'Play on itch.io ↗',
    linkUrl: 'https://ilovespicyfriedchicken.itch.io/project-cone-head',
    overview:
      'A retro PSX-style 3D shooter built as a 2-person university project. I handled the gameplay systems in Blueprints and kept the visuals lightweight to match the old-school look',
    systems: [
      '5 weapons with procedural recoil, ammo tracking, hitscan/projectile shooting, and animations',
      'Simple finite-state AI for ranged and melee enemies',
      'Async level loading for a faster, stutter-free experience',
      'Shortened draw distance to skip meshes hidden behind the fog',
      'One texture sheet per level to keep draw calls and memory low',
    ]
  },

  atmc: {
    role: 'Gameplay & Systems Programmer',
    linkLabel: 'Play on itch.io ↗',
    linkUrl: 'https://ilovespicyfriedchicken.itch.io/alien-took-my-cow',
    overview:
      'A fast-paced 2D platformer built as a 2-person university project, with 4 themes and 8 levels focused on speed and crisp movement',
    systems: [
      'Movement controller featuring tiered run states, coyote time, jump buffering, and directional double-jump',
      'Save/Load per-stage best times and persistent audio/video preferences via PlayerPrefs'
    ]
  },

  bhop: {
    role: 'Gameplay & Systems Programmer',
    linkLabel: 'Play on itch.io ↗',
    linkUrl: 'https://ilovespicyfriedchicken.itch.io/bhopbsp',
    overview:
      'A solo prototype recreating Quake/Source-style bhop and surf movement from scratch in UE 5.8 Blueprints',
    systems: [
      'Override Unreal\'s default CharacterMovement air-clamping to add wish-direction projection, ground friction, and uncapped air-strafe speed',
      'Custom surf ramp handling so you glide along angled ramps without losing horizontal speed',
      'Speedrun timer (mm:ss:ms), start/finish triggers, checkpoints, noclip toggle, speedometer, and WASD input display'
    ]
  },

  palettelab: {
    role: 'Solo Developer',
    linkLabel: 'View on GitHub ↗',
    linkUrl: 'https://github.com/notactuallyoak/PaletteLab',
    overview:
      'A standalone desktop tool for reducing image colors and adding dithering, built to speed up PS1/low-poly asset pipelines',
    systems: [
      '2–256 color palette generation with Median-Cut and a parallel 32×32×32 3D LUT',
      'Supports uniform quantization, Floyd–Steinberg, Atkinson, and 4×4 Bayer dithering',
      'Background worker thread (cancellable) to keep the UI responsive at ~18 MB RAM',
      'Draggable before/after split view with PNG, WebP, and JPEG export'
    ]
  }
};

// --- SYNC CARD METADATA (title, year, sub, gif, tags) FROM index.html ---
function extractCardMeta(card) {
  if (!card) return null;
  const img = card.querySelector('.thumb img');
  return {
    title: card.querySelector('.card-title')?.textContent.trim() || '',
    year: card.querySelector('.card-year')?.textContent.trim() || '',
    sub: card.querySelector('.card-sub')?.textContent.trim() || '',
    gif: img?.getAttribute('data-gif') || img?.getAttribute('src') || '',
    tagsHtml: card.querySelector('.tags')?.innerHTML || ''
  };
}

const indexCards = document.querySelectorAll('.card[data-project]');
if (indexCards.length) {
  const metaCache = {};
  indexCards.forEach((card) => {
    metaCache[card.dataset.project] = extractCardMeta(card);
  });
  localStorage.setItem('projectMeta', JSON.stringify(metaCache));
}

async function getProjectMeta(id) {
  try {
    const res = await fetch('index.html');
    if (res.ok) {
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const card = doc.querySelector(`.card[data-project="${id}"]`);
      if (card) return extractCardMeta(card);
    }
  } catch (_) {
    // Fallback when previewing locally via file://
  }
  const cached = JSON.parse(localStorage.getItem('projectMeta') || '{}');
  return cached[id] || { title: id, year: '', sub: '', gif: '', tagsHtml: '' };
}

// --- CATEGORY FILTER LOGIC (index.html) ---
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const selected = btn.dataset.filter;

    projectCards.forEach((card) => {
      const categories = card.dataset.cat || '';
      const isMatch = selected === 'all' || categories.includes(selected);
      card.classList.toggle('hidden', !isMatch);
    });
  });
});

// --- CLICKABLE PROJECT CARDS (index.html) ---
document.querySelectorAll('.clickable-card').forEach((card) => {
  card.addEventListener('click', (e) => {
    // Let direct links (like itch.io / GitHub) open normally without hijacking
    if (e.target.closest('a')) return;
    const id = card.dataset.project;
    if (id) {
      window.location.href = `project.html?id=${encodeURIComponent(id)}`;
    }
  });
});

// --- PROJECT DETAIL PAGE RENDERER (project.html) ---
const detailContainer = document.getElementById('project-detail');

if (detailContainer) {
  (async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const project = id ? PROJECTS[id] : null;

    if (!project) {
      detailContainer.innerHTML = `
        <div class="detail-section">
          <h3>Project Not Found</h3>
          <p>The requested project does not exist. <a href="index.html" style="color: var(--accent);">Return to portfolio</a>.</p>
        </div>
      `;
      return;
    }

    const meta = await getProjectMeta(id);
    const title = meta.title || id;

    document.title = `${title} — Kittipoom Nuansrion`;

    const systemsHtml = project.systems
      .map((item) => {
        const [lead, ...rest] = item.split(': ');
        return rest.length
          ? `<li><strong>${lead}:</strong> ${rest.join(': ')}</li>`
          : `<li>${item}</li>`;
      })
      .join('');

    detailContainer.innerHTML = `
      <header class="detail-header">
        <div class="detail-title-row">
          <h1>${title}</h1>
          <span class="card-year">${meta.year}</span>
        </div>
        <div class="detail-meta">${meta.sub}</div>
        <div class="tags">${meta.tagsHtml}</div>
      </header>

      <div class="detail-media">
        <img src="${meta.gif}" alt="${title}">
      </div>

      <div class="detail-actions">
        <a class="btn-primary" href="${project.linkUrl}" target="_blank" rel="noopener">${project.linkLabel}</a>
      </div>

      <section class="detail-section">
        <h3>Overview</h3>
        <p>${project.overview}</p>
        <p><strong>Role:</strong> ${project.role}</p>
      </section>

      <section class="detail-section">
        <h3>Technical Breakdown</h3>
        <ul class="detail-list">
          ${systemsHtml}
        </ul>
      </section>
    `;
  })();
}

// --- THUMBNAIL HOVER GIF SWAP (index.html) ---
document.querySelectorAll('.card').forEach((card) => {
  const img = card.querySelector('.thumb img[data-gif]');
  if (!img) return;

  const stillSrc = img.src;
  const gifSrc = img.dataset.gif;

  card.addEventListener('mouseenter', () => {
    const loader = new Image();
    loader.onload = () => {
      if (card.matches(':hover')) img.src = gifSrc;
    };
    loader.src = gifSrc;
  });

  card.addEventListener('mouseleave', () => {
    img.src = stillSrc;
  });
});

// --- COPY EMAIL BUTTON ---
const copyEmailBtn = document.getElementById('copy-email-btn');

if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', () => {
    const email = copyEmailBtn.dataset.email;
    navigator.clipboard.writeText(email).then(() => {
      const originalText = copyEmailBtn.textContent;
      copyEmailBtn.textContent = 'kittipoomnuansrion@gmail.com (Copied!)';
      setTimeout(() => {
        copyEmailBtn.textContent = originalText;
      }, 1500);
    });
  });
}

// --- COPY TELEPHONE NUMBER BUTTON ---
const copyTelNumBtn = document.getElementById('copy-telnum-btn');

if (copyTelNumBtn) {
  copyTelNumBtn.addEventListener('click', () => {
    const telnum = copyTelNumBtn.dataset.telnum;
    navigator.clipboard.writeText(telnum).then(() => {
      const originalText = copyTelNumBtn.textContent;
      copyTelNumBtn.textContent = '+66940620371 (Copied!)';
      setTimeout(() => {
        copyTelNumBtn.textContent = originalText;
      }, 1500);
    });
  });
}