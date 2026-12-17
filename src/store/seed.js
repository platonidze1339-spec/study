export const DEMO_DATA = {
  profile: {
    examDate: '2027-05-28',
    examLabel: 'ЕГЭ',
    dailyGoalMinutes: 120,
    lastSubjectId: 'russian'
  },
  subjects: [
    {
      id: 'russian',
      name: 'Русский язык',
      shortName: 'Русский',
      color: '#5856D6',
      softBg: 'rgba(88, 86, 214, 0.11)',
      icon: 'pen',
      targetScore: 94,
      maxPrimary: 50,
      activeTopicId: 'rus-roots',
      topics: [
        {
          id: 'rus-accent',
          module: 'Блок 1 · Орфоэпия и лексика',
          title: 'Ударения и орфоэпический минимум (Зад. 4)',
          completed: true,
          completedAt: '2026-12-10T15:00:00Z',
          reviewStage: 0,
          nextReviewAt: '2026-12-16T15:00:00Z' // Пора освежить!
        },
        {
          id: 'rus-paronyms',
          module: 'Блок 1 · Орфоэпия и лексика',
          title: 'Паронимы и лексические нормы (Зад. 5–6)',
          completed: true,
          completedAt: '2026-12-15T15:00:00Z',
          reviewStage: 1,
          nextReviewAt: '2026-12-22T15:00:00Z'
        },
        { id: 'rus-roots', module: 'Блок 2 · Орфография', title: 'Правописание корней: чередующиеся и проверяемые (Зад. 9)', completed: false },
        { id: 'rus-prefixes', module: 'Блок 2 · Орфография', title: 'Правописание приставок ПРЕ-/ПРИ-, Ъ и Ь (Зад. 10)', completed: false },
        { id: 'rus-suffixes', module: 'Блок 2 · Орфография', title: 'Суффиксы разных частей речи и Н / НН (Зад. 11, 15)', completed: false },
        { id: 'rus-commas', module: 'Блок 3 · Пунктуация', title: 'Сложносочинённое и однородные члены (Зад. 16)', completed: false },
        { id: 'rus-essay', module: 'Блок 4 · Сочинение', title: 'Структура сочинения ЕГЭ (Зад. 27): проблема и авторская позиция', completed: false }
      ]
    },
    {
      id: 'math',
      name: 'Профильная математика',
      shortName: 'Проф мат',
      color: '#007AFF',
      softBg: 'rgba(0, 122, 255, 0.11)',
      icon: 'math',
      targetScore: 88,
      maxPrimary: 32,
      activeTopicId: 'math-trig-eq',
      topics: [
        {
          id: 'math-planimetry-1',
          module: 'Часть 1 · Алгебра и геометрия',
          title: 'Планиметрия: треугольники и окружности (Зад. 1)',
          completed: true,
          completedAt: '2026-12-12T12:00:00Z',
          reviewStage: 1,
          nextReviewAt: '2026-12-24T12:00:00Z'
        },
        {
          id: 'math-vectors',
          module: 'Часть 1 · Алгебра и геометрия',
          title: 'Векторы и координаты на плоскости (Зад. 2)',
          completed: true,
          completedAt: '2026-12-14T12:00:00Z',
          reviewStage: 1,
          nextReviewAt: '2026-12-25T12:00:00Z'
        },
        {
          id: 'math-prob',
          module: 'Часть 1 · Алгебра и геометрия',
          title: 'Теория вероятностей: простые и сложные события (Зад. 4–5)',
          completed: true,
          completedAt: '2026-12-11T12:00:00Z',
          reviewStage: 0,
          nextReviewAt: '2026-12-16T18:00:00Z'
        },
        { id: 'math-deriv', module: 'Часть 1 · Анализ', title: 'Физический и геометрический смысл производной (Зад. 8, 12)', completed: false },
        { id: 'math-trig-eq', module: 'Часть 2 · Уравнения и неравенства', title: 'Тригонометрические уравнения и отбор корней (Зад. 13)', completed: false },
        { id: 'math-ineq', module: 'Часть 2 · Уравнения и неравенства', title: 'Показательные и логарифмические неравенства (Зад. 15)', completed: false },
        { id: 'math-econ', module: 'Часть 2 · Экономика и параметры', title: 'Финансовая математика: кредиты и вклады (Зад. 16)', completed: false }
      ]
    },
    {
      id: 'history',
      name: 'История',
      shortName: 'История',
      color: '#D97706',
      softBg: 'rgba(217, 119, 6, 0.12)',
      icon: 'landmark',
      targetScore: 90,
      maxPrimary: 42,
      activeTopicId: 'hist-kiev-rus',
      topics: [
        {
          id: 'hist-slavs',
          module: 'Модуль 1 · Древность и Средневековье',
          title: 'Восточные славяне в древности и соседи',
          completed: true,
          completedAt: '2026-12-09T12:00:00Z',
          reviewStage: 0,
          nextReviewAt: '2026-12-15T12:00:00Z' // Пора освежить!
        },
        { id: 'hist-kiev-rus', module: 'Модуль 1 · Древность и Средневековье', title: 'Образование и расцвет Древнерусского государства (IX–XI вв.)', completed: false },
        { id: 'hist-frag', module: 'Модуль 1 · Древность и Средневековье', title: 'Удельная раздробленность и монгольское нашествие', completed: false },
        { id: 'hist-moscow', module: 'Модуль 2 · Московское государство', title: 'Возвышение Москвы: от Ивана Калиты до Ивана III', completed: false },
        { id: 'hist-ivan4', module: 'Модуль 2 · Московское государство', title: 'Царствование Ивана IV Грозного: реформы и опричнина', completed: false },
        { id: 'hist-peter1', module: 'Модуль 3 · Российская империя', title: 'Эпоха реформ Петра I и Северная война', completed: false }
      ]
    },
    {
      id: 'social',
      name: 'Обществознание',
      shortName: 'Общество',
      color: '#10B981',
      softBg: 'rgba(16, 185, 129, 0.12)',
      icon: 'scale',
      targetScore: 92,
      maxPrimary: 58,
      activeTopicId: 'soc-econ-sys',
      topics: [
        {
          id: 'soc-bio',
          module: 'Раздел 1 · Человек и общество',
          title: 'Биосоциальная сущность человека и деятельность',
          completed: true,
          completedAt: '2026-12-13T12:00:00Z',
          reviewStage: 1,
          nextReviewAt: '2026-12-23T12:00:00Z'
        },
        {
          id: 'soc-truth',
          module: 'Раздел 1 · Человек и общество',
          title: 'Познание и критерии истины',
          completed: true,
          completedAt: '2026-12-15T12:00:00Z',
          reviewStage: 1,
          nextReviewAt: '2026-12-26T12:00:00Z'
        },
        { id: 'soc-econ-sys', module: 'Раздел 2 · Экономика', title: 'Типы экономических систем и рыночный механизм', completed: false },
        { id: 'soc-taxes', module: 'Раздел 2 · Экономика', title: 'Налоги, государственный бюджет и инфляция', completed: false },
        { id: 'soc-strat', module: 'Раздел 3 · Социальные отношения', title: 'Социальная стратификация и мобильность', completed: false },
        { id: 'soc-state', module: 'Раздел 4 · Политика', title: 'Форма государства: правление, устройство, режимы', completed: false },
        { id: 'soc-const', module: 'Раздел 5 · Право', title: 'Основы конституционного строя РФ и полномочия органов власти', completed: false }
      ]
    }
  ],

  notesByTopic: {
    'rus-roots': {
      updatedAt: '2026-12-17T18:00:00Z',
      blocks: [
        { id: 'b1', type: 'h1', html: 'Чередующиеся гласные в корне (Задание 9)' },
        {
          id: 'b2',
          type: 'p',
          highlight: 'rose',
          label: 'Ловушка ЕГЭ',
          html: 'Чередующиеся корни <b>категорически нельзя</b> проверять ударением! Например, <span class="inline-marker-yellow">примирять</span> друзей (мир — проверяемый) ≠ <span class="inline-marker-pink">замирать</span> от восторга (-МИР-/-МЕР- — чередующийся).'
        },
        {
          id: 'b_sp1',
          type: 'spoiler',
          open: false,
          title: 'Проверь себя: все исключения корней -РАВН- / -РОВН-',
          html: '<b>равнина</b> (хотя ровный), <b>ровесник</b> (хотя равный по возрасту), <b>поровну</b>, <b>уровень</b>.'
        },
        {
          id: 'b3',
          type: 'table',
          hasHeader: true,
          firstColAccent: true,
          rows: [
            [
              { html: 'От чего зависит', tint: '' },
              { html: 'Корни', tint: '' },
              { html: 'Правило', tint: '' },
              { html: 'Исключения', tint: '' }
            ],
            [
              { html: 'От ударения', tint: '' },
              { html: '-ГАР- / -ГОР-<br>-КЛАН- / -КЛОН-<br>-ТВАР- / -ТВОР-', tint: 'blue' },
              { html: 'Без ударения пишем <b>О</b> (загорать, наклониться)', tint: '' },
              { html: 'выгарки, изгарь, пригарь, утварь', tint: 'rose' }
            ],
            [
              { html: 'От суффикса -А-', tint: '' },
              { html: '-КАС- / -КОС-<br>-ЛАГ- / -ЛОЖ-<br>-БЕР- / -БИР-', tint: 'blue' },
              { html: 'Есть суффикс <b>-А-</b> после корня → пишем А / И', tint: 'green' },
              { html: 'полог, сочетать, сочетание', tint: 'rose' }
            ],
            [
              { html: 'От значения', tint: '' },
              { html: '-МАК- / -МОК-<br>-РАВН- / -РОВН-', tint: 'blue' },
              { html: 'МАК = погружать; МОК = пропускать жидкость', tint: '' },
              { html: 'равнина, ровесник, поровну, уровень', tint: 'yellow' }
            ]
          ]
        },
        {
          id: 'b4',
          type: 'check',
          checked: true,
          html: 'Выучить омонимичные корни (-МИР-/-МЕР-, -КОС-/-КАС-, -ГОР-)'
        },
        {
          id: 'b5',
          type: 'check',
          checked: false,
          html: 'Прорешать тематический тест по 9 заданию без единой ошибки'
        }
      ]
    },
    'math-trig-eq': {
      updatedAt: '2026-12-17T19:00:00Z',
      blocks: [
        { id: 'mb1', type: 'h1', html: 'Тригонометрические уравнения (Задание 13)' },
        {
          id: 'mb2',
          type: 'p',
          highlight: 'blue',
          label: 'Базовое тождество и серии',
          html: 'Перед заменой переменной всегда приводи уравнения к одной функции и одному аргументу.'
        },
        {
          id: 'mb3',
          type: 'formula',
          latex: '\\sin^2 x + \\cos^2 x = 1 \\quad \\Rightarrow \\quad \\cos 2x = 2\\cos^2 x - 1 = 1 - 2\\sin^2 x'
        },
        {
          id: 'mb4',
          type: 'formula',
          latex: '\\begin{cases} \\cos x = \\frac{1}{2} \\\\ x \\in \\left[\\pi; \\frac{5\\pi}{2}\\right] \\end{cases} \\Rightarrow x = \\pm \\frac{\\pi}{3} + 2\\pi k, \\; k \\in \\mathbb{Z}'
        },
        {
          id: 'mb5',
          type: 'spoiler',
          open: false,
          title: 'Частая ловушка при делении на cos x',
          html: 'В однородных уравнениях <b>нельзя делить на cos x</b> без письменной проверки случая cos x = 0! Если cos x = 0 обращает и sin x в 0, противоречие с основным тождеством.'
        }
      ]
    },
    'soc-econ-sys': {
      updatedAt: '2026-12-17T18:30:00Z',
      blocks: [
        { id: 'sb1', type: 'h1', html: 'Экономические системы' },
        {
          id: 'sb2',
          type: 'p',
          highlight: 'amber',
          label: 'Определение (Зад. 18)',
          html: '<b>Экономическая система</b> — установленная и действующая совокупность принципов, правил и законов, определяющих форму и содержание основных экономических отношений при производстве, распределении, обмене и потреблении благ.'
        },
        {
          id: 'sb3',
          type: 'table',
          hasHeader: true,
          firstColAccent: true,
          rows: [
            [
              { html: 'Критерий', tint: '' },
              { html: 'Традиционная', tint: '' },
              { html: 'Командная (плановая)', tint: '' },
              { html: 'Рыночная', tint: '' }
            ],
            [
              { html: 'Собственность', tint: '' },
              { html: 'Общинная / коллективная', tint: '' },
              { html: 'Государственная', tint: 'yellow' },
              { html: 'Преобладает частная', tint: 'green' }
            ],
            [
              { html: 'Ценообразование', tint: '' },
              { html: 'Обычаи, натуральный обмен', tint: '' },
              { html: 'Директивное (госплан)', tint: 'rose' },
              { html: 'Спрос и предложение', tint: 'green' }
            ]
          ]
        }
      ]
    }
  },

  flashcardsByTopic: {
    'rus-roots': [
      { id: 'fc1', front: 'У́тварь, вы́гарки, и́згарь', back: 'Исключения из чередующихся корней -ТВАР-/-ТВОР- и -ГАР-/-ГОР-' },
      { id: 'fc2', front: 'Равни́на vs Рове́сник', back: 'Исключения из корней -РАВН- (равный) / -РОВН- (ровный, гладкий)' }
    ],
    'math-trig-eq': [
      { id: 'fc_m1', front: '$\\sin 2x = ?$', back: '$2\\sin x \\cdot \\cos x$' },
      { id: 'fc_m2', front: 'Корни уравнения $\\cos x = a$ при $|a| \\le 1$', back: '$x = \\pm \\arccos a + 2\\pi k, \\; k \\in \\mathbb{Z}$' }
    ],
    'hist-kiev-rus': [
      { id: 'fc3', front: '882 год', back: 'Объединение Новгорода и Киева князем Олегом Вещим' },
      { id: 'fc4', front: '988 год', back: 'Крещение Руси при князе Владимире Святославиче' },
      { id: 'fc5', front: '«Русская Правда»', back: 'Первый письменный свод законов Древней Руси (начало при Ярославе Мудром)' }
    ]
  },

  mockExams: [
    {
      id: 'mk1',
      subjectId: 'math',
      date: '2026-10-15',
      source: 'СтатГрад №1',
      primaryScore: 13,
      maxPrimary: 32,
      secondaryScore: 72,
      notes: 'Вся первая часть + 13а, ошибся в знаке при отборе корней 13б'
    },
    {
      id: 'mk2',
      subjectId: 'math',
      date: '2026-11-12',
      source: 'Ященко · Вар. 5',
      primaryScore: 16,
      maxPrimary: 32,
      secondaryScore: 78,
      notes: 'Закрыл 13 и 15 полностью, застрял в кредитах (16)'
    },
    {
      id: 'mk3',
      subjectId: 'math',
      date: '2026-12-10',
      source: 'Школьный пробник',
      primaryScore: 19,
      maxPrimary: 32,
      secondaryScore: 84,
      notes: '13, 15, 16 на полный балл! Осталось подтянуть планиметрию 2 части'
    },
    {
      id: 'mk4',
      subjectId: 'russian',
      date: '2026-11-05',
      source: 'Дощинский · Вар. 3',
      primaryScore: 39,
      maxPrimary: 50,
      secondaryScore: 75,
      notes: 'Потерял баллы в 9, 12 и пунктуации 16–20'
    },
    {
      id: 'mk5',
      subjectId: 'russian',
      date: '2026-12-08',
      source: 'СтатГрад декабрь',
      primaryScore: 44,
      maxPrimary: 50,
      secondaryScore: 86,
      notes: 'Сочинение 21/22, тест почти идеально'
    }
  ],

  customTests: [],
  testAttempts: [],
  mistakes: [],
  focusSessions: [
    { id: 'fs1', subjectId: 'russian', minutes: 35, date: '2026-12-17' },
    { id: 'fs2', subjectId: 'math', minutes: 50, date: '2026-12-17' }
  ],

  schedule: {
    0: [
      { id: 'l1', start: '08:30', end: '09:15', title: 'Разговоры о важном / Кл. час', room: '304', hw: '', hwDone: false, isExamFocus: false },
      { id: 'l2', start: '09:25', end: '10:10', title: 'Алгебра и начала анализа', room: '212', hw: '№ 14.8, 14.11 (а, б)', hwDone: true, isExamFocus: true },
      { id: 'l3', start: '10:25', end: '11:10', title: 'Русский язык', room: '308', hw: 'Упр. 118 + вариант ФИПИ', hwDone: false, isExamFocus: true },
      { id: 'l4', start: '11:25', end: '12:10', title: 'История', room: '405', hw: '§ 15, конспект дат', hwDone: false, isExamFocus: true },
      { id: 'l5', start: '12:20', end: '13:05', title: 'Физика', room: '110', hw: 'Краткий отчёт по лаб. №3', hwDone: true, isExamFocus: false }
    ],
    1: [
      { id: 't1', start: '08:30', end: '09:15', title: 'Геометрия', room: '212', hw: 'Задача на сечение пирамиды', hwDone: false, isExamFocus: true },
      { id: 't2', start: '09:25', end: '10:10', title: 'Обществознание', room: '402', hw: 'План по теме «Рынок и конкуренция»', hwDone: false, isExamFocus: true },
      { id: 't3', start: '10:25', end: '11:10', title: 'Литература', room: '308', hw: 'Читать гл. 4–6', hwDone: true, isExamFocus: false },
      { id: 't4', start: '11:25', end: '12:10', title: 'Английский язык', room: '207', hw: 'WB p. 34', hwDone: false, isExamFocus: false }
    ],
    2: [
      { id: 'w1', start: '08:30', end: '09:15', title: 'Алгебра (профиль)', room: '212', hw: 'Тригонометрический круг, тест', hwDone: false, isExamFocus: true },
      { id: 'w2', start: '09:25', end: '10:10', title: 'Алгебра (профиль)', room: '212', hw: '', hwDone: false, isExamFocus: true },
      { id: 'w3', start: '10:25', end: '11:10', title: 'История', room: '405', hw: 'Карта походов Святослава', hwDone: false, isExamFocus: true },
      { id: 'w4', start: '11:25', end: '12:10', title: 'Информатика', room: '301', hw: '', hwDone: true, isExamFocus: false }
    ],
    3: [
      { id: 'th1', start: '08:30', end: '09:15', title: 'Обществознание (практикум)', room: '402', hw: 'Задание 18 и 24 письменно', hwDone: false, isExamFocus: true },
      { id: 'th2', start: '09:25', end: '10:10', title: 'Русский язык', room: '308', hw: 'Чередующиеся корни — карточка', hwDone: false, isExamFocus: true },
      { id: 'th3', start: '10:25', end: '11:10', title: 'Биология', room: '115', hw: '§ 12 устно', hwDone: true, isExamFocus: false },
      { id: 'th4', start: '11:25', end: '12:10', title: 'Химия', room: '118', hw: '', hwDone: true, isExamFocus: false }
    ],
    4: [
      { id: 'fr1', start: '08:30', end: '09:15', title: 'Геометрия', room: '212', hw: 'Сборник Ященко вар. 7 №1', hwDone: false, isExamFocus: true },
      { id: 'fr2', start: '09:25', end: '10:10', title: 'История', room: '405', hw: 'Причины раздробленности (тезисы)', hwDone: false, isExamFocus: true },
      { id: 'fr3', start: '10:25', end: '11:10', title: 'Обществознание', room: '402', hw: '', hwDone: true, isExamFocus: true }
    ],
    5: [
      { id: 'sa1', start: '09:00', end: '10:30', title: 'Электив: Профильная математика (2 часть)', room: '212', hw: 'Разобрать отбор корней на отрезке', hwDone: false, isExamFocus: true },
      { id: 'sa2', start: '10:45', end: '12:15', title: 'Электив: Сочинение ЕГЭ', room: '308', hw: 'Черновик вступления', hwDone: false, isExamFocus: true }
    ]
  }
};

