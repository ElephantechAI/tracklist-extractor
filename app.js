/**
 * app.js
 * Handles all UI interactions for the Tracklist Extractor.
 * Depends on: parser.js (TracklistParser)
 */

(() => {
  // ── State ──────────────────────────────────────────────────────────────
  let currentTracks = [];

  // ── DOM refs ───────────────────────────────────────────────────────────
  const descInput     = document.getElementById('descInput');
  const extractBtn    = document.getElementById('extractBtn');
  const clearBtn      = document.getElementById('clearBtn');
  const resultsArea   = document.getElementById('resultsArea');
  const emptyState    = document.getElementById('emptyState');
  const notfoundState = document.getElementById('notfoundState');
  const tracklist     = document.getElementById('tracklist');
  const trackCount    = document.getElementById('trackCount');
  const copyAllBtn    = document.getElementById('copyAllBtn');

  // ── Helpers ────────────────────────────────────────────────────────────
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showOnly(el) {
    [resultsArea, emptyState, notfoundState].forEach(e => {
      e.style.display = 'none';
    });
    if (el) el.style.display = el === resultsArea ? 'block' : 'flex';
  }

  // ── Render ─────────────────────────────────────────────────────────────
  function renderTracks(tracks) {
    if (!tracks || tracks.length === 0) {
      showOnly(notfoundState);
      notfoundState.style.display = 'flex';
      notfoundState.style.flexDirection = 'column';
      notfoundState.style.alignItems = 'center';
      return;
    }

    showOnly(resultsArea);
    trackCount.textContent = tracks.length;

    // Staggered animation delay for each track
    tracklist.innerHTML = tracks.map((t, i) => `
      <li class="track-item" style="animation-delay: ${i * 18}ms">
        <span class="track-num">${t.num}</span>
        <span class="track-time ${t.time ? '' : 'empty'}">${t.time || '—'}</span>
        <div class="track-body">
          <div class="track-name">${escHtml(t.title || '—')}</div>
          ${t.artist ? `<div class="track-artist">${escHtml(t.artist)}</div>` : ''}
        </div>
        <button class="track-copy" onclick="copySingle(${i})" title="Copy this track">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
          </svg>
          copy
        </button>
      </li>
    `).join('');
  }

  // ── Extract ────────────────────────────────────────────────────────────
  function extract() {
    const text = descInput.value.trim();
    if (!text) {
      descInput.focus();
      descInput.style.borderColor = 'var(--accent2)';
      setTimeout(() => { descInput.style.borderColor = ''; }, 1200);
      return;
    }

    extractBtn.disabled = true;
    extractBtn.querySelector('.btn-label').textContent = 'Extracting...';

    // Small delay for perceived responsiveness
    setTimeout(() => {
      currentTracks = TracklistParser.parse(text);
      renderTracks(currentTracks);

      extractBtn.disabled = false;
      extractBtn.querySelector('.btn-label').textContent = 'Extract Tracklist';
    }, 120);
  }

  // ── Clear ──────────────────────────────────────────────────────────────
  function clear() {
    descInput.value = '';
    currentTracks = [];
    tracklist.innerHTML = '';
    showOnly(emptyState);
    descInput.focus();
  }

  // ── Copy single track (called from inline onclick) ─────────────────────
  window.copySingle = function(i) {
    const t = currentTracks[i];
    if (!t) return;
    const parts = [t.artist, t.title].filter(Boolean).join(' - ');
    const time = t.time ? `[${t.time}] ` : '';
    navigator.clipboard.writeText(time + parts).catch(() => {});
  };

  // ── Copy all ───────────────────────────────────────────────────────────
  window.copyAll = function() {
    if (!currentTracks.length) return;
    const text = currentTracks.map(t => {
      const parts = [t.artist, t.title].filter(Boolean).join(' - ');
      const time = t.time ? `[${t.time}] ` : '';
      return `${t.num}. ${time}${parts}`;
    }).join('\n');

    navigator.clipboard.writeText(text).then(() => {
      const original = copyAllBtn.innerHTML;
      copyAllBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Copied!`;
      setTimeout(() => { copyAllBtn.innerHTML = original; }, 2000);
    }).catch(() => {});
  };

  // ── Export .txt ────────────────────────────────────────────────────────
  window.exportTxt = function() {
    if (!currentTracks.length) return;
    const lines = [
      'TRACKLIST',
      '─'.repeat(50),
      '',
      ...currentTracks.map(t => {
        const parts = [t.artist, t.title].filter(Boolean).join(' - ');
        const time = t.time ? `[${t.time}] ` : '';
        return `${t.num}. ${time}${parts}`;
      }),
      '',
      `─`.repeat(50),
      `Extracted with TRACKLIST — github.com/your-username/tracklist-extractor`
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tracklist.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ── Event listeners ────────────────────────────────────────────────────
  extractBtn.addEventListener('click', extract);
  clearBtn.addEventListener('click', clear);

  // Ctrl+Enter to extract
  descInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) extract();
  });

  // Init — show empty state
  showOnly(emptyState);

})();
