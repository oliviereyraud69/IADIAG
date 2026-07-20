/* Réunion IA — enregistrement + transcription on-device + compte-rendu IA
   Aucune dépendance externe. Tout le stockage est local (IndexedDB). */

(() => {
  'use strict';

  // ---------------------------------------------------------------------
  // IndexedDB helper
  // ---------------------------------------------------------------------
  const DB_NAME = 'meeting-recorder';
  const STORE = 'recordings';
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function dbPut(record) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function dbGetAll() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbGet(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbDelete(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // ---------------------------------------------------------------------
  // Utils
  // ---------------------------------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');

  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function fmtDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  function toast(msg) {
    let el = $('#toast-el');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast-el';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Collapse immediate word/phrase repeats speech APIs sometimes emit,
  // and normalise whitespace — keeps the transcript sent to the API lean.
  function cleanTranscript(raw) {
    let t = (raw || '').replace(/\s+/g, ' ').trim();
    t = t.replace(/\b(\w+)(\s+\1\b){1,}/gi, '$1');
    return t;
  }

  // Tiny markdown → HTML renderer (headers, bold, bullet/numbered lists, paragraphs).
  // Enough for the structured CR Claude returns, no external library needed.
  function renderMarkdown(md) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = esc(md || '').split('\n');
    let html = '';
    let inList = false;
    for (let line of lines) {
      const bullet = /^\s*[-*]\s+(.*)/.exec(line);
      const heading = /^(#{1,3})\s+(.*)/.exec(line);
      if (bullet) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${inlineMd(bullet[1])}</li>`;
        continue;
      }
      if (inList) { html += '</ul>'; inList = false; }
      if (heading) {
        const level = heading[1].length + 2; // h3/h4/h5
        html += `<h${level}>${inlineMd(heading[2])}</h${level}>`;
      } else if (line.trim() === '') {
        // skip
      } else {
        html += `<p>${inlineMd(line)}</p>`;
      }
    }
    if (inList) html += '</ul>';
    return html;
  }
  function inlineMd(s) {
    return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function markdownToPlainText(md) {
    return (md || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,3}\s+/gm, '').trim();
  }

  // ---------------------------------------------------------------------
  // Settings (localStorage)
  // ---------------------------------------------------------------------
  const settings = {
    get lang() { return localStorage.getItem('mr_lang') || 'fr-FR'; },
    set lang(v) { localStorage.setItem('mr_lang', v); },
  };

  // Instructions pasted into Claude.ai along with the transcript — same structured,
  // token-lean format whether generated via API or read by a human in claude.ai.
  const SUMMARY_INSTRUCTIONS = `Tu rédiges des comptes-rendus de réunion en français à partir d'une transcription brute issue de reconnaissance vocale (donc imparfaite, avec hésitations et répétitions).

Réponds UNIQUEMENT en Markdown, avec exactement cette structure, sans texte avant ni après :

## Résumé
(3 à 5 phrases maximum, l'essentiel seulement)

## Décisions
- ...

## Actions
- [Responsable ou "Non précisé"] Action — échéance si mentionnée, sinon "Non précisée"

## Points de vigilance / Questions ouvertes
- ...

Règles strictes :
- Sois synthétique : ne recopie jamais la transcription, ne paraphrase pas en boucle.
- Ignore hésitations, répétitions et erreurs de transcription évidentes.
- N'invente aucune information absente de la transcription.
- Si une section n'a rien à afficher, écris "- Aucune".`;

  function buildSummaryPrompt(record) {
    return [
      SUMMARY_INSTRUCTIONS,
      '',
      `Titre: ${record.title}`,
      `Date: ${new Date(record.createdAt).toLocaleString('fr-FR')}`,
      `Durée: ${fmtDuration(record.durationSec)}`,
      '',
      'Transcription:',
      record.transcript.trim(),
    ].join('\n');
  }

  // ---------------------------------------------------------------------
  // Recorder controller
  // ---------------------------------------------------------------------
  const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;

  const recorder = {
    stream: null,
    mediaRecorder: null,
    chunks: [],
    mimeType: '',
    recognition: null,
    recognizing: false,
    manualStop: true,
    consecutiveErrors: 0,
    finalTranscript: '',
    interimTranscript: '',
    startTime: 0,
    pausedAt: 0,
    pausedTotal: 0,
    paused: false,
    timerHandle: null,
    audioCtx: null,
    analyser: null,
    levelHandle: null,
    onTick: null,
    onLevel: null,
    onTranscript: null,

    pickMimeType() {
      const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
      for (const c of candidates) {
        if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c)) return c;
      }
      return '';
    },

    async start() {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      this.mimeType = this.pickMimeType();
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(this.stream, this.mimeType ? { mimeType: this.mimeType } : undefined);
      this.mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) this.chunks.push(e.data); };
      this.mediaRecorder.start(1000);

      this.startTime = Date.now();
      this.pausedTotal = 0;
      this.paused = false;
      this.finalTranscript = '';
      this.interimTranscript = '';

      this.setupLevelMeter();
      this.setupRecognition();

      this.timerHandle = setInterval(() => {
        if (this.onTick) this.onTick(this.elapsedSec());
      }, 250);
    },

    elapsedSec() {
      const end = this.paused ? this.pausedAt : Date.now();
      return (end - this.startTime - this.pausedTotal) / 1000;
    },

    setupLevelMeter() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioCtx();
        const source = this.audioCtx.createMediaStreamSource(this.stream);
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);
        const data = new Uint8Array(this.analyser.frequencyBinCount);
        const loop = () => {
          this.analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
          const level = Math.min(1, Math.sqrt(sum / data.length) * 4);
          if (this.onLevel) this.onLevel(this.paused ? 0 : level);
          this.levelHandle = requestAnimationFrame(loop);
        };
        loop();
      } catch (err) {
        console.warn('Level meter unavailable', err);
      }
    },

    setupRecognition() {
      if (!SpeechRecognitionCtor) return;
      this.manualStop = false;
      this.consecutiveErrors = 0;
      this.startRecognitionInstance();
    },

    startRecognitionInstance() {
      if (!SpeechRecognitionCtor || this.manualStop) return;
      const rec = new SpeechRecognitionCtor();
      rec.lang = settings.lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            this.finalTranscript += (this.finalTranscript ? ' ' : '') + res[0].transcript.trim();
            this.consecutiveErrors = 0;
          } else {
            interim += res[0].transcript;
          }
        }
        this.interimTranscript = interim;
        if (this.onTranscript) this.onTranscript(this.finalTranscript, this.interimTranscript);
      };
      rec.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        this.consecutiveErrors++;
        console.warn('SpeechRecognition error', e.error);
      };
      rec.onend = () => {
        this.recognizing = false;
        if (this.manualStop || this.paused) return;
        if (this.consecutiveErrors >= 8) {
          console.warn('Transcription interrompue après trop d\'erreurs — audio toujours enregistré.');
          return;
        }
        setTimeout(() => this.startRecognitionInstance(), 250);
      };
      this.recognition = rec;
      try { rec.start(); this.recognizing = true; } catch (err) { console.warn(err); }
    },

    pause() {
      if (this.paused) return;
      this.paused = true;
      this.pausedAt = Date.now();
      try { this.mediaRecorder && this.mediaRecorder.state === 'recording' && this.mediaRecorder.pause(); } catch (e) {}
      try { this.recognition && this.recognition.stop(); } catch (e) {}
    },

    resume() {
      if (!this.paused) return;
      this.pausedTotal += Date.now() - this.pausedAt;
      this.paused = false;
      try { this.mediaRecorder && this.mediaRecorder.state === 'paused' && this.mediaRecorder.resume(); } catch (e) {}
      if (SpeechRecognitionCtor) this.startRecognitionInstance();
    },

    async stop() {
      this.manualStop = true;
      clearInterval(this.timerHandle);
      if (this.levelHandle) cancelAnimationFrame(this.levelHandle);
      try { this.recognition && this.recognition.stop(); } catch (e) {}
      if (this.audioCtx) { try { await this.audioCtx.close(); } catch (e) {} }

      const durationSec = this.elapsedSec();
      const blob = await new Promise((resolve) => {
        this.mediaRecorder.onstop = () => resolve(new Blob(this.chunks, { type: this.mimeType || 'audio/webm' }));
        if (this.mediaRecorder.state !== 'inactive') this.mediaRecorder.stop();
        else resolve(new Blob(this.chunks, { type: this.mimeType || 'audio/webm' }));
      });
      this.stream.getTracks().forEach((t) => t.stop());

      return {
        blob,
        mimeType: this.mimeType || 'audio/webm',
        durationSec,
        transcript: cleanTranscript(this.finalTranscript),
      };
    },

    discard() {
      this.manualStop = true;
      clearInterval(this.timerHandle);
      if (this.levelHandle) cancelAnimationFrame(this.levelHandle);
      try { this.recognition && this.recognition.stop(); } catch (e) {}
      try { this.mediaRecorder && this.mediaRecorder.state !== 'inactive' && this.mediaRecorder.stop(); } catch (e) {}
      if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
      if (this.audioCtx) { try { this.audioCtx.close(); } catch (e) {} }
    },
  };

  // ---------------------------------------------------------------------
  // Router
  // ---------------------------------------------------------------------
  let activeObjectUrl = null;
  let recordingInProgress = false;

  function route() {
    const hash = location.hash || '#/';
    if (activeObjectUrl) { URL.revokeObjectURL(activeObjectUrl); activeObjectUrl = null; }

    if (hash === '#/record') return renderRecord();
    if (hash === '#/settings') return renderSettings();
    const m = /^#\/r\/(.+)$/.exec(hash);
    if (m) return renderDetail(m[1]);
    return renderHome();
  }
  window.addEventListener('hashchange', () => {
    if (recordingInProgress && location.hash !== '#/record') {
      // Safety net: don't silently lose an in-progress recording on back-navigation.
      finishRecording(false);
    }
    route();
  });

  // ---------------------------------------------------------------------
  // Home
  // ---------------------------------------------------------------------
  async function renderHome() {
    app.innerHTML = '';
    app.appendChild(document.importNode($('#tpl-home').content, true));
    $('#btn-new-recording').addEventListener('click', () => { location.hash = '#/record'; });
    $('#btn-settings').addEventListener('click', () => { location.hash = '#/settings'; });

    const list = $('#recording-list');
    const records = (await dbGetAll()).sort((a, b) => b.createdAt - a.createdAt);
    $('#empty-state').hidden = records.length > 0;
    for (const r of records) {
      const card = document.createElement('div');
      card.className = 'rec-card';
      card.innerHTML = `
        <div class="rec-card-top">
          <span class="rec-card-title">${escapeHtml(r.title || 'Réunion sans titre')}</span>
          <span class="rec-card-duration">${fmtDuration(r.durationSec)}</span>
        </div>
        <div class="rec-card-meta">
          <span>${fmtDate(r.createdAt)}</span>
          <span class="badge-status ${r.summary ? 'ready' : 'pending'}">${r.summary ? 'CR prêt' : 'Sans CR'}</span>
        </div>`;
      card.addEventListener('click', () => { location.hash = '#/r/' + r.id; });
      list.appendChild(card);
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // ---------------------------------------------------------------------
  // Record screen
  // ---------------------------------------------------------------------
  let pendingRecording = null; // result of recorder.stop(), awaiting title + save

  function renderRecord() {
    app.innerHTML = '';
    app.appendChild(document.importNode($('#tpl-record').content, true));

    const statusEl = $('#rec-status');
    const timerEl = $('#rec-timer');
    const liveEl = $('#live-transcript');
    const hintEl = $('#rec-hint');
    const dot = $('#level-dot');
    const ring = $('#level-ring');
    const btnToggle = $('#btn-toggle-record');
    const btnPause = $('#btn-pause-resume');
    const btnStop = $('#btn-stop-record');

    if (!SpeechRecognitionCtor) {
      hintEl.textContent = "Reconnaissance vocale indisponible sur ce navigateur — l'audio sera enregistré sans transcription automatique.";
    }

    $('#btn-cancel-record').addEventListener('click', () => {
      if (recordingInProgress) {
        if (!confirm('Abandonner cet enregistrement ?')) return;
        recorder.discard();
        recordingInProgress = false;
      }
      location.hash = '#/';
    });

    btnToggle.addEventListener('click', async () => {
      try {
        await recorder.start();
      } catch (err) {
        console.error(err);
        toast("Micro inaccessible — vérifie les autorisations.");
        return;
      }
      recordingInProgress = true;
      statusEl.textContent = 'Enregistrement…';
      btnToggle.hidden = true;
      btnStop.hidden = false;
      btnPause.hidden = false;

      recorder.onTick = (sec) => { timerEl.textContent = fmtDuration(sec); };
      recorder.onLevel = (level) => {
        dot.style.transform = `scale(${1 + level * 0.5})`;
        ring.style.boxShadow = `0 0 ${20 + level * 40}px rgba(124,58,237,${0.15 + level * 0.35})`;
      };
      recorder.onTranscript = (final, interim) => {
        liveEl.textContent = (final + ' ' + interim).trim().slice(-260);
      };
    });

    btnPause.addEventListener('click', () => {
      if (recorder.paused) {
        recorder.resume();
        btnPause.textContent = '⏸️';
        statusEl.textContent = 'Enregistrement…';
      } else {
        recorder.pause();
        btnPause.textContent = '▶️';
        statusEl.textContent = 'En pause';
      }
    });

    btnStop.addEventListener('click', () => finishRecording(true));
  }

  async function finishRecording(navigateToDetail) {
    if (!recordingInProgress) return;
    recordingInProgress = false;
    const result = await recorder.stop();
    if (result.durationSec < 0.5) { toast('Enregistrement trop court, ignoré.'); location.hash = '#/'; return; }

    const record = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())),
      title: 'Réunion du ' + new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long' }),
      createdAt: Date.now(),
      durationSec: result.durationSec,
      audioBlob: result.blob,
      mimeType: result.mimeType,
      transcript: result.transcript,
      summary: '',
    };
    await dbPut(record);
    toast('Enregistrement sauvegardé.');
    if (navigateToDetail) location.hash = '#/r/' + record.id;
    else route();
  }

  // ---------------------------------------------------------------------
  // Detail screen
  // ---------------------------------------------------------------------
  async function renderDetail(id) {
    const record = await dbGet(id);
    if (!record) { location.hash = '#/'; return; }

    app.innerHTML = '';
    app.appendChild(document.importNode($('#tpl-detail').content, true));

    $('#btn-back').addEventListener('click', () => { location.hash = '#/'; });
    const titleLabel = $('#detail-title-label');
    titleLabel.textContent = record.title;

    const titleInput = $('#detail-title-input');
    titleInput.value = record.title;
    titleInput.addEventListener('change', async () => {
      record.title = titleInput.value.trim() || record.title;
      await dbPut(record);
      if (titleLabel.isConnected) titleLabel.textContent = record.title;
    });

    $('#detail-meta').textContent = `${fmtDate(record.createdAt)} · ${fmtDuration(record.durationSec)}`;

    $('#btn-delete').addEventListener('click', async () => {
      if (!confirm('Supprimer définitivement cet enregistrement ?')) return;
      await dbDelete(id);
      location.hash = '#/';
    });

    const audioEl = $('#audio-player');
    if (record.audioBlob) {
      activeObjectUrl = URL.createObjectURL(record.audioBlob);
      audioEl.src = activeObjectUrl;
    }

    const summaryContent = $('#summary-content');
    const summaryActions = $('#summary-actions');
    const summaryEmptyActions = $('#summary-empty-actions');
    const pasteBox = $('#paste-box');
    const pasteTextarea = $('#paste-textarea');
    const renderSummary = () => {
      summaryContent.innerHTML = record.summary ? renderMarkdown(record.summary) : '';
      summaryActions.hidden = !record.summary;
      summaryEmptyActions.hidden = !!record.summary;
    };
    renderSummary();

    async function copyPromptToClaude() {
      if (!record.transcript || !record.transcript.trim()) {
        toast('Aucune transcription disponible pour cet enregistrement.');
        return;
      }
      // window.open must stay the first statement so Safari still associates
      // the popup with this click — an await before it can get it blocked.
      window.open('https://claude.ai/new', '_blank');
      try {
        await navigator.clipboard.writeText(buildSummaryPrompt(record));
        toast('Prompt copié — colle-le dans l\'onglet Claude.ai ouvert.');
      } catch (err) {
        toast('Copie automatique impossible — réessaie ou copie la transcription manuellement.');
      }
    }
    $('#btn-copy-prompt').addEventListener('click', copyPromptToClaude);
    $('#btn-copy-prompt-2').addEventListener('click', copyPromptToClaude);

    const openPasteBox = (prefill) => {
      pasteTextarea.value = prefill || '';
      pasteBox.hidden = false;
      pasteTextarea.focus();
    };
    $('#btn-paste-summary').addEventListener('click', () => openPasteBox(''));
    $('#btn-edit-summary').addEventListener('click', () => openPasteBox(record.summary));
    $('#btn-cancel-paste').addEventListener('click', () => { pasteBox.hidden = true; });
    $('#btn-save-pasted').addEventListener('click', async () => {
      const text = pasteTextarea.value.trim();
      if (!text) { toast('Rien à enregistrer.'); return; }
      record.summary = text;
      await dbPut(record);
      pasteBox.hidden = true;
      renderSummary();
      toast('Compte-rendu enregistré.');
    });

    $('#btn-copy-summary').addEventListener('click', async () => {
      await navigator.clipboard.writeText(markdownToPlainText(record.summary));
      toast('Copié dans le presse-papiers.');
    });
    $('#btn-share-summary').addEventListener('click', async () => {
      const text = markdownToPlainText(record.summary);
      if (navigator.share) {
        try { await navigator.share({ title: record.title, text }); } catch (e) {}
      } else {
        await navigator.clipboard.writeText(text);
        toast('Partage indisponible — copié à la place.');
      }
    });

    const transcriptContent = $('#transcript-content');
    transcriptContent.textContent = record.transcript || '(pas de transcription)';
    $('#transcript-toggle').addEventListener('click', () => {
      const hidden = transcriptContent.hidden;
      transcriptContent.hidden = !hidden;
      $('#transcript-chevron').classList.toggle('open', hidden);
    });
  }

  // ---------------------------------------------------------------------
  // Settings screen
  // ---------------------------------------------------------------------
  function renderSettings() {
    app.innerHTML = '';
    app.appendChild(document.importNode($('#tpl-settings').content, true));
    $('#btn-back-settings').addEventListener('click', () => { location.hash = '#/'; });

    const langSelect = $('#lang-select');
    langSelect.value = settings.lang;
    langSelect.addEventListener('change', () => { settings.lang = langSelect.value; });
  }

  // ---------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------
  route();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((err) => console.warn('SW registration failed', err));
    });
  }
})();
