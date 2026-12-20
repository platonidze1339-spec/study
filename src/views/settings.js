import { store } from '../store/db.js';
import { mountStudyModels } from '../utils/generate.js';
import { mountSupabase } from '../store/supabase.js';
import { ICONS, escapeHtml, showToast } from '../utils/helpers.js';
import { openAddSubjectModal } from './home.js';

export function renderSettingsView(container) {
  const subjects = store.getSubjects();
  const hiddenSubjects = store.state.hiddenSubjects || [];
  const profile = store.state.profile;
  const isDemo = store.mode === 'demo';
  const student = !isDemo && store.workspace.student;

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header">
        <div class="eyebrow-date">Параметры приложения</div>
        <h1 class="large-title">Настройки</h1>
      </header>
      <button class="btn btn-soft" data-install-focus style="width:100%;margin-bottom:12px">Установить «Фокус»</button>

      ${student ? `<section class="card" style="overflow-wrap:anywhere;margin-bottom:12px">
        <h2 class="section-title">${escapeHtml(student.name)}</h2>
        <p class="study-muted">${escapeHtml(student.school)} · ${escapeHtml(student.grade)} класс</p>
      </section>` : ''}
      <div class="card flow-row theme-select">
        <label for="appearance"><strong>Оформление</strong></label>
        <select id="appearance" class="ege-input scope-select">
          <option value="auto">Как в системе</option><option value="light">Светлое</option><option value="dark">Тёмное</option>
        </select>
      </div>
      <section class="card" style="margin-bottom:12px">
        <div class="flow-row" style="justify-content:space-between">
          <strong>Экзамен</strong>
          <div class="segmented-control" role="group" aria-label="Экзамен" style="width:166px;margin:0">
            ${['ЕГЭ','ОГЭ'].map(label=>`<button class="segment-btn ${store.examLabel===label?'active':''}" data-exam="${label}" aria-pressed="${store.examLabel===label}">${label}</button>`).join('')}
          </div>
        </div>
        <p class="study-muted" style="margin:10px 0 0">${store.isOge?'9 класс':'11 класс'} · ИИ и пробники настроены на ${store.examLabel}. У каждого экзамена свои планы, конспекты, расписание и результаты. При переключении они сохраняются.</p>
      </section>
      <!-- Workspace Mode Toggle (Demo vs Personal Clean Mode) -->
      <div class="card" style="margin-bottom:22px; padding:18px 20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:17px; font-weight:700;">Демо-режим</span>
              <span class="pill-badge" style="background:${isDemo ? 'var(--ios-amber-soft)' : 'var(--ios-green-soft)'}; color:${isDemo ? 'var(--ios-amber)' : 'var(--ios-green)'};">
                ${isDemo ? 'Ознакомление' : 'Личный режим активен'}
              </span>
            </div>
            <p style="margin:5px 0 0; font-size:13.5px; color:var(--text-secondary); line-height:1.45;">
              ${
                isDemo && store.isOge ? 'Пробуй ОГЭ в отдельной песочнице. Выключи демо-режим для работы с личными данными.' : isDemo
                  ? 'Сейчас включён ознакомительный режим с примерами конспектов, формул, пробников и расписания. Выключи тумблер, чтобы перейти в чистый <b>полноценный режим</b>, где ты заполняешь всё сам.'
                  : 'Включён <b>полноценный личный режим</b> — здесь только твои собственные планы, конспекты, тесты, пробники и расписание. Твои данные изолированы от демо-режима и никогда не смешиваются.'
              }
            </p>
          </div>

          <label class="ios-switch" title="Переключить между тестовым и полноценным личным режимом">
            <input type="checkbox" id="toggle-demo-mode" ${isDemo ? 'checked' : ''} />
            <span class="ios-switch-slider"></span>
          </label>
        </div>
      </div>

      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:12px;">
        <div>
          <label for="toggle-side-note-tools" style="font-weight:650;">Боковая панель конспекта</label>
          <p id="side-note-tools-hint" style="font-size:13.5px;color:var(--text-secondary);margin:5px 0 0;">Инструменты будут справа от текста. Листай панель вверх и вниз, чтобы увидеть все кнопки.</p>
        </div>
        <label class="ios-switch">
          <input type="checkbox" id="toggle-side-note-tools" aria-describedby="side-note-tools-hint" ${store.sideNoteTools ? 'checked' : ''} />
          <span class="ios-switch-slider"></span>
        </label>
      </div>

      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px;">
        <div>
          <label for="toggle-sync-strip" style="font-weight:650;">Показывать статус синхронизации</label>
          <p style="font-size:13.5px;color:var(--text-secondary);margin:5px 0 0;">Если скрыть строку над нижним меню, синхронизация продолжит работать.</p>
        </div>
        <label class="ios-switch">
          <input type="checkbox" id="toggle-sync-strip" ${store.showSyncStrip ? 'checked' : ''} />
          <span class="ios-switch-slider"></span>
        </label>
      </div>

      <section id="study-ai" class="card" style="margin-bottom:22px;padding:18px 20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <label for="study-model" class="section-title">Модель ИИ</label>
          <button type="button" class="section-link" aria-label="Обновить список моделей">Обновить</button>
        </div>
        <p style="font-size:13.5px;color:var(--text-secondary);margin:8px 0 12px;">ProxyAPI · GPT 5.6 и новее, DeepSeek V4.1 Flash 1214. Выбор действует для всех инструментов ИИ на этом устройстве.</p>
        <select id="study-model" class="ege-input" aria-describedby="study-model-status" disabled></select>
        <div id="study-model-status" role="status" style="font-size:13px;color:var(--text-secondary);margin-top:8px;overflow-wrap:anywhere;"></div>
      </section>

      <section id="cloud" class="card" style="margin-bottom:22px;padding:18px 20px;"></section>

      <!-- IndexedDB Reliability & Snapshots Section -->
      <div class="section-header" style="margin-top:6px;">
        <h2 class="section-title">Надёжность хранения (IndexedDB)</h2>
        <button class="section-link" id="btn-create-snap">+ Создать копию</button>
      </div>

      <div class="card" style="margin-bottom:22px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding-bottom:12px; border-bottom:1px solid var(--border-hairline);">
          <div style="display:flex; align-items:center; gap:10px;">
            <div class="subject-icon" style="width:36px; height:36px; border-radius:10px; background:var(--ios-green-soft); color:var(--ios-green);">
              ${ICONS.shield}
            </div>
            <div>
              <div style="font-weight:650; font-size:15px;" id="idb-engine-label">Проверка IndexedDB...</div>
              <div style="font-size:12.5px; color:var(--text-secondary);" id="idb-usage-label">
                Проверяем доступное место…
              </div>
            </div>
          </div>
          <span class="micro-tag" style="background:var(--ios-green-soft); color:var(--ios-green); font-weight:600;">
            Воркспейс: ${isDemo ? 'demo' : 'personal'}
          </span>
        </div>

        <div id="save-diagnostics" style="font-size:13px;margin-top:12px;color:var(--text-secondary)"></div>
        <div id="snapshots-list-mount" style="margin-top:12px; font-size:13.5px; color:var(--text-secondary);">
          Загрузка контрольных точек восстановления...
        </div>
      </div>

      <!-- Subjects Management -->
      <div class="section-header">
        <h2 class="section-title">Мои предметы (${subjects.length})</h2>
        <button class="section-link" id="set-add-subj">+ Добавить свой</button>
      </div>

      <div class="plan-list" style="margin-bottom:22px;">
        ${subjects
          .map(
            (s) => `
          <div class="plan-item" style="justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:12px; min-width:0;">
              <div class="subject-icon" style="width:34px; height:34px; border-radius:10px; background:${s.softBg}; color:${s.color};">
                ${ICONS[s.icon] || ICONS.book}
              </div>
              <div style="min-width:0;">
                <div style="font-weight:650; font-size:15.5px;">${escapeHtml(s.name)}</div>
                <div style="font-size:12.5px; color:var(--text-secondary);">
                  Тем в плане: ${s.topics.length}
                  ${store.isOge ? `<label style="display:inline-flex;align-items:center;gap:4px">Цель
                    <select class="ege-input" style="width:auto;padding:5px 8px" data-oge-target="${escapeHtml(s.id)}" aria-label="Целевая отметка · ${escapeHtml(s.name)}">
                      ${[3,4,5].map(n=>`<option ${s.targetScore===n?'selected':''}>${n}</option>`).join('')}
                    </select></label>` : ` · Цель: ${s.targetScore}+`}
                </div>
              </div>
            </div>

            <button class="btn btn-soft btn-sm" style="color:var(--ios-red);" data-remove-subj="${s.id}">
              Убрать
            </button>
          </div>
        `
          )
          .join('')}
      </div>

      ${hiddenSubjects.length ? `<details class="card" style="margin-bottom:20px">
        <summary>Скрытые предметы (${hiddenSubjects.length})</summary>
        ${hiddenSubjects.map((subject,index)=>`<div class="flow-row" style="justify-content:space-between;margin-top:12px">
          <span>${escapeHtml(subject.name)}</span>
          <button class="btn btn-soft btn-sm" data-restore-subject="${index}">Вернуть</button>
        </div>`).join('')}
      </details>` : ''}

      <!-- Goals & Exam Countdown -->
      <div class="section-header">
        <h2 class="section-title">Цели и фокус</h2>
      </div>

      <div class="card" style="margin-bottom:22px;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group" style="margin:0;">
            <label class="form-label">Дата ${store.examLabel} (отсчёт)</label>
            <input class="ege-input" type="date" id="set-exam-date" value="${escapeHtml(profile.examDate || '')}" />
          </div>
          <div class="form-group" style="margin:0;">
            <label class="form-label">Дневная цель фокуса (мин)</label>
            <input class="ege-input" type="number" min="15" max="600" id="set-goal-min" value="${profile.dailyGoalMinutes || 120}" />
          </div>
        </div>
        <button class="btn btn-primary btn-sm" id="set-save-goals" style="margin-top:12px;">Сохранить параметры</button>
      </div>

      <!-- iOS Native Install & Full Backup -->
      <div class="section-header">
        <h2 class="section-title">iOS PWA и полный экспорт</h2>
      </div>

      <div class="card" style="display:flex; flex-direction:column; gap:12px;">
        <div style="font-size:14px; color:var(--text-secondary); line-height:1.5;">
          <b>Установка на iPhone:</b> откройте приложение в Safari → нажмите <b>«Поделиться»</b> → <b>«На экран „Домой“»</b>. Экспорт и восстановление охватывают оба экзамена. Экспорт JSON включает все планы, конспекты, вставленные тесты, пробники и прикреплённые изображения из IndexedDB.
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; padding-top:6px; border-top:1px solid var(--border-hairline);">
          <button class="btn btn-soft-blue btn-sm" id="btn-export-json">Экспорт полного бэкапа (.json)</button>
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            <span>Импорт бэкапа</span>
            <input type="file" id="inp-import-json" accept="application/json" style="display:none;" />
          </label>
          <button class="btn btn-soft btn-sm" style="color:var(--ios-red); margin-left:auto;" id="btn-reset-mode">
            ${isDemo ? 'Сбросить демо-данные' : 'Очистить личный режим'} · ${store.examLabel}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-exam]').forEach(button=>button.onclick=()=>{
    if (store.busy || button.dataset.exam===store.examLabel) return;
    store.setExam(button.dataset.exam==='ОГЭ');
    showToast('Подготовка к '+store.examLabel);
  });

  container.querySelector('#toggle-side-note-tools').onchange = event => {
    try { store.setSideNoteTools(event.target.checked); }
    catch {
      event.target.checked = store.sideNoteTools;
      showToast('Браузер заблокировал сохранение настройки');
    }
  };

  const theme = container.querySelector('#appearance');
  theme.value = document.documentElement.dataset.appearance || 'auto';
  theme.onchange = () => {
    document.documentElement.dataset.appearance = theme.value;
    try { localStorage.setItem('focus.appearance',theme.value); }
    catch { showToast('Не удалось запомнить тему на устройстве'); }
    window.dispatchEvent(new Event('focus-appearance'));
  };

  container.querySelector('#toggle-sync-strip').onchange = event => {
    try { store.setSyncStrip(event.target.checked); }
    catch {
      event.target.checked = store.showSyncStrip;
      showToast('Браузер заблокировал сохранение настройки');
    }
  };

  store.onSnapshots = () => {
    if (container.isConnected) loadDiagnosticsAndSnapshots(container);
  };
  loadDiagnosticsAndSnapshots(container);
  mountSupabase(container.querySelector('#cloud'), store, mountStudyModels(container.querySelector('#study-ai')));

  container.querySelector('#toggle-demo-mode').addEventListener('change', async (e) => {
    const nextMode = e.target.checked ? 'demo' : 'personal';
    if (!await store.setAppMode(nextMode)) {
      e.target.checked = store.mode === 'demo';
      return showToast(store.localStatus);
    }
    showToast(
      nextMode === 'personal'
        ? 'Включён полноценный личный режим'
        : 'Включён тестовый режим (личные данные сохранены отдельно)'
    );
  });

  container.querySelector('#btn-create-snap').onclick = async () => {
    try { await store.createManualSnapshot('Ручной снимок'); }
    catch (error) { return showToast(error.message); }
    showToast('Точка восстановления сохранена в IndexedDB');
  };

  container.querySelector('#set-add-subj').onclick = () => openAddSubjectModal();

  container.querySelectorAll('[data-restore-subject]').forEach(button => {
    button.onclick = () => {
      const [subject] = hiddenSubjects.splice(Number(button.dataset.restoreSubject), 1);
      subjects.push(subject);
      if (!hiddenSubjects.length) delete store.state.hiddenSubjects;
      store.save(false, true);
    };
  });

  container.querySelectorAll('[data-oge-target]').forEach(select=>select.onchange=()=>{
    store.getSubject(select.dataset.ogeTarget).targetScore=Number(select.value);
    store.save(true,true);
  });

  container.querySelectorAll('[data-remove-subj]').forEach((btn) => {
    btn.onclick = () => {
      if (subjects.length <= 1) {
        showToast('Оставьте хотя бы один предмет');
        return;
      }
      const sid = btn.getAttribute('data-remove-subj');
      const s = store.getSubject(sid);
      store.deleteSubject(sid);
      showToast(`Предмет «${s?.name || ''}» убран`);
    };
  });

  container.querySelector('#set-save-goals').onclick = () => {
    store.state.profile.examDate = container.querySelector('#set-exam-date').value;
    store.state.profile.dailyGoalMinutes =
      Number(container.querySelector('#set-goal-min').value) || 120;
    store.save(false, true);
    showToast('Цели обновлены');
  };

  container.querySelector('#btn-export-json').onclick = async () => {
    try { await store.downloadBackup(); }
    catch (error) { showToast(error.message); }
  };

  container.querySelector('#inp-import-json').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (!container.contains(e.target) || !e.target.isConnected) return;
      if (!confirm('Заменить текущие данные выбранной копией? Перед импортом будет создан снимок.')) return;
      try {
        await store.importFullBackupJson(String(reader.result));
        showToast('Данные и изображения восстановлены в IndexedDB');
      } catch (err) {
        showToast(`Ошибка импорта: ${err.message}`);
      }
    };
    reader.readAsText(file);
  });

  container.querySelector('#btn-reset-mode').onclick = async () => {
    if (!confirm(`Сбросить данные ${store.examLabel} в текущем режиме? Личные изменения синхронизируются с другими устройствами.`)) return;
    try { await store.resetCurrentWorkspace(); }
    catch (error) { return showToast(error.message); }
    showToast(
      store.mode === 'demo'
        ? 'Демо-режим сброшен (перед сбросом создан авто-снапшот)'
        : 'Личный режим очищен (перед сбросом создан авто-снапшот)'
    );
  };
}

