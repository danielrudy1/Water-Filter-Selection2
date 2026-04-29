/**
 * gen-scenario-review.js
 * Run: node gen-scenario-review.js
 * Regenerates scenario-review.html with colors driven by SCENARIO_LEVELS.
 */

const fs = require('fs');
const path = require('path');

// ── Inline SCENARIO_LEVELS (must stay in sync with buying-guide-data.js) ───────
const SCENARIO_LEVELS = {
  pfas_exceeded:               { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  pfas_exceeded_lead_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  pfas_detected_lead_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  pfas_detected_lead_detected: { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  pfas_detected_fluoridated:   { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  pfas_detected:               { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_exceeded:               { ro: 'strongly',    undersink: 'strongly',    pitcher: 'strongly'     },
  lead_exceeded_pfas_detected: { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  lead_detected_fluoridated:   { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_detected:               { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_arsenic_detected:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  arsenic_exceeded_solo:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  arsenic_plus_other_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  arsenic_detected:            { ro: 'recommend',   undersink: 'strongly',    pitcher: 'reservations' },
  chromium_exceeded:           { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  chromium_detected:           { ro: 'recommend',   undersink: 'strongly',    pitcher: 'reservations' },
  heavy_metals_detected:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  nitrate_exceeded:            { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  radio_exceeded:              { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  radio_detected:              { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  bio_exceeded:                { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  chloramine_dbp:              { ro: 'recommend',   undersink: 'strongly',    pitcher: 'recommend'    },
  chlorine_dbp:                { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  minor_concerns:              { ro: 'reservations',undersink: 'recommend',   pitcher: 'strongly'     },
  clean_profile:               { ro: 'reservations',undersink: 'recommend',   pitcher: 'strongly'     },
};

const COLORS = {
  strongly:     { bg: '#1a6b35', text: '#fff', label: 'Strongly Recommended' },
  recommend:    { bg: '#7cb97c', text: '#fff', label: 'Recommended'          },
  reservations: { bg: '#ffc107', text: '#000', label: 'Rec. with Reservations' },
};

const { BUYING_GUIDE } = require('./buying-guide-data.js');

const SCENARIO_LABELS = {
  pfas_exceeded:               'PFAS Exceeded',
  pfas_exceeded_lead_exceeded: 'PFAS Exceeded + Lead Exceeded',
  pfas_detected_lead_exceeded: 'PFAS Detected + Lead Exceeded',
  pfas_detected_lead_detected: 'PFAS Detected + Lead Detected',
  pfas_detected_fluoridated:   'PFAS Detected — Fluoridated Community',
  pfas_detected:               'PFAS Detected (below EPA limit)',
  lead_exceeded:               'Lead Exceeded Only',
  lead_exceeded_pfas_detected: 'Lead Exceeded + PFAS Detected',
  lead_detected_fluoridated:   'Lead Detected — Fluoridated Community',
  lead_detected:               'Lead Detected (below limit)',
  lead_arsenic_detected:       'Lead + Arsenic Both Detected',
  arsenic_exceeded_solo:       'Arsenic Exceeded (no other contaminants)',
  arsenic_plus_other_exceeded: 'Arsenic Exceeded + Other Contaminants',
  arsenic_detected:            'Arsenic Detected (below limit)',
  chromium_exceeded:           'Chromium-6 Exceeded',
  chromium_detected:           'Chromium-6 Detected (below limit)',
  heavy_metals_detected:       'Mercury / Cadmium Detected',
  nitrate_exceeded:            'Nitrates Exceeded EPA Limit',
  radio_exceeded:              'Radioactive Contaminants Exceeded',
  radio_detected:              'Radioactive Contaminants Detected (below limit)',
  bio_exceeded:                'Biological Contamination Detected',
  chloramine_dbp:              'Chloramine or High Disinfection Byproducts',
  chlorine_dbp:                'Standard Chlorine / Minor Byproducts',
  minor_concerns:              'Minor Concerns — All Below 50% of Limits',
  clean_profile:               'Clean Profile — Filter Optional',
};

const FILTER_DISPLAY = {
  ro:       'Reverse Osmosis (RO)',
  undersink:'Under-Sink – Targeted',
  pitcher:  'Pitcher',
};
const FILTER_ORDER = ['ro', 'undersink', 'pitcher'];

function escHtml(s) {
  return String(s || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function renderCol(scenarioKey, filterKey) {
  const lvl   = SCENARIO_LEVELS[scenarioKey][filterKey];
  const color = COLORS[lvl];
  const data  = (BUYING_GUIDE[filterKey] || {})[scenarioKey];

  let inner;
  if (!data) {
    inner = '<div class="no-entry">No copy entry</div>';
  } else {
    const notes = (data.notes || []).map(n => `<li>${n}</li>`).join('');
    inner = `
      <div class="col-headline">${escHtml(data.headline)}</div>
      <div class="col-search">${escHtml(data.search)}</div>
      <div class="col-what">${data.what}</div>
      <div class="col-label">Certification</div>
      <div class="col-val">${escHtml(data.nsf)}</div>
      <div class="col-label">Avoid</div>
      <div class="col-val col-avoid">${escHtml(data.avoid)}</div>
      ${notes ? `<ul class="col-notes">${notes}</ul>` : ''}`;
  }

  return `
    <div class="filter-col">
      <span class="filter-col-header" style="background:${color.bg};color:${color.text};">
        ${FILTER_DISPLAY[filterKey]} — ${color.label}
      </span>
      ${inner}
    </div>`;
}

let blocks = '';
for (const [key, label] of Object.entries(SCENARIO_LABELS)) {
  const cols = FILTER_ORDER.map(f => renderCol(key, f)).join('');
  blocks += `
  <div class="scenario-block">
    <div class="scenario-title">${label}</div>
    <div class="filter-cols">${cols}
    </div>
  </div>`;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Buying Guide — All Scenarios | TownWaterCheck.com</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Source+Sans+3:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet"/>
<style>
:root{--dark-blue:#004f80;--bg:#f5faff;}
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Source Sans 3',sans-serif;font-size:0.9rem;background:var(--bg);color:#1a2a3a;line-height:1.55;}
h1{font-family:'Montserrat',sans-serif;font-size:1.3rem;font-weight:800;color:var(--dark-blue);padding:1.5rem 2rem 0.3rem;}
.subtitle{padding:0 2rem 1.5rem;font-size:0.85rem;color:#4a6a8a;}
.scenario-block{background:#fff;border:1px solid #cde;border-radius:10px;margin:0 1.5rem 2rem;overflow:hidden;}
.scenario-title{background:var(--dark-blue);color:#fff;font-family:'Montserrat',sans-serif;font-weight:700;font-size:0.82rem;letter-spacing:0.04em;text-transform:uppercase;padding:0.55rem 1rem;}
.filter-cols{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0;}
.filter-col{padding:0.9rem 1rem;border-right:1px solid #e0eef8;}
.filter-col:last-child{border-right:none;}
.filter-col-header{font-family:'Montserrat',sans-serif;font-size:0.72rem;font-weight:700;border-radius:4px;padding:0.25rem 0.6rem;display:inline-block;margin-bottom:0.6rem;}
.col-headline{font-weight:600;font-size:0.88rem;color:var(--dark-blue);margin-bottom:0.4rem;}
.col-search{background:#f0f8ff;border:1px solid #b3d8ef;border-radius:5px;padding:0.35rem 0.6rem;font-size:0.8rem;font-family:'Montserrat',sans-serif;font-weight:600;color:#1a3a6a;margin-bottom:0.5rem;}
.col-what{font-size:0.82rem;color:#2a3a4a;margin-bottom:0.5rem;}
.col-label{font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#4a6a8a;margin-bottom:0.1rem;}
.col-val{font-size:0.8rem;margin-bottom:0.4rem;}
.col-avoid{color:#b00020;}
.col-notes{padding-left:1rem;margin-top:0.3rem;}
.col-notes li{font-size:0.78rem;color:#4a6a8a;margin-bottom:0.15rem;}
.no-entry{font-style:italic;color:#a0b0c0;font-size:0.82rem;}
@media(max-width:700px){.filter-cols{grid-template-columns:1fr;}}
</style>
</head>
<body>
<h1>Buying Guide — All Scenarios</h1>
<p class="subtitle">25 scenarios &times; 3 filter types. Colors reflect finalized SCENARIO_LEVELS recommendation levels.</p>
${blocks}
</body>
</html>`;

const outPath = path.join(__dirname, 'scenario-review.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Written: scenario-review.html (' + html.length + ' bytes)');