// Полноценный личный режим — чистый фундамент без демо-контента, всё заполняешь под себя
export const PERSONAL_EMPTY_DATA = {
  profile: {
    examDate: '2027-05-28',
    examLabel: 'ЕГЭ',
    dailyGoalMinutes: 120,
    lastSubjectId: 'russian'
  },
  subjects: [
    {
      id: 'russian',
      name: 'Русский язык',
      shortName: 'Русский',
      color: '#5856D6',
      softBg: 'rgba(88, 86, 214, 0.11)',
      icon: 'pen',
      targetScore: 95,
      maxPrimary: 50,
      activeTopicId: null,
      topics: []
    },
    {
      id: 'math',
      name: 'Профильная математика',
      shortName: 'Проф мат',
      color: '#007AFF',
      softBg: 'rgba(0, 122, 255, 0.11)',
      icon: 'math',
      targetScore: 90,
      maxPrimary: 32,
      activeTopicId: null,
      topics: []
    },
    {
      id: 'history',
      name: 'История',
      shortName: 'История',
      color: '#D97706',
      softBg: 'rgba(217, 119, 6, 0.12)',
      icon: 'landmark',
      targetScore: 92,
      maxPrimary: 42,
      activeTopicId: null,
      topics: []
    },
    {
      id: 'social',
      name: 'Обществознание',
      shortName: 'Общество',
      color: '#10B981',
      softBg: 'rgba(16, 185, 129, 0.12)',
      icon: 'scale',
      targetScore: 92,
      maxPrimary: 58,
      activeTopicId: null,
      topics: []
    }
  ],
  notesByTopic: {},
  flashcardsByTopic: {},
  mockExams: [],
  customTests: [],
  testAttempts: [],
  mistakes: [],
  focusSessions: [],
  schedule: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] }
};

export const INITIAL_DATA = DEMO_DATA;