async function loadDiagnosticsAndSnapshots(container) {
  const diag = await store.getDiagnostics();
  const engEl = container.querySelector('#idb-engine-label');
  const useEl = container.querySelector('#idb-usage-label');
  const snapMount = container.querySelector('#snapshots-list-mount');
  if (!engEl || !snapMount) return;

  engEl.textContent = `${diag.engine} · ${diag.persisted ? 'Защищённое хранилище' : 'Локальная база активна'}`;
  useEl.textContent = `Занято: ${diag.usageMB} МБ${diag.quotaMB ? ` из ~${diag.quotaMB} МБ` : ''} · Автокопия каждые 3 минуты при изменениях · До 2 копий`;

  const snaps = await store.listSnapshots();
  if (!snaps.length) {
    snapMount.innerHTML = `<div style="font-size:13px; color:var(--text-tertiary);">Здесь появятся две последние копии этого режима.</div>`;
    return;
  }

  snapMount.innerHTML = `
    <div style="font-size:12px; font-weight:650; text-transform:uppercase; letter-spacing:0.04em; color:var(--text-secondary); margin-bottom:8px;">
      Точки восстановления текущего режима (${snaps.length}):
    </div>
    <div style="display:flex; flex-direction:column; gap:7px;">
      ${snaps
        .map((sn) => {
          const dt = new Date(sn.createdAt).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });
          return `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 11px; border-radius:11px; background:var(--bg-subtle);">
              <div style="min-width:0;">
                <div style="font-size:13.5px; font-weight:600; color:var(--text-primary);">${escapeHtml(sn.reason)}</div>
                <div style="font-size:12px; color:var(--text-secondary);" class="tabular">
                  ${escapeHtml(dt)} · Предметов: ${sn.subjectsCount} · Конспектов: ${sn.notesCount}
                </div>
              </div>
              <button class="btn btn-soft btn-sm" style="background:#fff;" data-restore-snap="${sn.id}">Откатить</button>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  snapMount.querySelectorAll('[data-restore-snap]').forEach((btn) => {
    btn.onclick = async () => {
      try {
        if (!confirm('Заменить текущие данные этим снимком?')) return;
        await store.restoreSnapshot(btn.getAttribute('data-restore-snap'));
        showToast('Состояние успешно восстановлено из снапшота');
      } catch (err) {
        showToast(err.message);
      }
    };
  });
}
