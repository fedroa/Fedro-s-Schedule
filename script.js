// ===================== CURRICULUM DATA (official syllabus) =====================
// Static data reflecting the Wuhan University MIB syllabus. Each course gets a
// stable id so checked-state and any auto-added course card stay linked to it.
const CURRICULUM_DATA = [
  {
    id: 'sem1', seal: '壹', eyebrow: 'Semester One', title: 'Foundations & Language', totalCredits: 15,
    courses: [
      { key: 'chinese-language', catClass: 'public', catLabel: 'Public Courses', name: 'Chinese Language', credit: 3 },
      { key: 'overview-of-china', catClass: 'public', catLabel: 'Public Courses', name: 'Overview of China', credit: 2 },
      { key: 'essence-of-economics', catClass: 'core', catLabel: 'Core Professional', name: 'Essence of Economics for International Business', credit: 2 },
      { key: 'intl-investment', catClass: 'core', catLabel: 'Core Professional', name: 'International Investment and Multinational Management', credit: 2 },
      { key: 'intl-business-environment', catClass: 'core', catLabel: 'Core Professional', name: 'International Business Environment', credit: 2 },
      { key: 'thesis-writing-guide', catClass: 'designated', catLabel: 'Designated Elective', name: 'Thesis Writing Guide', credit: 1 },
      { key: 'academic-ethics', catClass: 'public', catLabel: 'Public Elective', name: 'Academic Ethics and Regulations', credit: 1 },
      { key: 'data-science-tools', catClass: 'elective', catLabel: 'Elective', name: 'Modern Tools and Applications of Data Science in International Business', credit: 2 }
    ]
  },
  {
    id: 'sem2', seal: '贰', eyebrow: 'Semester Two', title: 'Core Practice & ESG', totalCredits: 14,
    courses: [
      { key: 'intl-business', catClass: 'core', catLabel: 'Core Professional', name: 'International Business', credit: 2 },
      { key: 'digital-trade', catClass: 'core', catLabel: 'Core Professional', name: 'Digital Trade', credit: 2 },
      { key: 'intl-negotiations', catClass: 'core', catLabel: 'Core Professional', name: 'International Business Negotiations', credit: 2 },
      { key: 'intl-business-law', catClass: 'core', catLabel: 'Core Professional', name: 'International Business Law', credit: 2 },
      { key: 'esg-global-marketing', catClass: 'elective', catLabel: 'Elective', name: 'ESG and Global Marketing', credit: 2 },
      { key: 'esg-multinational-mgmt', catClass: 'elective', catLabel: 'Elective', name: 'ESG and Multinational Management', credit: 2 },
      { key: 'esg-disclosure', catClass: 'elective', catLabel: 'Elective', name: 'ESG Disclosure and International Accounting', credit: 2 },
      { key: 'thesis-proposal', catClass: 'practical', catLabel: 'Required Practical', name: 'Thesis Proposal', credit: null }
    ]
  },
  {
    id: 'sem3', seal: '叁', eyebrow: 'Semester Three', title: 'Thesis Progress', totalCredits: null,
    courses: [
      { key: 'thesis-midterm', catClass: 'practical', catLabel: 'Required Practical', name: 'Middle Term Report of Thesis Writing', credit: null }
    ]
  },
  {
    id: 'sem4', seal: '肆', eyebrow: 'Semester Four', title: 'Thesis Defense', totalCredits: null,
    courses: [
      { key: 'thesis', catClass: 'practical', catLabel: 'Required Practical', name: 'Thesis', credit: null }
    ]
  },
  {
    id: 'ongoing', seal: '通', eyebrow: 'Throughout the Semesters', title: 'Running Alongside', totalCredits: 7,
    courses: [
      { key: 'frontier-lecture', catClass: 'designated', catLabel: 'Designated Elective', name: 'Lecture on Frontier Developments in Industry', credit: 1, span: 'Sem 1–2' },
      { key: 'professional-practices', catClass: 'practical', catLabel: 'Required Practical', name: 'Professional Practices', credit: 6, span: 'Sem 1–4' }
    ]
  }
];

