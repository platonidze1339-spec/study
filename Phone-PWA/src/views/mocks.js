import { store } from '../store/db.js';
import {
  convertPrimaryToSecondary,
  EGE_SCALES,
  getMaxPrimaryForSubject
} from '../utils/egeScale.js';
import { ICONS, escapeHtml, openModal, showToast } from '../utils/helpers.js';

let selectedMockSubjectId = null;

export function renderMocksView(container) {
  const subjects = store.getSubjects();
  if (!subjects.length) {
    container.innerHTML = `<div class="page-container"><div class="empty-state"><p>Сначала добавьте хотя бы один предмет.</p></div></div>`;
    return;
  }

  if (!selectedMockSubjectId || !subjects.some((s) => s.id === selectedMockSubjectId)) {
    // По умолчанию выбираем предмет, у которого уже есть пробники, либо первый
    const withMocks = subjects.find((s) => store.getMockExams(s.id).length > 0);
    selectedMockSubjectId = withMocks?.id || subjects[0].id;
  }

  const activeSubject = store.getSubject(selectedMockSubjectId);
  const mocks = store.getMockExams(activeSubject.id);
  const latest = mocks.length ? mocks[mocks.length - 1] : null;
  const prev = mocks.length >= 2 ? mocks[mocks.length - 2] : null;
  const best = mocks.length
    ? mocks.reduce((b, cur) => (cur.secondaryScore > b.secondaryScore ? cur : b), mocks[0])
    : null;
  const delta = latest && prev ? latest.secondaryScore - prev.secondaryScore : null;
  const target = activeSubject.targetScore || 90;
  const gapToGoal = latest ? Math.max(0, target - latest.secondaryScore) : null;

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">ШКАЛА 100 БАЛЛОВ · ДИНАМИКА</div>
          <h1 class="large-title">Пробники</h1>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-soft btn-sm" id="btn-show-scale">Шкала перевода</button>
          <button class="btn btn-primary btn-sm" id="btn-add-mock">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.plus}</span>
            <span>Записать вариант</span>
          </button>
        </div>
      </header>

      <!-- Subject Segmented Switcher -->
      <div class="segmented-control" style="margin-bottom:18px;">
        ${subjects
          .map((s) => {
            const cnt = store.getMockExams(s.id).length;
            return `
              <button class="segment-btn ${s.id === activeSubject.id ? 'active' : ''}" data-mock-subj="${s.id}">
                <span style="width:8px;height:8px;border-radius:50%;background:${s.color};"></span>
                <span>${escapeHtml(s.shortName || s.name)}</span>
                <span class="tabular" style="opacity:0.6;">${cnt}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <!-- Summary Metrics Row -->
      <div class="mock-stats-grid" style="margin-bottom:16px;">
        <div class="card" style="padding:15px 17px;">
          <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Последний балл</div>
          <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px; color:${activeSubject.color};">
            ${latest ? latest.secondaryScore : '—'}
            ${
              delta !== null
                ? `<span style="font-size:13.5px; font-weight:650; color:${delta >= 0 ? 'var(--ios-green)' : 'var(--ios-red)'}; margin-left:4px;">
                    ${delta >= 0 ? `+${delta}` : delta}
                  </span>`
                : ''
            }
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${latest ? `Первичный: ${latest.primaryScore} из ${latest.maxPrimary}` : 'Нет записей'}
          </div>
        </div>

        <div class="card" style="padding:15px 17px;">
          <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Личный рекорд</div>
          <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px;">
            ${best ? best.secondaryScore : '—'}
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${best ? escapeHtml(best.source) : 'Из 100 тестовых'}
          </div>
        </div>

        <div class="card" style="padding:15px 17px;">
          <div style="font-size:12px; color:var(--text-secondary); font-weight:600; text-transform:uppercase;">Цель по предмету</div>
          <div class="tabular" style="font-size:29px; font-weight:750; letter-spacing:-0.03em; margin-top:4px;">
            ${target}+
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${
              gapToGoal === null
                ? 'Ждёт первого пробника'
                : gapToGoal === 0
                  ? 'Цель достигнута!'
                  : `До цели ещё +${gapToGoal} б.`
            }
          </div>
        </div>
      </div>

      <!-- Growth Chart Card -->
      <div class="card" style="margin-bottom:20px; padding:18px 20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <div>
            <div style="font-size:16px; font-weight:650;">График роста вторичного балла</div>
            <div style="font-size:12.5px; color:var(--text-secondary);">Пунктиром отмечен целевой уровень ${target} баллов</div>
          </div>
          <span class="micro-tag tabular">Вариантов: ${mocks.length}</span>
        </div>

        ${
          mocks.length === 0
            ? `
          <div style="padding:28px 16px; text-align:center; color:var(--text-secondary); font-size:14px;">
            Решили полный вариант из сборника, СтатГрада или школы? Нажмите <b>«+ Записать вариант»</b> — приложение переведёт первичный балл в 100-балльную шкалу и построит кривую прогресса.
          </div>
        `
            : renderMockGrowthSvg(mocks, activeSubject.color, target)
        }
      </div>

      <!-- History Log -->
      ${
        mocks.length > 0
          ? `
        <div class="section-header" style="margin-top:8px;">
          <h2 class="section-title">История вариантов</h2>
        </div>
        <div class="plan-list">
          ${[...mocks]
            .reverse()
            .map(
              (m) => `
            <div class="plan-item" style="align-items:flex-start; justify-content:space-between;">
              <div style="min-width:0; flex:1;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span style="font-weight:650; font-size:15.5px;">${escapeHtml(m.source)}</span>
                  <span class="micro-tag tabular">${escapeHtml(m.date)}</span>
                  <span class="micro-tag tabular">Первичный: ${m.primaryScore}/${m.maxPrimary}</span>
                </div>
                ${
                  m.notes
                    ? `<div style="font-size:13.5px; color:var(--text-secondary); margin-top:5px; line-height:1.4;">${escapeHtml(m.notes)}</div>`
                    : ''
                }
              </div>

              <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
                <span class="pill-badge tabular" style="background:${activeSubject.softBg}; color:${activeSubject.color}; font-size:14px; padding:5px 11px;">
                  ${m.secondaryScore} / 100
                </span>
                <button class="icon-btn" style="width:28px;height:28px;opacity:0.5;" data-del-mock="${m.id}" title="Удалить запись">
                  <span style="width:14px;height:14px;display:inline-flex;">${ICONS.trash}</span>
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
    </div>
  `;

  container.querySelectorAll('[data-mock-subj]').forEach((btn) => {
    btn.onclick = () => {
      selectedMockSubjectId = btn.getAttribute('data-mock-subj');
      renderMocksView(container);
    };
  });

  container.querySelectorAll('[data-del-mock]').forEach((btn) => {
    btn.onclick = () => {
      store.deleteMockExam(btn.getAttribute('data-del-mock'));
      showToast('Пробник удалён');
    };
  });

  container.querySelector('#btn-add-mock').onclick = () => openAddMockModal(activeSubject);
  container.querySelector('#btn-show-scale').onclick = () => openScaleTableModal(activeSubject);
}

function renderMockGrowthSvg(mocks, color, targetScore) {
  const W = 680;
  const H = 210;
  const padL = 36;
  const padR = 26;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const scores = mocks.map((m) => m.secondaryScore);
  const minY = Math.max(0, Math.min(40, ...scores) - 5);
  const maxY = 100;

  const yPos = (val) => padT + plotH - ((val - minY) / (maxY - minY)) * plotH;
  const xPos = (i) =>
    mocks.length === 1 ? padL + plotW / 2 : padL + (i / (mocks.length - 1)) * plotW;

  const points = mocks.map((m, i) => ({
    x: Math.round(xPos(i) * 10) / 10,
    y: Math.round(yPos(m.secondaryScore) * 10) / 10,
    score: m.secondaryScore,
    label: m.date.slice(5).replace('-', '.')
  }));

  const polylinePts = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts =
    points.length > 1
      ? `${points[0].x},${padT + plotH} ${polylinePts} ${points[points.length - 1].x},${padT + plotH}`
      : '';

  const targetY = Math.round(yPos(Math.min(100, Math.max(minY, targetScore))) * 10) / 10;
  const gridLevels = [50, 70, 85, 100].filter((lv) => lv >= minY);

  return `
    <div style="width:100%; overflow-x:auto;">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block; overflow:visible;">
        <defs>
          <linearGradient id="mockGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.22" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        ${gridLevels
          .map((lv) => {
            const gy = Math.round(yPos(lv) * 10) / 10;
            return `
              <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(0,0,0,0.06)" stroke-width="1" />
              <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#98989D">${lv}</text>
            `;
          })
          .join('')}

        <!-- Target Dashed Line -->
        <line x1="${padL}" y1="${targetY}" x2="${W - padR}" y2="${targetY}" stroke="${color}" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="5 4" />

        ${areaPts ? `<polygon points="${areaPts}" fill="url(#mockGrad)" />` : ''}
        ${
          points.length > 1
            ? `<polyline points="${polylinePts}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`
            : ''
        }

        ${points
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#FFFFFF" stroke="${color}" stroke-width="3" />
          <text x="${p.x}" y="${p.y - 11}" text-anchor="middle" font-size="12" font-weight="700" fill="#1D1D1F">${p.score}</text>
          <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#6E6E73">${escapeHtml(p.label)}</text>
        `
          )
          .join('')}
      </svg>
    </div>
  `;
}

function openAddMockModal(subject) {
  const maxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const defaultPrimary = Math.round(maxP * 0.65);
  const todayStr = new Date().toISOString().slice(0, 10);

  openModal((sheet, close) => {
    const updatePreview = () => {
      const pVal = Number(sheet.querySelector('#mk-primary').value) || 0;
      const clamped = Math.max(0, Math.min(maxP, pVal));
      const sec = convertPrimaryToSecondary(subject.id, clamped, maxP);
      const badge = sheet.querySelector('#mk-secondary-preview');
      if (badge) badge.textContent = `${sec} из 100`;
    };

    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <h3 style="margin:0; font-size:19px;">Новый пробник · ${escapeHtml(subject.shortName || subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="mk-cancel">Отмена</button>
      </div>

      <div style="background:${subject.softBg}; border-radius:16px; padding:14px 16px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between;">
        <div>
          <div style="font-size:12px; font-weight:600; color:${subject.color}; text-transform:uppercase;">Тестовый балл ЕГЭ</div>
          <div style="font-size:13px; color:var(--text-secondary);">Пересчитывается автоматически по шкале</div>
        </div>
        <div id="mk-secondary-preview" class="tabular" style="font-size:26px; font-weight:800; color:${subject.color};">
          ${convertPrimaryToSecondary(subject.id, defaultPrimary, maxP)} из 100
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="form-group">
          <label class="form-label">Первичный балл (0–${maxP})</label>
          <input class="ege-input tabular" type="number" id="mk-primary" min="0" max="${maxP}" value="${defaultPrimary}" />
        </div>
        <div class="form-group">
          <label class="form-label">Дата написания</label>
          <input class="ege-input" type="date" id="mk-date" value="${todayStr}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Источник / Вариант</label>
        <input class="ege-input" id="mk-source" placeholder="Например: СтатГрад, Ященко Вар. 9, РешуЕГЭ" />
      </div>

      <div class="form-group">
        <label class="form-label">Заметки и точки роста (где потеряны баллы)</label>
        <textarea class="ege-input" id="mk-notes" rows="2" placeholder="Например: вычислительная ошибка в 15, не успел 18б"></textarea>
      </div>

      <button class="btn btn-primary" id="mk-save" style="width:100%;">Сохранить в статистику</button>
    `;

    sheet.querySelector('#mk-primary').addEventListener('input', updatePreview);
    sheet.querySelector('#mk-cancel').onclick = close;
    sheet.querySelector('#mk-save').onclick = () => {
      const primaryScore = Number(sheet.querySelector('#mk-primary').value);
      const date = sheet.querySelector('#mk-date').value;
      const source = sheet.querySelector('#mk-source').value.trim() || 'Тренировочный вариант';
      const notes = sheet.querySelector('#mk-notes').value;

      const entry = store.addMockExam({
        subjectId: subject.id,
        date,
        source,
        primaryScore,
        notes
      });
      close();
      showToast(`Пробник сохранён: ${entry.secondaryScore} баллов из 100`);
    };
  });
}

function openScaleTableModal(subject) {
  const maxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const preset = EGE_SCALES[subject.id];
  const rows = [];
  for (let p = maxP; p >= 0; p--) {
    rows.push({ p, sec: convertPrimaryToSecondary(subject.id, p, maxP) });
  }

  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:18px;">Шкала перевода · ${escapeHtml(subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="sc-close">Закрыть</button>
      </div>
      <p style="margin:0 0 12px; font-size:13px; color:var(--text-secondary);">
        ${preset ? 'Ориентировочная шкала ФИПИ: первичный балл → тестовый балл из 100.' : 'Пропорциональная 100-балльная шкала предмета.'}
      </p>
      <div style="max-height:360px; overflow-y:auto; border:1px solid var(--border-hairline); border-radius:14px;">
        <table class="adv-table" style="min-width:100%;">
          <thead>
            <tr>
              <th>Первичный балл</th>
              <th>Тестовый (из 100)</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr class="${r.sec >= 90 ? 'td-tint-green' : r.sec >= 80 ? 'td-tint-blue' : ''}">
                <td class="tabular"><b>${r.p}</b> из ${maxP}</td>
                <td class="tabular"><b>${r.sec}</b></td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
    sheet.querySelector('#sc-close').onclick = close;
  });
}
