
// ── State ──────────────────────────────────────────────────
let currentStep = 0;
const scores = {};
const TOTAL_STEPS = PILLARS.length + 2; // 0=landing, 1-6=pillars, 7=results

// ── Helpers ────────────────────────────────────────────────
const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;

function getPillarScore(id) {
  const s = scores[id];
  return s && s.length ? avg(s) : 3;
}

function getGlobalScore() {
  return PILLARS.reduce((acc, p) => acc + getPillarScore(p.id) * p.weight, 0);
}

function getMaturity(score) {
  return MATURITY.find(m => score >= m.min && score < m.max) || MATURITY[MATURITY.length - 1];
}

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 3200);
}

// ── Navigation ─────────────────────────────────────────────
function goToStep(n) {
  document.getElementById('step-' + currentStep).classList.remove('active');
  currentStep = n;
  if (n >= 1 && n <= 6) buildPillarStep(PILLARS[n - 1]);
  if (n === 7) buildResults();
  document.getElementById('step-' + n).classList.add('active');
  updateTabs();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateTabs() {
  document.querySelectorAll('.step-tab').forEach(tab => {
    const s = parseInt(tab.dataset.step);
    tab.classList.remove('active', 'done');
    if (s === currentStep) tab.classList.add('active');
    else if (s < currentStep) tab.classList.add('done');
  });
  // progress bar width
  const pct = (currentStep / (TOTAL_STEPS - 1)) * 100;
  const bar = document.getElementById('progress-fill');
  if (bar) bar.style.width = pct + '%';
}

// ── Pillar step builder ────────────────────────────────────
function buildPillarStep(pillar) {
  const el = document.getElementById('step-' + pillar.id);
  const pct = Math.round(((pillar.id - 1) / PILLARS.length) * 100);

  let html = `
    <div class="pillar-header">
      <div class="pillar-meta">
        <span class="pilier-badge">${pillar.icon} Pilier ${pillar.id} / ${PILLARS.length}</span>
        <span class="dora-ref">🔬 DORA: ${pillar.dora}</span>
      </div>
      <h2>${pillar.name}</h2>
      <p class="pillar-tagline">"${pillar.tagline}"</p>
      <div class="step-progress-bar"><div style="width:${pct}%"></div></div>
    </div>`;

  pillar.questions.forEach((q, i) => {
    const sid  = `s-p${pillar.id}-q${i}`;
    const bdgId = `b-p${pillar.id}-q${i}`;
    const lblId = `l-p${pillar.id}-q${i}`;
    html += `
    <div class="question-card" id="qcard-${pillar.id}-${i}">
      <div class="q-header">
        <span class="q-dim">${q.dim}</span>
        <span class="q-num">${i + 1}/5</span>
      </div>
      <div class="question-text">${q.text}</div>
      <div class="question-hint">${q.hint}</div>
      <div class="slider-row">
        <input type="range" class="score-slider" id="${sid}"
               min="1" max="5" value="3" step="1"
               oninput="onSlide('${sid}','${bdgId}','${lblId}','qcard-${pillar.id}-${i}')">
        <div class="score-badge" id="${bdgId}">3</div>
      </div>
      <div class="slider-labels"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>
      <div class="score-label-text" id="${lblId}">Intermédiaire – base crédible mais encore incomplète</div>
    </div>`;
  });

  html += `
    <div class="nav-actions">
      <button class="btn-secondary" onclick="goToStep(${pillar.id - 1})">← ${pillar.id === 1 ? 'Accueil' : 'Précédent'}</button>
      <button class="btn-primary" onclick="saveAndNext(${pillar.id})">
        ${pillar.id === PILLARS.length ? '🎯 Voir mes résultats' : 'Suivant →'}
      </button>
    </div>`;

  el.innerHTML = html;
}

function onSlide(sid, bdgId, lblId, cardId) {
  const val = parseInt(document.getElementById(sid).value);
  const badge = document.getElementById(bdgId);
  const lbl   = document.getElementById(lblId);
  const card  = document.getElementById(cardId);
  badge.textContent = val;
  lbl.textContent   = SCORE_LABELS[val];
  const colors = ['','#FF6B6B','#FFB347','#6C3BFF','#00C9A7','#FFD700'];
  badge.style.color = colors[val];
  // slider fill
  const pct = ((val - 1) / 4 * 100).toFixed(1) + '%';
  document.getElementById(sid).style.background =
    `linear-gradient(to right,${colors[val]} 0%,${colors[val]} ${pct},var(--border) ${pct})`;
  // card border
  if (card) card.style.borderColor = colors[val] + '55';
}

function saveAndNext(pillarId) {
  scores[pillarId] = PILLARS[pillarId - 1].questions.map((_, i) =>
    parseInt(document.getElementById(`s-p${pillarId}-q${i}`).value)
  );
  goToStep(pillarId < PILLARS.length ? pillarId + 1 : 7);
}

// ── Results ────────────────────────────────────────────────
let radarChart = null;

function buildResults() {
  PILLARS.forEach(p => { if (!scores[p.id]) scores[p.id] = [3,3,3,3,3]; });

  const global = getGlobalScore();
  const mat    = getMaturity(global);

  // Score ring animation
  const display = document.getElementById('global-score-display');
  display.textContent = global.toFixed(1);
  display.style.color = mat.color;
  document.getElementById('maturity-label').textContent = mat.label;
  document.getElementById('maturity-label').style.color = mat.color;
  document.getElementById('maturity-desc').textContent  = mat.desc;

  const arc = document.getElementById('ring-arc');
  arc.style.stroke = mat.color;
  const circumference = 327;
  const offset = circumference - (global / 5) * circumference;
  setTimeout(() => arc.style.strokeDashoffset = offset, 100);

  // DORA cluster tag
  const weakest = [...PILLARS].sort((a,b) => getPillarScore(a.id) - getPillarScore(b.id))[0];
  document.getElementById('dora-cluster').textContent =
    `⚠️ Votre point de levier principal selon DORA : ${weakest.icon} ${weakest.name}`;

  // Pillar cards
  document.getElementById('pillars-grid').innerHTML = PILLARS.map(p => {
    const s = getPillarScore(p.id);
    const m = getMaturity(s);
    return `
    <div class="pillar-card" style="--accent:${m.color}">
      <div class="pillar-card-top">
        <div class="pillar-name">${p.icon} ${p.name}</div>
        <div class="pillar-score" style="color:${m.color}">${s.toFixed(1)}<span>/5</span></div>
      </div>
      <div class="pillar-level" style="color:${m.color}">${m.label}</div>
      <div class="pillar-bar-bg"><div class="pillar-bar-fill" style="width:${(s/5*100).toFixed(0)}%;background:${m.color}"></div></div>
      <div class="pillar-dora">🔬 ${p.dora}</div>
    </div>`;
  }).join('');

  // Radar
  if (radarChart) radarChart.destroy();
  const ctx = document.getElementById('radarChart').getContext('2d');
  radarChart = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: PILLARS.map(p => p.name),
      datasets: [
        {
          label: 'Score actuel',
          data: PILLARS.map(p => getPillarScore(p.id)),
          borderColor: '#6C3BFF', backgroundColor: 'rgba(108,59,255,0.18)',
          borderWidth: 2.5, pointBackgroundColor: '#6C3BFF', pointRadius: 5, pointHoverRadius: 7
        },
        {
          label: 'Cible recommandée',
          data: PILLARS.map(p => Math.min(5, getPillarScore(p.id) + 1.5)),
          borderColor: '#00C9A7', backgroundColor: 'rgba(0,201,167,0.08)',
          borderWidth: 2, borderDash: [5,5], pointBackgroundColor: '#00C9A7', pointRadius: 4
        }
      ]
    },
    options: {
      scales: {
        r: {
          min: 0, max: 5,
          ticks: { stepSize: 1, color: '#8888AA', backdropColor: 'transparent', font: { size: 11 } },
          grid:  { color: 'rgba(255,255,255,0.07)' },
          angleLines: { color: 'rgba(255,255,255,0.07)' },
          pointLabels: { color: '#E8E8F0', font: { size: 12, weight: '600' } }
        }
      },
      plugins: {
        legend: { labels: { color: '#E8E8F0', font: { size: 13 }, boxWidth: 14 } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw.toFixed(1)}/5` } }
      },
      animation: { duration: 1000 }
    }
  });

  // Recos sorted by score asc
  const sorted = [...PILLARS].sort((a,b) => getPillarScore(a.id) - getPillarScore(b.id));
  document.getElementById('recos-container').innerHTML = sorted.map((p, i) => {
    const s = getPillarScore(p.id);
    const m = getMaturity(s);
    const prioClass = i < 2 ? 'prio-high' : i < 4 ? 'prio-med' : 'prio-low';
    const prioLabel = i < 2 ? '🔴 Priorité haute' : i < 4 ? '🟡 Priorité moyenne' : '🟢 À consolider';
    return `
    <div class="reco-card ${prioClass}">
      <div class="reco-header">
        <div>
          <div class="reco-title">${p.icon} ${p.name}</div>
          <div class="reco-dora">🔬 DORA: ${p.dora}</div>
        </div>
        <div class="reco-right">
          <div class="reco-score" style="color:${m.color}">${s.toFixed(1)}/5</div>
          <div class="reco-prio-badge">${prioLabel}</div>
        </div>
      </div>
      <div class="reco-why">💡 <strong>Pourquoi agir :</strong> ${p.reco.why}</div>
      <div class="reco-why">🎯 <strong>Action prioritaire :</strong> ${p.reco.action}</div>
      <div class="reco-steps">
        <strong>📋 Plan 90 jours :</strong>
        <ol>${p.reco.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
    </div>`;
  }).join('');
}

// ── Lead form ──────────────────────────────────────────────
function submitLead() {
  const vals = {
    prenom:  document.getElementById('f-prenom').value.trim(),
    nom:     document.getElementById('f-nom').value.trim(),
    email:   document.getElementById('f-email').value.trim(),
    societe: document.getElementById('f-societe').value.trim(),
    role:    document.getElementById('f-role').value,
    secteur: document.getElementById('f-secteur').value,
  };
  if (!vals.prenom || !vals.nom || !vals.email || !vals.societe) {
    showToast('⚠️ Veuillez remplir les champs obligatoires', 'warn'); return;
  }
  if (!vals.email.includes('@')) { showToast('⚠️ Email invalide', 'warn'); return; }

  const payload = {
    ...vals,
    scoreGlobal:   getGlobalScore().toFixed(2),
    scoresByPillar: Object.fromEntries(PILLARS.map(p => [p.name, getPillarScore(p.id).toFixed(2)])),
    maturity:      getMaturity(getGlobalScore()).label,
    date:          new Date().toISOString()
  };

  // ► Remplacer par votre webhook CRM (HubSpot, Brevo, n8n, Make...)
  const WEBHOOK_URL = '';
  if (WEBHOOK_URL) {
    fetch(WEBHOOK_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
      .catch(console.error);
  } else {
    console.log('LEAD:', JSON.stringify(payload, null, 2));
  }

  document.getElementById('cta-form-wrap').style.display = 'none';
  document.getElementById('cta-success').style.display   = 'block';
  showToast('✅ Demande envoyée ! À très bientôt.');
}

// ── CSV Export ─────────────────────────────────────────────
function exportCSV() {
  const rows = [['Pilier','DORA Capability','Score','Niveau','Poids']];
  PILLARS.forEach(p => {
    const s = getPillarScore(p.id);
    rows.push([p.name, p.dora, s.toFixed(2), getMaturity(s).label.replace(/[🌱🔧📈💡🏆]/gu,'').trim(), (p.weight*100)+'%']);
  });
  rows.push(['Score Global','',getGlobalScore().toFixed(2), getMaturity(getGlobalScore()).label.replace(/[🌱🔧📈💡🏆]/gu,'').trim(),'100%']);
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8' })),
    download: 'AI_Readiness_DORA_Diagnostic.csv'
  });
  a.click();
  showToast('✅ Export CSV téléchargé !');
}

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-start').addEventListener('click', () => goToStep(1));
  document.getElementById('btn-print').addEventListener('click', () => window.print());
  document.getElementById('btn-csv').addEventListener('click', exportCSV);
  document.getElementById('btn-submit-lead').addEventListener('click', submitLead);
  document.getElementById('btn-restart').addEventListener('click', () => {
    Object.keys(scores).forEach(k => delete scores[k]);
    goToStep(0);
  });
});