// Flatten with a stable id per course: "<semId>__<key>"
const CURRICULUM_INDEX = {};
CURRICULUM_DATA.forEach(block => {
  block.courses.forEach(c => {
    const id = `${block.id}__${c.key}`;
    CURRICULUM_INDEX[id] = { id, semId: block.id, semTitle: block.eyebrow, ...c };
  });
});

const CURRICULUM_TOTAL_CREDITS = CURRICULUM_DATA.reduce((sum, block) => {
  return sum + block.courses.reduce((s, c) => s + (c.credit || 0), 0);
}, 0);

function curriculumAutoNote(meta){
  return `Kurikulum resmi · ${meta.semTitle} · ${meta.catLabel}${meta.credit ? ' · ' + meta.credit + ' SKS' : ''}`;
}

// ===================== STORAGE HELPERS =====================
const STORAGE_KEY = 'mib_companion_data_v1';

function loadData(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){ /* storage unavailable, fall back to in-memory */ }
  return null;
}

function defaultData(){
  return {
    courses: [],
    schedule: [],
    notes: [],
    history: [],
    curriculumChecked: {}
  };
}

let state = loadData() || defaultData();
// migrate older saved data that predates the curriculum feature
if(!state.curriculumChecked) state.curriculumChecked = {};

function saveData(){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }catch(e){ /* storage unavailable, data stays in-memory for this session */ }
}

function uid(){
  return Math.random().toString(36).slice(2,9);
}

// ===================== NAVIGATION =====================
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

navItems.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    navItems.forEach(b=>b.classList.remove('is-active'));
    views.forEach(v=>v.classList.remove('is-active'));
    btn.classList.add('is-active');
    document.getElementById('view-' + btn.dataset.view).classList.add('is-active');
  });
});

// ===================== MODAL HELPERS =====================
function openModal(id){ document.getElementById(id).classList.add('is-active'); }
function closeModal(id){ document.getElementById(id).classList.remove('is-active'); }

document.querySelectorAll('.modal-overlay').forEach(overlay=>{
  overlay.addEventListener('click', e=>{
    if(e.target === overlay) overlay.classList.remove('is-active');
  });
});

