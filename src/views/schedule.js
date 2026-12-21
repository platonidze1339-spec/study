import { store } from '../store/db.js';
import {
  ICONS,
  escapeHtml,
  getTodayWeekdayIndex,
  openModal,
  parseTimeMinutes,
  showToast
} from '../utils/helpers.js';

const DAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const DAYS_FULL = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота'
];

let selectedDay = (() => {
  const idx = getTodayWeekdayIndex();
  return idx > 5 ? 0 : idx;
})();

export function renderScheduleView(container) {
  const todayIdx = getTodayWeekdayIndex();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const lessons = store.getDaySchedule(selectedDay);

  const hwPending = lessons.filter((l) => l.hw && !l.hwDone).length;
  const examLessons = lessons.filter((l) => l.isExamFocus).length;

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">ШКОЛЬНАЯ ЧАСТЬ</div>
          <h1 class="large-title">Расписание</h1>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-add-lesson">
          <span style="width:15px;height:15px;display:inline-flex;">${ICONS.plus}</span>
          <span>Урок</span>
        </button>
      </header>

      <!-- Day Selector -->
      <div class="day-pills">
        ${DAYS_SHORT.map(
          (label, idx) => `
          <button class="day-pill ${idx === selectedDay ? 'active' : ''}" data-day-idx="${idx}">
            <div>${label}</div>
            ${
              idx === todayIdx
                ? `<div style="font-size:9.5px; opacity:0.8; font-weight:500;">сегодня</div>`
                : ''
            }
          </button>
        `
        ).join('')}
      </div>

      <!-- Day Summary Strip -->
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; padding:0 4px;">
        <span style="font-size:17px; font-weight:650;">${DAYS_FULL[selectedDay]}</span>
        <div style="display:flex; gap:6px;">
          <span class="micro-tag tabular">Уроков: ${lessons.length}</span>
          ${examLessons > 0 ? `<span class="micro-tag current-tag tabular">Профиль ${store.examLabel}: ${examLessons}</span>` : ''}
          ${hwPending > 0 ? `<span class="micro-tag tabular" style="background:var(--ios-amber-soft); color:var(--ios-amber);">ДЗ: ${hwPending}</span>` : ''}
        </div>
      </div>

      ${
        lessons.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.calendar}</div>
          <div style="font-weight:650;">Свободный день</div>
          <p style="margin:0; font-size:14px; color:var(--text-secondary);">Уроков в расписании нет — отличное время для самостоятельного плана.</p>
        </div>
      `
          : `
        <div class="plan-list">
          ${lessons
            .map((les, idx) => {
              const sMin = parseTimeMinutes(les.start);
              const eMin = parseTimeMinutes(les.end);
              const isNow = todayIdx === selectedDay && nowMin >= sMin && nowMin <= eMin;
              const leftMin = isNow ? Math.max(0, eMin - nowMin) : 0;

              return `
                <div class="lesson-row ${isNow ? 'is-now' : ''}">
                  <div class="lesson-time-col tabular">
                    <div style="font-weight:650; color:${isNow ? 'var(--ios-blue)' : 'var(--text-primary)'};">${escapeHtml(les.start)}</div>
                    <div style="color:var(--text-tertiary); font-size:12px;">${escapeHtml(les.end)}</div>
                  </div>

                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                      <span style="font-size:12px; color:var(--text-tertiary); font-weight:600;" class="tabular">${idx + 1}.</span>
                      <span style="font-size:15.5px; font-weight:650;">${escapeHtml(les.title)}</span>
                      ${
                        les.isExamFocus
                          ? `<span class="micro-tag current-tag">Для ${store.examLabel}</span>`
                          : ''
                      }
                      ${
                        isNow
                          ? `<span class="micro-tag" style="background:var(--ios-blue); color:#fff;">Идёт · ${leftMin} мин</span>`
                          : ''
                      }
                    </div>

                    ${
                      les.hw
                        ? `
                      <div style="display:flex; align-items:center; gap:8px; margin-top:7px;">
                        <button class="checklist-circle ${les.hwDone ? 'checked' : ''}" style="width:18px;height:18px;margin:0;" data-toggle-hw="${les.id}">
                          <span style="width:11px;height:11px;display:inline-flex;">${les.hwDone ? ICONS.check : ''}</span>
                        </button>
                        <span data-edit-hw="${les.id}" style="font-size:13.5px; cursor:pointer; color:${les.hwDone ? 'var(--text-tertiary)' : 'var(--text-secondary)'}; text-decoration:${les.hwDone ? 'line-through' : 'none'};">
                          ${escapeHtml(les.hw)}
                        </span>
                      </div>
                    `
                        : `
                      <button class="section-link" style="font-size:12.5px; margin-top:5px;" data-edit-hw="${les.id}">+ Записать ДЗ</button>
                    `
                    }
                  </div>

                  <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                    <span class="micro-tag">каб. ${escapeHtml(les.room || '—')}</span>
                    <button class="icon-btn" style="width:28px;height:28px;opacity:0.45;" data-del-lesson="${les.id}" title="Удалить урок">
                      <span style="width:14px;height:14px;display:inline-flex;">${ICONS.trash}</span>
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      }
    </div>
  `;

  container.querySelectorAll('[data-day-idx]').forEach((btn) => {
    btn.onclick = () => {
      const nextDay=Number(btn.getAttribute('data-day-idx'));
      const changed=selectedDay!==nextDay;
      selectedDay=nextDay;
      renderScheduleView(container);
      if (changed) {
        const panel=container.querySelector('.plan-list,.empty-state');
        if(panel) panel.dataset.enterMotion='panel';
      }
    };
  });

  container.querySelectorAll('[data-toggle-hw]').forEach((btn) => {
    btn.onclick = () => {
      store.toggleHomeworkDone(selectedDay, btn.getAttribute('data-toggle-hw'));
    };
  });

  container.querySelectorAll('[data-edit-hw]').forEach((el) => {
    el.onclick = () => {
      const lid = el.getAttribute('data-edit-hw');
      const les = lessons.find((x) => x.id === lid);
      if (!les) return;
      openModal((sheet, close) => {
        sheet.innerHTML = `
          <h3 style="margin:0 0 12px; font-size:18px;">ДЗ · ${escapeHtml(les.title)}</h3>
          <textarea class="ege-input" id="hw-text-in" rows="3" placeholder="Что задали...">${escapeHtml(les.hw || '')}</textarea>
          <div style="display:flex; gap:10px; margin-top:14px;">
            <button class="btn btn-soft" id="hw-cancel" style="flex:1;">Отмена</button>
            <button class="btn btn-primary" id="hw-save" style="flex:1;">Сохранить</button>
          </div>
        `;
        sheet.querySelector('#hw-cancel').onclick = close;
        sheet.querySelector('#hw-save').onclick = () => {
          store.updateLessonHomework(selectedDay, lid, sheet.querySelector('#hw-text-in').value);
          close();
        };
      });
    };
  });

  container.querySelectorAll('[data-del-lesson]').forEach((btn) => {
    btn.onclick = () => {
      store.deleteLesson(selectedDay, btn.getAttribute('data-del-lesson'));
      showToast('Урок удалён');
    };
  });

  container.querySelector('#btn-add-lesson').onclick = () => {
    openModal((sheet, close) => {
      sheet.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h3 style="margin:0; font-size:19px;">Добавить урок (${DAYS_SHORT[selectedDay]})</h3>
          <button class="btn btn-soft btn-sm" id="les-cancel">Отмена</button>
        </div>

        <div class="form-group">
          <label class="form-label">Предмет</label>
          <input class="ege-input" id="les-title" placeholder="Например: История" />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px;">
          <div class="form-group">
            <label class="form-label">Начало</label>
            <input class="ege-input" type="time" id="les-start" value="13:15" />
          </div>
          <div class="form-group">
            <label class="form-label">Конец</label>
            <input class="ege-input" type="time" id="les-end" value="14:00" />
          </div>
          <div class="form-group">
            <label class="form-label">Кабинет</label>
            <input class="ege-input" id="les-room" placeholder="305" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Домашнее задание (необязательно)</label>
          <input class="ege-input" id="les-hw" placeholder="§ 18, конспект" />
        </div>

        <label style="display:flex; align-items:center; gap:9px; font-size:14px; margin-bottom:16px; cursor:pointer;">
          <input type="checkbox" id="les-exam" />
          <span>Связан с моими экзаменами (метка «Для ${store.examLabel}»)</span>
        </label>

        <button class="btn btn-primary" id="les-save" style="width:100%;">Сохранить в расписание</button>
      `;

      sheet.querySelector('#les-cancel').onclick = close;
      sheet.querySelector('#les-save').onclick = () => {
        const title = sheet.querySelector('#les-title').value.trim();
        if (!title) {
          showToast('Укажите название урока');
          return;
        }
        store.addLesson(selectedDay, {
          title,
          start: sheet.querySelector('#les-start').value || '08:30',
          end: sheet.querySelector('#les-end').value || '09:15',
          room: sheet.querySelector('#les-room').value || '—',
          hw: sheet.querySelector('#les-hw').value || '',
          isExamFocus: sheet.querySelector('#les-exam').checked
        });
        close();
        showToast('Урок добавлен');
      };
    });
  };
}
