import {promptGuidance} from './promptGuidance.js';
import { examContext } from './oge.js';
import { parseAiJsonLenient } from './aiJsonParser.js';

const planExamples = {
  history: '«Древняя Русь до раздробленности» → «Правление первых князей от Рюрика до Святослава»',
  math: '«Алгебра» → «Уравнения и системы уравнений»',
  russian: '«Орфография» → «Правописание корней»',
  social: '«Экономика» → «Рынок, спрос и предложение»'
};

export function buildPlanPrompt(subject, withSubtopics = false) {
  const scale = planExamples[subject.id];
  const topic = { title: 'Название темы' };
  if (withSubtopics) topic.subtopics = ['Первая подтема', 'Вторая подтема'];
  const example = { subjectId: subject.id, modules: [{ title: 'Название модуля', topics: [topic] }] };
  return `Составь компактный план по предмету «${subject.name}» для подготовки к ${examContext(subject)} Если приложен кодификатор для этого экзамена и года, используй его разделы; иначе предложи учебный маршрут по предмету.
${promptGuidance(subject,'plan')}
Модуль — крупный раздел курса или исторический период. Ориентир на весь курс — 6–10 модулей, в каждом по 3–5 крупных тем. Если материала меньше, сократи план.
Тема объединяет несколько связанных пунктов кодификатора. Практику включай в соответствующие темы. Не выделяй отдельные факты, правила, примеры и номера заданий в самостоятельные темы.${scale ? `\nПример масштаба (модуль → одна из его тем): ${scale}.` : ''}
Расположи темы в порядке изучения. Используй короткие названия без нумерации и повторов.
${withSubtopics ? 'Для каждой темы добавь 2–3 подтемы в массиве subtopics. Используй только строки без дальнейшего вложения.' : 'Для каждой темы укажи только title. Пропусти подтемы, не переноси их в список тем или в названия.'}
Верни только JSON по образцу, сохрани subjectId и замени все примерные названия.
${JSON.stringify(example)}`;
}

export function parseStudyPlan(raw, subjectId, withSubtopics) {
  let data;
  try { data = parseAiJsonLenient(raw).data; }
  catch { throw new Error('Проверьте, что скопировали весь JSON из ответа ИИ.'); }
  if (data?.subjectId != null && data.subjectId !== subjectId) {
    throw new Error('Этот план создан для другого предмета.');
  }
  function list(value, label) {
    if (!Array.isArray(value) || !value.length) throw new Error(`Нужен непустой список ${label}.`);
    return value;
  }
  function title(value, label) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Проверьте название ${label}.`);
    return value.trim().replace(/\s+/g, ' ');
  }
  return list(data?.modules, 'модулей (modules)').map(m => ({
    title: title(m?.title, 'модуля'),
    topics: list(m.topics, 'тем (topics)').map(t => ({
      title: title(t?.title, 'темы'),
      subtopics: withSubtopics
        ? list(t.subtopics, 'подтем (subtopics) или отключите подтемы').map(s => title(s, 'подтемы'))
        : []
    }))
  }));
}