// ===================== KURIKULUM (curriculum tracker) =====================
function renderKurikulum(){
  const wrap = document.getElementById('kurikulum-blocks');
  wrap.innerHTML = '';

  // sem3 & sem4 render side-by-side like the original layout
  const pairIds = ['sem3', 'sem4'];
  const pairBlocks = CURRICULUM_DATA.filter(b => pairIds.includes(b.id));
  const singleBlocks = CURRICULUM_DATA.filter(b => !pairIds.includes(b.id));

  function renderBlock(block){
    const rows = block.courses.map(c=>{
      const id = `${block.id}__${c.key}`;
      const checked = !!state.curriculumChecked[id];
      const spanCell = c.span ? `<td class="span-badge">${c.span}</td>` : '';
      return `
        <tr>
          <td><span class="tag tag--${c.catClass}">${escapeHtml(c.catLabel)}</span></td>
          <td>${escapeHtml(c.name)}</td>
          <td class="num">${c.credit != null ? c.credit : '—'}</td>
          ${spanCell}
          <td class="check"><input type="checkbox" class="curr-check" data-id="${id}" ${checked ? 'checked' : ''}></td>
        </tr>`;
    }).join('');

    const hasSpan = block.courses.some(c => c.span);
    const spanHeader = hasSpan ? '<th>Spans</th>' : '';
    const sealClass = block.id === 'ongoing' ? 'seal seal--bamboo' : 'seal';

    return `
      <div class="term-block">
        <div class="term-block__head">
          <div class="${sealClass}">${block.seal}</div>
          <div>
            <p class="term-block__eyebrow">${escapeHtml(block.eyebrow)}</p>
            <h3>${escapeHtml(block.title)}</h3>
          </div>
          <div class="term-block__credit">${block.totalCredits != null ? block.totalCredits : '—'}<span>credits</span></div>
        </div>
        <table class="course-table">
          <thead><tr><th>Category</th><th>Course</th><th class="num">Credit</th>${spanHeader}<th class="check">Done</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  singleBlocks.forEach((block, i)=>{
    wrap.insertAdjacentHTML('beforeend', renderBlock(block));
    // drop the sem3/sem4 pair in right after semester two
    if(block.id === 'sem2'){
      const pairHtml = `<div class="term-pair">${pairBlocks.map(renderBlock).join('')}</div>`;
      wrap.insertAdjacentHTML('beforeend', pairHtml);
    }
  });

  wrap.querySelectorAll('.curr-check').forEach(cb=>{
    cb.addEventListener('change', ()=> onCurriculumToggle(cb.dataset.id, cb.checked));
  });

  updateCurriculumStats();
}

function onCurriculumToggle(id, checked){
  const meta = CURRICULUM_INDEX[id];
  if(!meta) return;

  state.curriculumChecked[id] = checked;

  if(checked){
    const exists = state.courses.find(c => c.curriculumId === id);
    if(!exists){
      state.courses.push({
        id: uid(),
        curriculumId: id,
        name: meta.name,
        lecturer: '',
        note: curriculumAutoNote(meta),
        topics: [],
        autoAdded: true
      });
    }
  } else {
    const idx = state.courses.findIndex(c => c.curriculumId === id);
    if(idx > -1){
      const course = state.courses[idx];
      const untouched = course.autoAdded
        && !course.lecturer
        && course.note === curriculumAutoNote(meta)
        && course.topics.length === 0;
      // Only auto-remove if the person never added anything of their own to it —
      // otherwise unchecking just unchecks; their notes/topics are kept safe.
      if(untouched){
        state.courses.splice(idx, 1);
      }
    }
  }

  saveData();
  renderAll();
}

function updateCurriculumStats(){
  let done = 0;
  Object.keys(state.curriculumChecked).forEach(id=>{
    if(!state.curriculumChecked[id]) return;
    const meta = CURRICULUM_INDEX[id];
    if(meta && meta.credit) done += meta.credit;
  });
  document.getElementById('kurikulum-credits-done').textContent = done;
  document.getElementById('kurikulum-credits-total').textContent = CURRICULUM_TOTAL_CREDITS;
  document.getElementById('stat-credits').innerHTML = `${done}<span class="stat-value-of">/${CURRICULUM_TOTAL_CREDITS}</span>`;
}

// ===================== COURSES =====================
let editingCourseId = null;

function openCourseModal(courseId){
  editingCourseId = courseId || null;
  const course = state.courses.find(c=>c.id===courseId);
  document.getElementById('course-modal-title').textContent = course ? 'Edit mata kuliah' : 'Mata kuliah baru';
  document.getElementById('course-name').value = course ? course.name : '';
  document.getElementById('course-lecturer').value = course ? course.lecturer : '';
  document.getElementById('course-note').value = course ? course.note : '';
  openModal('course-modal');
}

document.getElementById('btn-add-course').addEventListener('click', ()=>openCourseModal(null));
document.getElementById('btn-add-course-dash').addEventListener('click', ()=>openCourseModal(null));
document.getElementById('course-modal-cancel').addEventListener('click', ()=>closeModal('course-modal'));

document.getElementById('course-modal-save').addEventListener('click', ()=>{
  const name = document.getElementById('course-name').value.trim();
  if(!name) return;
  const lecturer = document.getElementById('course-lecturer').value.trim();
  const note = document.getElementById('course-note').value.trim();

  if(editingCourseId){
    const course = state.courses.find(c=>c.id===editingCourseId);
    course.name = name; course.lecturer = lecturer; course.note = note;
    // once the person edits an auto-added course by hand, stop treating it as
    // "untouched" so unchecking the curriculum box won't silently delete it
    course.autoAdded = false;
  }else{
    state.courses.push({ id: uid(), name, lecturer, note, topics: [] });
  }
  saveData();
  renderAll();
  closeModal('course-modal');
});

function deleteCourse(id){
  const course = state.courses.find(c=>c.id===id);
  // if it was linked to a curriculum item, uncheck that item too so the two stay in sync
  if(course && course.curriculumId){
    state.curriculumChecked[course.curriculumId] = false;
  }
  state.courses = state.courses.filter(c=>c.id!==id);
  saveData();
  renderAll();
}

// ---- topics ----
let editingTopicCourseId = null;

document.getElementById('topic-modal-cancel').addEventListener('click', ()=>closeModal('topic-modal'));
document.getElementById('topic-modal-save').addEventListener('click', ()=>{
  const week = document.getElementById('topic-week').value.trim();
  const title = document.getElementById('topic-title').value.trim();
  if(!title) return;
  const course = state.courses.find(c=>c.id===editingTopicCourseId);
  if(course){
    course.topics.push({ id: uid(), week: week || '-', title });
    course.autoAdded = false;
    saveData();
    renderAll();
  }
  document.getElementById('topic-week').value = '';
  document.getElementById('topic-title').value = '';
  closeModal('topic-modal');
});

function removeTopic(courseId, topicId){
  const course = state.courses.find(c=>c.id===courseId);
  if(course){
    course.topics = course.topics.filter(t=>t.id!==topicId);
    saveData();
    renderAll();
  }
}

function renderDashboardCourses(){
  const wrap = document.getElementById('dash-course-list');
  const hint = document.getElementById('dash-empty-hint');
  wrap.innerHTML = '';
  hint.style.display = state.courses.length ? 'none' : 'block';
  state.courses.forEach(course=>{
    const card = document.createElement('div');
    card.className = 'course-card';
    card.innerHTML = `
      ${course.curriculumId ? '<span class="badge-curriculum">Kurikulum</span>' : ''}
      <h3>${escapeHtml(course.name)}</h3>
      <p class="lecturer">${escapeHtml(course.lecturer || 'Dosen belum diisi')}</p>
      <p class="note">${escapeHtml(course.note || 'Belum ada catatan silabus.')}</p>
    `;
    wrap.appendChild(card);
  });
}

function renderCourseFullList(){
  const wrap = document.getElementById('course-full-list');
  wrap.innerHTML = '';
  if(!state.courses.length){
    wrap.innerHTML = '<p class="empty-hint">Belum ada mata kuliah. Klik "Mata kuliah baru", atau centang course di tab Kurikulum.</p>';
    return;
  }
  state.courses.forEach(course=>{
    const block = document.createElement('div');
    block.className = 'course-block';
    const topicsHtml = course.topics.map(t=>`
      <div class="topic-row">
        <span class="topic-week">Minggu ${escapeHtml(t.week)}</span>
        <span class="topic-title">${escapeHtml(t.title)}</span>
        <button class="topic-remove" data-course="${course.id}" data-topic="${t.id}" aria-label="Hapus topik">✕</button>
      </div>
    `).join('');

    block.innerHTML = `
      <div class="course-block-top">
        <div>
          ${course.curriculumId ? '<span class="badge-curriculum">Kurikulum</span>' : ''}
          <h3>${escapeHtml(course.name)}</h3>
          <p class="lecturer" style="margin:0;color:var(--ink-soft);font-size:12px">${escapeHtml(course.lecturer || 'Dosen belum diisi')}</p>
        </div>
        <div class="course-block-actions">
          <button class="btn btn-small" data-action="edit-course" data-id="${course.id}">Edit</button>
          <button class="btn btn-small" data-action="delete-course" data-id="${course.id}">Hapus</button>
        </div>
      </div>
      <p class="note">${escapeHtml(course.note || 'Belum ada catatan silabus.')}</p>
      <div class="topic-list">${topicsHtml || '<p class="empty-hint" style="text-align:left;padding:4px 0">Belum ada topik minggu.</p>'}</div>
      <button class="btn btn-small" data-action="add-topic" data-id="${course.id}" style="margin-top:10px">+ Tambah topik minggu</button>
    `;
    wrap.appendChild(block);
  });

  wrap.querySelectorAll('[data-action="edit-course"]').forEach(b=>
    b.addEventListener('click', ()=>openCourseModal(b.dataset.id)));
  wrap.querySelectorAll('[data-action="delete-course"]').forEach(b=>
    b.addEventListener('click', ()=>{ if(confirm('Hapus mata kuliah ini?')) deleteCourse(b.dataset.id); }));
  wrap.querySelectorAll('[data-action="add-topic"]').forEach(b=>
    b.addEventListener('click', ()=>{ editingTopicCourseId = b.dataset.id; openModal('topic-modal'); }));
  wrap.querySelectorAll('.topic-remove').forEach(b=>
    b.addEventListener('click', ()=>removeTopic(b.dataset.course, b.dataset.topic)));
}

// ===================== TRANSCRIPT & TRANSLATE =====================
function populateSessionSelect(){
  const sel = document.getElementById('transcript-session');
  sel.innerHTML = '<option value="">Pilih sesi...</option>';
  state.courses.forEach(course=>{
    const opt = document.createElement('option');
    opt.value = course.id;
    opt.textContent = course.name;
    sel.appendChild(opt);
  });
}

async function translateText(text, source, target){
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('Unable to contact the translation service');
  const data = await res.json();
  if(data && data.responseData && data.responseData.translatedText){
    return data.responseData.translatedText;
  }
  throw new Error('No translation results');
}

document.getElementById('btn-split-lines').addEventListener('click', ()=>{
  const raw = document.getElementById('transcript-input').value;
  const lines = raw.split('\n').map(l=>l.trim()).filter(Boolean);
  const wrap = document.getElementById('transcript-lines');
  wrap.innerHTML = '';
  lines.forEach(line=>{
    const div = document.createElement('div');
    div.className = 'transcript-line';
    div.innerHTML = `
      <p>${escapeHtml(line)}</p>
      <div class="line-actions">
        <button class="btn-text" data-action="translate-line">Translate this line</button>
        <button class="btn-text" data-action="ask-ai-line">Ask AI</button>
      </div>
      <div class="translation"></div>
    `;
    div.querySelector('[data-action="translate-line"]').addEventListener('click', async (e)=>{
      const translationEl = div.querySelector('.translation');
      e.target.textContent = 'Translating...';
      try{
        const source = document.getElementById('lookup-source').value;
        const target = document.getElementById('lookup-target').value;
        const result = await translateText(line, source, target);
        translationEl.textContent = result;
        translationEl.classList.add('is-visible');
        e.target.textContent = 'Translate this line';
      }catch(err){
        translationEl.textContent = 'Translation failed. Please try again.';
        translationEl.classList.add('is-visible');
        e.target.textContent = 'Translate this line';
      }
    });
    div.querySelector('[data-action="ask-ai-line"]').addEventListener('click', ()=>{
      const askInput = document.getElementById('ask-ai-input');
      askInput.value = `Explain this in the context of an International Business lecture: "${line}"`;
      document.getElementById('btn-ask-ai').click();
      document.querySelector('.ask-ai').scrollIntoView({ behavior:'smooth', block:'center' });
    });
    wrap.appendChild(div);
  });
  updateStats();
});

document.getElementById('btn-translate-all').addEventListener('click', ()=>{
  document.querySelectorAll('#transcript-lines [data-action="translate-line"]').forEach(btn=>btn.click());
});

// ---- Grid 2: quick lookup & translate (search or selected text) ----
const lookupInput = document.getElementById('lookup-input');
const lookupResult = document.getElementById('lookup-result');
const lookupHistoryList = document.getElementById('lookup-history-list');

document.querySelector('.transcript-panel').addEventListener('mouseup', ()=>{
  const selected = window.getSelection().toString().trim();
  if(selected){
    lookupInput.value = selected;
  }
});

async function runLookupTranslate(){
  const text = lookupInput.value.trim();
  if(!text) return;
  const source = document.getElementById('lookup-source').value;
  const target = document.getElementById('lookup-target').value;
  lookupResult.innerHTML = '<p class="empty-hint">Translating...</p>';
  try{
    const result = await translateText(text, source, target);
    lookupResult.innerHTML = `
      <p class="src">${escapeHtml(text)}</p>
      <p class="out">${escapeHtml(result)}</p>
    `;
    state.history.unshift({ id: uid(), src: text, out: result, pair: `${source}→${target}` });
    state.history = state.history.slice(0, 30);
    saveData();
    renderHistory();
  }catch(err){
    lookupResult.innerHTML = '<p class="empty-hint">Translation failed. Check your internet connection and try again.</p>';
  }
}

document.getElementById('btn-lookup-translate').addEventListener('click', runLookupTranslate);
lookupInput.addEventListener('keydown', e=>{ if(e.key === 'Enter') runLookupTranslate(); });

document.getElementById('btn-clear-history').addEventListener('click', ()=>{
  state.history = [];
  saveData();
  renderHistory();
});

function renderHistory(){
  lookupHistoryList.innerHTML = '';
  if(!state.history.length){
    lookupHistoryList.innerHTML = '<p class="empty-hint">Not history yet.</p>';
    return;
  }
  state.history.forEach(h=>{
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `<span class="h-src">${escapeHtml(h.src)}</span><span class="h-out">${escapeHtml(h.out)}</span>`;
    lookupHistoryList.appendChild(row);
  });
}

// ===================== SCHEDULE =====================
document.getElementById('btn-add-schedule').addEventListener('click', ()=>openModal('schedule-modal'));
document.getElementById('schedule-modal-cancel').addEventListener('click', ()=>closeModal('schedule-modal'));
document.getElementById('schedule-modal-save').addEventListener('click', ()=>{
  const title = document.getElementById('schedule-title').value.trim();
  const date = document.getElementById('schedule-date').value;
  if(!title) return;
  state.schedule.push({ id: uid(), title, date });
  state.schedule.sort((a,b)=> (a.date||'').localeCompare(b.date||''));
  saveData();
  renderAll();
  document.getElementById('schedule-title').value = '';
  document.getElementById('schedule-date').value = '';
  closeModal('schedule-modal');
});

function renderSchedule(){
  const wrap = document.getElementById('schedule-list');
  const hint = document.getElementById('schedule-empty-hint');
  wrap.innerHTML = '';
  hint.style.display = state.schedule.length ? 'none' : 'block';
  state.schedule.forEach(item=>{
    const row = document.createElement('div');
    row.className = 'schedule-item';
    row.innerHTML = `
      <span>${escapeHtml(item.title)}</span>
      <span class="schedule-date">${item.date ? escapeHtml(item.date) : 'Tanggal belum diisi'}</span>
      <button class="btn-text schedule-delete" data-action="delete-schedule" data-id="${item.id}">Hapus</button>
    `;
    wrap.appendChild(row);
  });
  wrap.querySelectorAll('[data-action="delete-schedule"]').forEach(b=>
    b.addEventListener('click', ()=>{
      if(confirm('Hapus agenda ini? Tindakan ini tidak bisa dibatalkan.')) deleteSchedule(b.dataset.id);
    })
  );
}

function deleteSchedule(id){
  state.schedule = state.schedule.filter(s => s.id !== id);
  saveData();
  renderAll();
}

// ===================== NOTES =====================
document.getElementById('btn-add-note').addEventListener('click', ()=>openModal('note-modal'));
document.getElementById('note-modal-cancel').addEventListener('click', ()=>closeModal('note-modal'));
document.getElementById('note-modal-save').addEventListener('click', ()=>{
  const title = document.getElementById('note-title').value.trim();
  const body = document.getElementById('note-body').value.trim();
  if(!title) return;
  state.notes.push({ id: uid(), title, body });
  saveData();
  renderAll();
  document.getElementById('note-title').value = '';
  document.getElementById('note-body').value = '';
  closeModal('note-modal');
});

function renderNotes(){
  const wrap = document.getElementById('notes-grid');
  const hint = document.getElementById('notes-empty-hint');
  wrap.innerHTML = '';
  hint.style.display = state.notes.length ? 'none' : 'block';
  state.notes.forEach(note=>{
    const card = document.createElement('div');
    card.className = 'note-card';
    card.innerHTML = `
      <button class="note-delete" data-action="delete-note" data-id="${note.id}" aria-label="Hapus catatan">✕</button>
      <h3>${escapeHtml(note.title)}</h3>
      <p>${escapeHtml(note.body)}</p>
    `;
    wrap.appendChild(card);
  });
  wrap.querySelectorAll('[data-action="delete-note"]').forEach(b=>
    b.addEventListener('click', ()=>{
      if(confirm('Hapus catatan ini? Tindakan ini tidak bisa dibatalkan.')) deleteNote(b.dataset.id);
    })
  );
}

function deleteNote(id){
  state.notes = state.notes.filter(n => n.id !== id);
  saveData();
  renderAll();
}

// ===================== STATS =====================
function updateStats(){
  document.getElementById('stat-courses').textContent = state.courses.length;
  document.getElementById('stat-sessions').textContent = document.querySelectorAll('.transcript-line').length;
  document.getElementById('stat-notes').textContent = state.notes.length;
  updateCurriculumStats();
}

// ===================== UTIL =====================
function escapeHtml(str){
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ===================== VOICE RECORDING (browser-native, free, no API key) =====================
// Uses the Web Speech API built into Chrome/Edge (desktop & Android). It needs
// no API key at all, which matters for a static site like this one — any key
// (Claude's included) placed in front-end JS would be visible to anyone who
// views the page source, so a client-side key is not a safe option here.
function initRecording(){
  const btnRecord = document.getElementById('btn-record');
  const langSelect = document.getElementById('record-lang');
  const statusEl = document.getElementById('record-status');
  const textarea = document.getElementById('transcript-input');

  const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

  if(!SpeechRecognitionAPI){
    btnRecord.disabled = true;
    btnRecord.textContent = '🎤 Not supported on this browser';
    statusEl.textContent = 'Voice recording needs Chrome or Edge (desktop or Android). Safari/Firefox aren\u2019t supported yet — you can still paste text manually.';
    return;
  }

  let recognition = null;
  let isRecording = false;
  let baseText = '';

  btnRecord.addEventListener('click', ()=>{
    if(isRecording){
      recognition.stop();
      return;
    }

    recognition = new SpeechRecognitionAPI();
    recognition.lang = langSelect.value;
    recognition.continuous = true;
    recognition.interimResults = true;

    baseText = textarea.value ? textarea.value.replace(/\s+$/,'') + '\n' : '';

    recognition.onstart = ()=>{
      isRecording = true;
      btnRecord.textContent = '⏹ Stop recording';
      btnRecord.classList.add('is-recording');
      langSelect.disabled = true;
      statusEl.textContent = 'Listening... speak near the microphone.';
    };

    recognition.onresult = (event)=>{
      let finalChunk = '';
      let interimChunk = '';
      for(let i = event.resultIndex; i < event.results.length; i++){
        const piece = event.results[i][0].transcript;
        if(event.results[i].isFinal){
          finalChunk += piece + ' ';
        }else{
          interimChunk += piece;
        }
      }
      if(finalChunk) baseText += finalChunk;
      textarea.value = baseText + interimChunk;
      textarea.scrollTop = textarea.scrollHeight;
    };

    recognition.onerror = (event)=>{
      let msg = 'Recording error: ' + event.error + '.';
      if(event.error === 'not-allowed' || event.error === 'service-not-allowed'){
        msg = 'Microphone access was blocked. Please allow microphone permission for this site and try again.';
      }else if(event.error === 'no-speech'){
        msg = 'No speech detected. Tap the button again when you\u2019re ready.';
      }
      statusEl.textContent = msg;
    };

    recognition.onend = ()=>{
      isRecording = false;
      btnRecord.textContent = '🎤 Start recording';
      btnRecord.classList.remove('is-recording');
      langSelect.disabled = false;
      statusEl.textContent = 'Recording stopped. Click "Display one per line" to process it, or record again to keep adding.';
      updateStats();
    };

    try{
      recognition.start();
    }catch(err){
      statusEl.textContent = 'Could not start recording. Please try again.';
    }
  });
}

// ===================== ASK AI (Puter.js — free, keyless AI, includes Claude) =====================
// Puter.js runs entirely client-side and needs no API key of ours, which is
// what makes it safe to use here — see the note in initRecording() above about
// why a Claude API key can't be embedded directly in this site's front-end code.
function extractPuterText(response){
  if(typeof response === 'string') return response;
  if(response && response.message && response.message.content){
    const c = response.message.content;
    if(Array.isArray(c)) return c.map(part => part.text || '').join('\n').trim();
    if(typeof c === 'string') return c;
  }
  if(response && typeof response.text === 'string') return response.text;
  return String(response);
}

function initAskAI(){
  const input = document.getElementById('ask-ai-input');
  const btn = document.getElementById('btn-ask-ai');
  const result = document.getElementById('ask-ai-result');

  async function ask(){
    const question = input.value.trim();
    if(!question) return;

    if(typeof puter === 'undefined' || !puter.ai || !puter.ai.chat){
      result.innerHTML = '<p class="empty-hint">AI assistant unavailable right now (the AI library did not load). Check your internet connection and reload the page.</p>';
      return;
    }

    result.innerHTML = '<p class="empty-hint">Thinking...</p>';
    btn.disabled = true;
    try{
      const response = await puter.ai.chat(question, { model: 'anthropic/claude-sonnet-5' });
      const text = extractPuterText(response);
      result.innerHTML = `<p class="src">${escapeHtml(question)}</p><p class="out">${escapeHtml(text)}</p>`;
    }catch(err){
      result.innerHTML = '<p class="empty-hint">Failed to get an answer. Please try again in a moment.</p>';
    }finally{
      btn.disabled = false;
    }
  }

  btn.addEventListener('click', ask);
  input.addEventListener('keydown', e=>{ if(e.key === 'Enter') ask(); });
}

// ===================== SAVE TRANSCRIPT TO NOTES =====================
function buildTranscriptNoteBody(){
  const lines = document.querySelectorAll('#transcript-lines .transcript-line');
  if(!lines.length) return '';
  let body = '';
  lines.forEach(line=>{
    const text = line.querySelector('p').textContent;
    const translationEl = line.querySelector('.translation');
    body += text;
    if(translationEl && translationEl.classList.contains('is-visible')){
      body += `\n→ ${translationEl.textContent}`;
    }
    body += '\n\n';
  });
  return body.trim();
}

function initSaveTranscript(){
  const btn = document.getElementById('btn-save-transcript');
  const status = document.getElementById('save-transcript-status');

  btn.addEventListener('click', ()=>{
    const body = buildTranscriptNoteBody();
    if(!body){
      status.textContent = 'Nothing to save yet — click "Display one per line" first.';
      return;
    }
    const sessionSelect = document.getElementById('transcript-session');
    const courseName = sessionSelect.selectedIndex > 0 ? sessionSelect.options[sessionSelect.selectedIndex].text : '';
    const dateLabel = new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
    const title = courseName ? `Transcript — ${courseName} (${dateLabel})` : `Transcript — ${dateLabel}`;

    state.notes.push({ id: uid(), title, body });
    saveData();
    renderAll();
    status.textContent = 'Saved to Notes ✓';
    setTimeout(()=>{ status.textContent = ''; }, 4000);
  });
}

// ===================== INIT =====================
function renderAll(){
  renderKurikulum();
  renderDashboardCourses();
  renderCourseFullList();
  populateSessionSelect();
  renderSchedule();
  renderNotes();
  renderHistory();
  updateStats();
}

renderAll();
initRecording();
initAskAI();
initSaveTranscript();
