(function () {

"use strict";

const testModule1 = {
  id: 'hist-kiev-rus-01',
  subjectId: 'history',
  topicId: 'hist-kiev-rus',
  title: 'Древнерусское государство в IX–XI вв.',
  description: 'Хронология первых князей, термины, соответствие событий и аргументация 2-й части.',
  estimatedMinutes: 10,
  tags: ['История', 'IX–XI вв.', 'Рюриковичи'],
  questions: [
    {
      id: 'hk1',
      type: 'sequence',
      points: 1,
      prompt: 'Расположите исторические события в хронологической последовательности (введите 3 цифры без пробелов):',
      items: [
        '1) Разгром печенегов под Киевом Ярославом Мудрым',
        '2) Поход князя Олега на Константинополь (Царьград)',
        '3) Крещение Руси князем Владимиром'
      ],
      correctSequence: ['2', '3', '1'],
      explanation: 'Походы Олега на Царьград (907, 911 гг.) → Крещение Руси (988 г.) → Разгром печенегов под Киевом (1036 г.). Ответ: 231.'
    },
    {
      id: 'hk2',
      type: 'matching',
      points: 2,
      prompt: 'Установите соответствие между правителем и его деятельностью:',
      leftItems: [
        'А) Княгиня Ольга',
        'Б) Святослав Игоревич',
        'В) Ярослав Мудрый'
      ],
      rightOptions: [
        '1) Разгром Хазарского каганата и Дунайские походы',
        '2) Установление уроков и погостов',
        '3) Начало создания свода законов «Русская Правда»',
        '4) Принятие «Устава о резах» после восстания 1113 г.'
      ],
      correctOrder: ['2', '1', '3'],
      explanation: 'А — 2 (налоговая реформа Ольги), Б — 1 (восточные и балканские походы Святослава), В — 3 («Правда Ярослава»). Пункт 4 относится к Владимиру Мономаху.'
    },
    {
      id: 'hk3',
      type: 'text',
      points: 1,
      prompt: 'Запишите термин: фиксированный размер дани, установленный княгиней Ольгой после древлянского восстания.',
      placeholder: 'В единственном или множественном числе',
      acceptedAnswers: ['уроки', 'урок'],
      explanation: 'Уроки — точный размер дани, а погосты — специально установленные места её сбора.'
    }
  ]
};


const testModule2 = {
  id: 'hist-slavs-01',
  subjectId: 'history',
  topicId: 'hist-slavs',
  title: 'Восточные славяне в древности',
  description: 'Расселение племенных союзов, занятия, верования и путь «из варяг в греки».',
  estimatedMinutes: 6,
  tags: ['История', 'Древность'],
  questions: [
    {
      id: 'hs1',
      type: 'matching',
      points: 2,
      prompt: 'Установите соответствие между восточнославянским племенным союзом и его главным центром:',
      leftItems: [
        'А) Поляне',
        'Б) Ильменские словене',
        'В) Древляне'
      ],
      rightOptions: [
        '1) Искоростень',
        '2) Киев',
        '3) Новгород',
        '4) Смоленск'
      ],
      correctOrder: ['2', '3', '1'],
      explanation: 'Поляне — Киев (2), Ильменские словене — Новгород (3), Древляне — Искоростень (1). Смоленск — центр кривичей.'
    },
    {
      id: 'hs2',
      type: 'text',
      points: 1,
      prompt: 'Как называлось народное собрание у восточных славян, решавшее важнейшие вопросы войны и мира?',
      acceptedAnswers: ['вече'],
      explanation: 'Вече — народное собрание у восточных славян и в средневековых русских землях.'
    }
  ]
};


const testModule3 = {
  id: 'math-trig-eq-13',
  subjectId: 'math',
  topicId: 'math-trig-eq',
  title: 'Задание 13 · Тригонометрические уравнения и отбор корней',
  description: 'Базовые формулы приведения, ОДЗ и полное задание №13 второй части с критериями ФИПИ.',
  estimatedMinutes: 15,
  tags: ['Профмат', 'Задание 13', 'Тригонометрия'],
  questions: [
    {
      id: 'mt1',
      type: 'single',
      points: 1,
      prompt: 'Чему равно выражение cos(π − x) по формуле приведения?',
      options: ['cos x', '−cos x', 'sin x', '−sin x'],
      correctIndex: 1,
      hint: 'Угол π лежит на горизонтальной оси (функция не меняется), II четверть.',
      explanation: 'При переходе через π название функции сохраняется, а во II четверти косинус отрицателен: cos(π − x) = −cos x.'
    },
    {
      id: 'mt2',
      type: 'text',
      points: 1,
      prompt: 'Найдите корень уравнения 2·sin(x) = 1 на отрезке [0; π/2]. Ответ запишите в градусах (только число):',
      placeholder: 'Например: 45',
      acceptedAnswers: ['30', '30°'],
      explanation: 'sin(x) = 1/2. На отрезке [0°; 90°] единственный корень — 30° (или π/6).'
    },
    {
      id: 'mt3',
      type: 'self_check',
      points: 2,
      prompt: 'Задание 13 (Часть 2): а) Решите уравнение 2cos²x − 5sin(π/2 − x) + 2 = 0. б) Укажите корни этого уравнения, принадлежащие отрезку [π; 5π/2].',
      rubric: [
        '1 балл (пункт а): Использована формула приведения sin(π/2 − x) = cos x, решено квадратное уравнение 2t² − 5t + 2 = 0 (t = 1/2, корень t = 2 посторонний), получена серия x = ±π/3 + 2πk, k ∈ Z.',
        '2-й балл (пункт б): С помощью тригонометрической окружности или двойного неравенства обоснованно отобраны корни на [π; 5π/2]: 5π/3 и 7π/3.'
      ],
      explanation: 'Замена t = cos x (|t| ≤ 1) даёт cos x = 1/2 ⇒ x = ±π/3 + 2πk. На отрезке [π; 5π/2] лежат точки 2π − π/3 = 5π/3 и 2π + π/3 = 7π/3.'
    }
  ]
};


const testModule4 = {
  id: 'rus-accent-ege-04',
  subjectId: 'russian',
  topicId: 'rus-accent',
  title: 'Задание 4 ЕГЭ · Орфоэпический минимум',
  description: 'Ударения в глаголах, причастиях, деепричастиях и существительных из словника ФИПИ.',
  estimatedMinutes: 6,
  tags: ['ЕГЭ · Зад. 4', 'Орфоэпия'],
  questions: [
    {
      id: 'ra1',
      type: 'multiple',
      points: 1,
      prompt: 'Укажите варианты ответов, в которых ВЕРНО выделена буква, обозначающая ударный гласный звук:',
      options: [
        '1) позвонИт',
        '2) красИвее',
        '3) тОрты',
        '4) зАняла',
        '5) кровоточАщий'
      ],
      correctIndices: [0, 1, 2, 4],
      explanation: 'В формах прошедшего времени женского рода многих глаголов ударение падает на окончание -А: занялА (вариант 4 «зАняла» неверен). Остальные слова: позвонИт, красИвее, тОрты, кровоточАщий — выделены верно.'
    },
    {
      id: 'ra2',
      type: 'single',
      points: 1,
      prompt: 'В каком слове ударение падает на ПЕРВЫЙ слог?',
      options: ['свекла', 'каталог', 'квартал', 'жалюзи'],
      correctIndex: 0,
      explanation: 'СвЁкла (1-й слог). КаталОг (3-й), квартАл (2-й), жалюзИ (3-й).'
    },
    {
      id: 'ra3',
      type: 'text',
      points: 1,
      prompt: 'Выпишите слово с ошибкой в постановке ударения (без исправления, маленькими буквами): оптОвый, слИвовый, грушЕвый, кУхонный',
      acceptedAnswers: ['грушевый'],
      explanation: 'Верно: грУшевый (ударение как в слове «грУша»), слИвовый, оптОвый, кУхонный.'
    }
  ]
};


const testModule5 = {
  id: 'rus-roots-ege-09',
  subjectId: 'russian',
  topicId: 'rus-roots',
  title: 'Задание 9 ЕГЭ · Правописание корней',
  description: 'Чередующиеся, проверяемые и непроверяемые гласные в корне слова + омонимичные корни.',
  estimatedMinutes: 8,
  tags: ['ЕГЭ · Зад. 9', 'Орфография', 'Корни'],
  questions: [
    {
      id: 'rr1',
      type: 'multiple',
      points: 1,
      prompt: 'Укажите варианты ответов, в которых во всех словах одного ряда пропущена одна и та же буква:',
      options: [
        '1) заж..гать, прим..рять (поссорившихся), бл..стеть',
        '2) прик..снуться, заг..релый, пл..вучий',
        '3) выр..щенный, оз..рение, к..сательная',
        '4) укр..титель, благосл..вить, покл..ниться',
        '5) зам..реть (от страха), расст..лить, выч..тание'
      ],
      correctIndices: [2, 3],
      hint: 'Внимательно проверяй омонимичные корни и корень -ПЛАВ-/-ПЛОВ-.',
      explanation: '3) вырАщенный, озАрение, кАсательная (везде А); 4) укрОтитель (крОткий), благослОвить (слОво), поклОниться (без ударения О). В 1 ряду: блЕстеть; во 2 ряду: плАвучий (корень -ПЛАВ- пишется с А, кроме пловец/пловчиха); в 5 ряду: вычИтание.'
    },
    {
      id: 'rr2',
      type: 'single',
      points: 1,
      prompt: 'В каком слове написание гласной в корне зависит от ударения?',
      options: [
        'прикосновение',
        'загорелый',
        'замирать',
        'промокашка'
      ],
      correctIndex: 1,
      explanation: 'Корень -ГАР-/-ГОР- зависит от ударения (без ударения пишется О: загоре́лый). -КАС-/-КОС- и -МИР-/-МЕР- зависят от суффикса -А-, а -МАК-/-МОК- — от значения.'
    },
    {
      id: 'rr3',
      type: 'matching',
      points: 2,
      prompt: 'Установите соответствие между словом с чередующимся корнем и условием выбора гласной:',
      leftItems: [
        'А) расстилаться',
        'Б) преклоняться',
        'В) обмакнуть (перо)'
      ],
      rightOptions: [
        '1) Зависит от лексического значения',
        '2) Зависит от наличия суффикса -А- за корнем',
        '3) Зависит от ударения',
        '4) Зависит от последующей согласной корня'
      ],
      correctOrder: ['2', '3', '1'],
      explanation: '-СТЕЛ-/-СТИЛ- (А → 2, суффикс -А-); -КЛАН-/-КЛОН- (Б → 3, ударение); -МАК-/-МОК- (В → 1, значение «погружать в жидкость»).'
    },
    {
      id: 'rr4',
      type: 'text',
      points: 1,
      prompt: 'Выпишите слово-исключение из правила о корнях -ТВАР-/-ТВОР-, в котором без ударения пишется буква А:',
      placeholder: 'Одно слово',
      acceptedAnswers: ['утварь'],
      explanation: 'В слове «у́тварь» корень безударный, но пишется А (исключение).'
    }
  ]
};


const testModule6 = {
  id: 'soc-econ-systems-01',
  subjectId: 'social',
  topicId: 'soc-econ-sys',
  title: 'Экономические системы и рынок (ЕГЭ)',
  description: 'Суждения о типах экономических систем, соответствие признаков и задание №18 по признакам понятия.',
  estimatedMinutes: 10,
  tags: ['Экономика', 'Часть 1 и 2', 'Котова и Лискова'],
  questions: [
    {
      id: 'se1',
      type: 'multiple',
      points: 2,
      prompt: 'Выберите верные суждения о командной (плановой) экономической системе:',
      options: [
        '1) Основу экономики составляет государственная собственность на средства производства',
        '2) Цены на товары и услуги формируются свободно под влиянием спроса и предложения',
        '3) Характерно централизованное директивное планирование производства',
        '4) Главным стимулом производителей выступает конкуренция за потребителя',
        '5) Возникает риск товарного дефицита из-за отсутствия гибких рыночных сигналов'
      ],
      correctIndices: [0, 2, 4],
      explanation: 'Пункты 2 и 4 характеризуют рыночную экономику. Для командной экономики характерны госсобственность (1), директивный план (3) и дефицит товаров (5).'
    },
    {
      id: 'se2',
      type: 'matching',
      points: 2,
      prompt: 'Установите соответствие между характеристиками и типами экономических систем:',
      leftItems: [
        'А) Преобладание ручного труда и натурального обмена',
        'Б) Свобода предпринимательства и конкуренция производителей',
        'В) Государственное ценообразование на все виды продукции'
      ],
      rightOptions: [
        '1) Традиционная',
        '2) Командная (плановая)',
        '3) Чистая рыночная'
      ],
      correctOrder: ['1', '3', '2'],
      explanation: 'Ручной труд и обычаи — традиционная (1), конкуренция и свобода предпринимательства — рыночная (3), директивные цены — командная (2).'
    },
    {
      id: 'se3',
      type: 'self_check',
      points: 2,
      prompt: 'Задание 18: Укажите не менее трёх основных признаков понятия «рыночная экономика».',
      rubric: [
        '1) Преобладание частной собственности на экономические ресурсы / факторы производства.',
        '2) Свободное рыночное ценообразование на основе соотношения спроса и предложения.',
        '3) Конкуренция производителей и свобода предпринимательской деятельности.'
      ],
      explanation: 'В задании 18 ФИПИ требует назвать минимум 3 существенных признака, отличающих рыночную экономику от других систем (2 балла при наличии всех трёх корректных признаков).'
    }
  ]
};


const CODE_TESTS = [
  testModule1,
  testModule2,
  testModule3,
  testModule4,
  testModule5,
  testModule6
];

// --- src\utils\helpers.js ---

const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  math: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l6-14 4 9 6-9"/><line x1="15" y1="19" x2="21" y2="19"/></svg>`,
  landmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="21" x2="21" y2="21"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 3 20 8 4 8"/></svg>`,
  scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l3-7 3 7a3.5 3.5 0 0 1-6 0z"/><path d="M15 14l3-7 3 7a3.5 3.5 0 0 1-6 0z"/><line x1="8" y1="21" x2="16" y2="21"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  timer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 14.5 14.5"/><line x1="9" y1="2" x2="15" y2="2"/></svg>`,
  table: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="3" y1="20" x2="21" y2="20"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
};
function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function formatRussianDate(date = new Date()) {
  return new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date);
}
function getGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 6) return 'Ночной фокус';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}
function normalizeExamAnswer(raw = '') {
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/−/g, '-')
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
}
function evaluateQuestion(question, userAnswer) {
  const maxPoints = question.points ?? 1;
  if (userAnswer === undefined || userAnswer === null || userAnswer === '') {
    return { isCorrect: false, earned: 0, maxPoints };
  }

  switch (question.type) {
    case 'single': {
      const ok = Number(userAnswer) === Number(question.correctIndex);
      return { isCorrect: ok, earned: ok ? maxPoints : 0, maxPoints };
    }
    case 'multiple': {
      if (!Array.isArray(userAnswer) || userAnswer.length === 0) {
        return { isCorrect: false, earned: 0, maxPoints };
      }
      const selected = [...new Set(userAnswer.map(Number))].sort((a, b) => a - b);
      const target = [...new Set((question.correctIndices || []).map(Number))].sort((a, b) => a - b);
      const exact = selected.length === target.length && selected.every((v, i) => v === target[i]);
      if (exact) return { isCorrect: true, earned: maxPoints, maxPoints };

      // Частичный балл по шкале ФИПИ ЕГЭ при maxPoints >= 2:
      // 1) 1 лишний ИЛИ 1 недостающий ответ (свободный выбор 2–4 из 5)
      // 2) 1 замена (1 неверный вместо 1 верного при фиксированном выборе, напр. 3 из 6)
      if (maxPoints >= 2 && target.length >= 2) {
        const missing = target.filter((x) => !selected.includes(x)).length;
        const extra = selected.filter((x) => !target.includes(x)).length;
        const isOneSubstitution =
          selected.length === target.length && missing === 1 && extra === 1;
        if (missing + extra === 1 || isOneSubstitution) {
          return {
            isCorrect: false,
            isPartial: true,
            earned: Math.max(1, maxPoints - 1),
            maxPoints
          };
        }
      }
      return { isCorrect: false, earned: 0, maxPoints };
    }
    case 'text': {
      const normUser = normalizeExamAnswer(userAnswer);
      const accepted = Array.isArray(question.acceptedAnswers)
        ? question.acceptedAnswers
        : [question.answer];
      const ok = accepted.some((ans) => normalizeExamAnswer(ans) === normUser);
      return { isCorrect: ok, earned: ok ? maxPoints : 0, maxPoints };
    }
    case 'matching': {
      const target = (question.correctOrder || []).map(String);
      const given = Array.isArray(userAnswer) ? userAnswer.map(String) : [];
      const errors = target.reduce((acc, val, idx) => acc + (given[idx] === val ? 0 : 1), 0);
      if (errors === 0) return { isCorrect: true, earned: maxPoints, maxPoints };
      if (maxPoints >= 3 && errors <= 2) {
        return { isCorrect: false, isPartial: true, earned: Math.max(1, maxPoints - errors), maxPoints };
      }
      if (maxPoints >= 2 && errors === 1) {
        return { isCorrect: false, isPartial: true, earned: 1, maxPoints };
      }
      return { isCorrect: false, earned: 0, maxPoints };
    }
    case 'sequence': {
      const normUser = normalizeExamAnswer(userAnswer);
      const targetStr = normalizeExamAnswer((question.correctSequence || []).join(''));
      const ok = normUser === targetStr;
      return { isCorrect: ok, earned: ok ? maxPoints : 0, maxPoints };
    }
    case 'self_check': {
      const earned = Math.max(0, Math.min(maxPoints, Number(userAnswer?.score ?? 0)));
      return {
        isCorrect: earned === maxPoints,
        isPartial: earned > 0 && earned < maxPoints,
        earned,
        maxPoints
      };
    }
    default:
      return { isCorrect: false, earned: 0, maxPoints };
  }
}
function showToast(message) {
  let container = document.getElementById('toast-root');
  if (!container) return;
  container.className = 'toast-container';
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2400);
}
function openModal(renderFn) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-backdrop" id="active-modal-backdrop"><div class="modal-sheet" id="active-modal-sheet"></div></div>`;
  const backdrop = document.getElementById('active-modal-backdrop');
  const sheet = document.getElementById('active-modal-sheet');
  const close = () => {
    root.innerHTML = '';
  };
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  renderFn(sheet, close);
}
function parseTimeMinutes(hhmm = '08:30') {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}
function getTodayWeekdayIndex(date = new Date()) {
  // Returns 0 = Пн ... 5 = Сб, 6 = Вс
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}


// --- src\utils\chronology.js ---

const chronologyPrompt = '{"type":"chronology","title":"Название схемы","nodes":[{"name":"Начало","dates":"Годы","parent":null},{"name":"Первая ветвь","dates":"Годы","parent":0},{"name":"Вторая ветвь","dates":"Годы","parent":0}]}. У каждой записи name и dates — строки, parent — индекс предшественника в nodes с нуля. Только у первой записи parent равен null. Для общей рамки укажи одинаковую строку period у входящих в неё записей. Сохрани ветвление и все даты.';
function normalizeChronology(raw) {
  if (!Array.isArray(raw?.nodes) || !raw.nodes.length || raw.nodes.length > 500) return null;
  const nodes = [];
  for (const [i,n] of raw.nodes.entries()) {
    if (typeof n?.name !== 'string' || !n.name.trim() ||
        (i === 0 ? n.parent !== null : !Number.isInteger(n.parent) || n.parent < 0 || n.parent >= i)) return null;
    nodes.push({name:n.name.trim(), dates:String(n.dates ?? '').trim(),
      parent:n.parent, period:typeof n.period === 'string' ? n.period.trim() : ''});
  }
  return {id:uid('tree'),type:'chronology',title:String(raw.title || 'Хронологическое дерево'),nodes};
}

// Transcription of the study sheet, including the dates used on it.
function chronologyExample() {
  const war = 'Династическая война за власть';
  const lines = [
    ['Даниил Александрович','1276–1303',null],
    ['Юрий','1303–1325',0], ['Иван I Калита','1325–1340',0],
    ['Семён Гордый','1340–1353',2], ['Иван II Красный','1353–1359',2],
    ['Дмитрий Донской','1359–1389',4],
    ['Василий I','1389–1425',5], ['Юрий Звенигородский','1433–1434',5,war],
    ['Василий II Тёмный','1425–1462',6,war], ['Василий Косой','1434',7,war],
    ['Дмитрий Шемяка','1446–1447',7,war], ['Иван III','1462–1505',8],
    ['Василий III','1505–1533',11], ['Иван IV Грозный','1533–1584',12],
    ['Фёдор','1584–1598',13], ['Борис Годунов','1598–1605',14],
    ['Лжедмитрий I','1605–1606',15], ['Василий Шуйский','1606–1610',16],
    ['Семибоярщина','1610–1613',17]
  ];
  return normalizeChronology({title:'От Даниила Александровича до Семибоярщины',
    nodes:lines.map(([name,dates,parent,period])=>({name,dates,parent,period}))});
}
function chronologyText(b) {
  return [b.title,...b.nodes.map((n,i)=>[
    (i+1)+'.', n.name, n.dates, n.parent===null?'':'← '+(n.parent+1)+'. '+b.nodes[n.parent].name,
    n.period
  ].filter(Boolean).join(' '))].join('\n');
}
function chronologyDescendants(nodes,i) {
  const set=new Set([i]);
  for (let j=i+1;j<nodes.length;j++) if(set.has(nodes[j].parent)) set.add(j);
  return set;
}

// Reindex in traversal order after every structural edit. This also guarantees
// that the prompt format always has parent indexes before their descendants.
function editChronology(nodes,action,index,values={}) {
  const rows=structuredClone(nodes);
  const old=rows[index];
  if (!old) throw Error('Запись не найдена.');
  const fields={name:values.name?.trim(),dates:values.dates?.trim()||'',period:values.period?.trim()||''};
  let focus=index;
  if (['add','edit','above'].includes(action) && !fields.name) throw Error('Введите имя или событие.');
  if (action==='add' || action==='above') {
    if(rows.length>=500) throw Error('В дереве уже 500 записей. Начните новое дерево.');
    focus=rows.length;
    rows.push({...fields,parent:action==='above'?old.parent:index});
    if(action==='above') old.parent=focus;
  } else if (action==='edit') {
    const parent=values.parent===undefined ? old.parent : values.parent;
    if (old.parent!==null && (!rows[parent] || chronologyDescendants(rows,index).has(parent)))
      throw Error('Выберите предшественника вне этой ветви.');
    Object.assign(old,fields,{parent:old.parent===null?null:parent});
  } else if (action==='delete') {
    const children=rows.filter(n=>n.parent===index);
    if(old.parent===null && children.length!==1) throw Error('У начала дерева должен остаться один преемник.');
    for(const n of children) n.parent=old.parent;
    focus=old.parent ?? rows.indexOf(children[0]);
    rows[index]=null;
  }
  const children=rows.map(()=>[]);
  let root;
  rows.forEach((n,j)=>{
    if(!n)return;
    if(n.parent===null)root=j;
    else children[n.parent].push(j);
  });
  if(action==='left' || action==='right') {
    const siblings=children[old.parent] || [];
    const p=siblings.indexOf(index),q=p+(action==='left'?-1:1);
    if(p>=0 && q>=0 && q<siblings.length) [siblings[p],siblings[q]]=[siblings[q],siblings[p]];
  }
  const result=[];
  let selected;
  function visit(j,parent) {
    const next=result.length;
    if(j===focus)selected=next;
    result.push({...rows[j],parent});
    for(const child of children[j]) visit(child,next);
  }
  visit(root,null);
  return {nodes:result,selected};
}

// Pack adjacent subtrees using the occupied horizontal interval of each level.
// A column is one label wide. Only siblings sharing a level need clearance.
function layoutChronology(nodes) {
  const children=nodes.map(()=>[]);
  nodes.forEach((n,i)=>{if(n.parent!==null)children[n.parent].push(i);});
  function layout(i) {
    const points=[], bounds=[], centers=[];
    for(const child of children[i]) {
      const branch=layout(child);
      let offset=0;
      branch.bounds.forEach(([left],level)=>{
        if(bounds[level]) offset=Math.max(offset,bounds[level][1]+1-left);
      });
      for(const p of branch.points) points.push({i:p.i,x:p.x+offset,y:p.y+1});
      branch.bounds.forEach(([l,r],level)=>{
        bounds[level]=[bounds[level]?.[0]??l+offset,r+offset];
      });
      centers.push(branch.points[0].x+offset);
    }
    const x=centers.length?(centers[0]+centers.at(-1))/2:0;
    return {points:[{i,x,y:0},...points],bounds:[[x,x],...bounds]};
  }
  const points=layout(0).points.sort((a,b)=>a.i-b.i);
  const width=Math.max(...points.map(p=>p.x))+1;
  return {points,children,width};
}


// --- src\utils\noteBlocks.js ---

const noteMarkers = [
  ['yellow','Термины','#fef08a'],['blue','Даты и числа','#bfdbfe'],['green','Примеры','#bbf7d0'],
  ['pink','Ловушки','#fecdd3'],['violet','Личности','#e9d5ff'],['orange','Запомнить','#fed7aa']
];
function cleanNoteHtml(value) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(value ?? '');
  const allowed = new Set(['B','STRONG','I','EM','U','S','SUB','SUP','BR','SPAN','DIV','P','OL','UL','LI','CODE']);
  for (const el of [...tpl.content.querySelectorAll('*')]) {
    if (!allowed.has(el.tagName) || el.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
      el.replaceWith(document.createTextNode(el.textContent));
      continue;
    }
    const classes = [...el.classList].filter(c => c === 'note-gap' || noteMarkers.some(([k]) => c === 'inline-marker-'+k));
    for (const a of [...el.attributes]) el.removeAttribute(a.name);
    if (classes.length) el.className = classes.join(' ');
  }
  return tpl.innerHTML;
}
function noteText(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html || '').replace(/<(?:br|\/div|\/p|\/li)\b[^>]*>/gi, '\n');
  return tpl.content.textContent.trim();
}
function blockText(b) {
  if (b.type==='chronology') return chronologyText(b);
  return [b.title,noteText(b.html),b.latex,b.caption,...(b.rows || []).map(row =>
    row.map(c => noteText(c.html)).join(' | '))].filter(Boolean).join('\n');
}
function noteGrid(type, rows) {
  const width = Math.max(...rows.map(r => r.length), type === 'timeline' ? 2 : 1);
  return {id:uid('grid'),type,hasHeader:type === 'table',firstColAccent:type === 'table',
    rows:rows.map(r => Array.from({length:width},(_,i) => ({html:escapeHtml(r[i] ?? ''), tint:''})))};
}
function normalizeStudyGrid(b) {
  if (!['chain','columns','timeline'].includes(b.type) || !Array.isArray(b.rows) || !b.rows.length) return null;
  const width = b.type === 'chain' ? 1 : b.type === 'timeline' ? 2 : b.rows[0]?.length;
  if (!width || (b.type === 'columns' && (![2,3].includes(width) || b.rows.length !== 1)) ||
      !b.rows.every(r => Array.isArray(r) && r.length === width && r.every(v => typeof v === 'string'))) return null;
  const grid = noteGrid(b.type,b.rows);
  if (b.type === 'chain') {
    grid.rows.forEach(([cell],i) => {
      cell.level = i ? Math.min(Math.max(0, Math.trunc(b.levels?.[i]) || 0), grid.rows[i-1][0].level+1, 6) : 0;
    });
  }
  return grid;
}
function timelineKey(value) {
  const m = value.match(/(\d{1,2})[./](\d{1,2})[./](\d{3,4})/);
  const year = Number(m?.[3] || value.match(/\d+/)?.[0]);
  if (!Number.isFinite(year)) return Infinity;
  return (/до\s*н\.?\s*э/i.test(value) ? -year : year)*10000 + (m ? +m[2]*100 + +m[1] : 0);
}
function sectionEnd(blocks, start) {
  let end = start+1;
  if (blocks[start]?.type === 'h2') while (end < blocks.length && !['h1','h2'].includes(blocks[end].type)) end++;
  return end;
}
function moveNoteBlocks(blocks,start,before) {
  if (start < 0 || start >= blocks.length || before < 0 || before > blocks.length) return false;
  const end = sectionEnd(blocks,start);
  if (before >= start && before <= end) return false;
  const group = blocks.splice(start,end-start);
  blocks.splice(before > start ? before-group.length : before,0,...group);
  return true;
}

// Keep one snapshot per editing burst. Structural changes always get their own step.
function noteHistory(initial) {
  let current = JSON.stringify(initial), group, time = 0;
  const past = [], future = [];
  return {
    record(blocks, key) {
      const next = JSON.stringify(blocks);
      if (current === next) return;
      const now = Date.now();
      if (!key || key !== group || now-time > 800) past.push(current);
      if (past.length > 60) past.shift();
      future.length = 0;
      group = key;
      time = now;
      current = next;
    },
    can(redo) { return Boolean((redo ? future : past).length); },
    step(redo) {
      const source = redo ? future : past;
      if (!source.length) return null;
      (redo ? past : future).push(current);
      current = source.pop();
      group = null;
      return JSON.parse(current);
    }
  };
}


// --- src\utils\aiJsonParser.js ---

// Устойчивый парсер и авто-восстановитель JSON от ИИ (исправляет пропущенные запятые, неэкранированные кавычки в HTML, переносы строк, LaTeX-слэши, склеенные массивы и обрезанный хвост)

const LATEX_ESCAPE_PREFIXES = [
  'frac', 'forall', 'flat',
  'tan', 'times', 'theta', 'tau', 'text', 'to', 'triangle', 'tg',
  'begin', 'beta', 'bar', 'binom', 'bigcap', 'bigcup',
  'rightarrow', 'rho', 'right',
  'neq', 'ne', 'nabla', 'notin', 'nu', 'natural'
];
function parseAiJsonLenient(rawInput) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    throw new Error('Пустой ввод — вставьте JSON от ИИ');
  }

  // 1. Быстрый путь: если JSON изначально идеально валиден
  const trimmed = rawInput.trim();
  try {
    return { data: JSON.parse(trimmed), repaired: false };
  } catch {
    // Переходим к многоступенчатому авто-восстановлению
  }

  // 2. Снимаем markdown-обёртки ```json ... ```, export default и невидимые символы
  let src = trimmed
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/^\s*```(?:json|javascript|js|ts)?\s*$/gim, '')
    .replace(/^```(?:json|javascript|js|ts)?/i, '')
    .replace(/```$/i, '')
    .trim();

  src = src.replace(/^export\s+default\s+/i, '').replace(/;\s*$/, '').trim();

  // Обрезаем вводный текст ИИ до первой '[' или '{'
  const firstArr = src.indexOf('[');
  const firstObj = src.indexOf('{');
  let startIdx = -1;
  if (firstArr !== -1 && firstObj !== -1) startIdx = Math.min(firstArr, firstObj);
  else startIdx = Math.max(firstArr, firstObj);

  if (startIdx > 0) {
    src = src.slice(startIdx);
  } else if (startIdx === -1) {
    throw new Error('В тексте не найден JSON-массив [...] или объект {...}');
  }

  try {
    return { data: JSON.parse(src), repaired: true };
  } catch {
    // Продолжаем глубокий ремонт
  }

  // 3. Лексический ремонт строк, кавычек внутри HTML, комментариев и LaTeX-слэшей
  const stringFixed = repairStringsAndComments(src);

  // 4. Структурный ремонт: склейка нескольких массивов [...][...], пропущенные и висячие запятые, автозакрытие
  const structFixed = repairStructure(stringFixed);

  try {
    return { data: JSON.parse(structFixed), repaired: true };
  } catch (err) {
    throw enrichJsonError(err, structFixed);
  }
}

// Аварийное извлечение всех целых объектов верхнего уровня из повреждённого массива блоков
function salvageObjectsFromBrokenArray(rawInput) {
  let src = String(rawInput || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/^\s*```(?:json|javascript|js)?\s*$/gim, '');

  src = repairStringsAndComments(src);

  const salvaged = [];
  let depth = 0;
  let objStart = -1;
  let inStr = false;
  let esc = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }

    if (ch === '"') {
      inStr = true;
    } else if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && objStart !== -1) {
          const candidate = repairStructure(src.slice(objStart, i + 1));
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === 'object') {
              salvaged.push(parsed);
            }
          } catch {
            // Пропускаем битый фрагмент и продолжаем собирать следующие блоки
          }
          objStart = -1;
        }
      }
    }
  }

  return salvaged;
}

function repairStringsAndComments(src) {
  let out = '';
  const stack = []; // '{' | '['
  let expectingValue = false; // внутри '{' после ':'
  let inString = false;
  let stringRole = 'val'; // 'key' | 'objVal' | 'arrVal'

  const len = src.length;
  let i = 0;

  while (i < len) {
    const ch = src[i];

    if (!inString) {
      // Пропуск однострочных // и многострочных /* */ комментариев
      if (ch === '/' && src[i + 1] === '/') {
        i += 2;
        while (i < len && src[i] !== '\n') i++;
        continue;
      }
      if (ch === '/' && src[i + 1] === '*') {
        i += 2;
        while (i < len && !(src[i] === '*' && src[i + 1] === '/')) i++;
        i += 2;
        continue;
      }

      // Замена «умных» кавычек вне строк, если ИИ использовал их как разделители JSON
      if (ch === '“' || ch === '”') {
        inString = true;
        const top = stack[stack.length - 1];
        stringRole = top === '{' ? (expectingValue ? 'objVal' : 'key') : 'arrVal';
        out += '"';
        i++;
        continue;
      }

      if (ch === '"') {
        inString = true;
        const top = stack[stack.length - 1];
        stringRole = top === '{' ? (expectingValue ? 'objVal' : 'key') : 'arrVal';
        out += '"';
        i++;
        continue;
      }

      if (ch === '{') {
        stack.push('{');
        expectingValue = false;
        out += ch;
        i++;
        continue;
      }
      if (ch === '[') {
        stack.push('[');
        out += ch;
        i++;
        continue;
      }
      if (ch === '}') {
        if (stack[stack.length - 1] === '{') stack.pop();
        expectingValue = stack[stack.length - 1] === '{' ? false : expectingValue;
        out += ch;
        i++;
        continue;
      }
      if (ch === ']') {
        if (stack[stack.length - 1] === '[') stack.pop();
        if (stack[stack.length - 1] === '{') expectingValue = false;
        out += ch;
        i++;
        continue;
      }
      if (ch === ':') {
        if (stack[stack.length - 1] === '{') expectingValue = true;
        out += ch;
        i++;
        continue;
      }
      if (ch === ',') {
        if (stack[stack.length - 1] === '{') expectingValue = false;
        out += ch;
        i++;
        continue;
      }

      out += ch;
      i++;
      continue;
    }

    // --- ВНУТРИ СТРОКИ "..." ---
    if (ch === '\\') {
      const next = src[i + 1];
      if (next === undefined) {
        out += '\\\\';
        i++;
        continue;
      }
      if (next === '"' || next === '\\' || next === '/') {
        out += '\\' + next;
        i += 2;
        continue;
      }
      if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) {
        out += src.slice(i, i + 6);
        i += 6;
        continue;
      }
      if ('bfnrt'.includes(next)) {
        // Проверяем, не является ли это LaTeX-командой с одинарным слэшем (\frac, \tan, \begin, \rightarrow, \neq)
        const aheadWord = src.slice(i + 1, i + 14);
        const isLatexCmd = LATEX_ESCAPE_PREFIXES.some(
          (pref) => aheadWord.startsWith(pref) && !/[a-zA-Z]/.test(aheadWord[pref.length] || '')
        );
        if (isLatexCmd) {
          out += '\\\\' + next;
          i += 2;
          continue;
        }
        out += '\\' + next;
        i += 2;
        continue;
      }
      // Любой другой невалидный в JSON escape (например \sqrt, \pi, \cos, \in, \mathbb) -> удваиваем слэш
      out += '\\\\' + next;
      i += 2;
      continue;
    }

    // Сырые управляющие символы переноса строки и табуляции внутри JSON-строки
    if (ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\n') {
      out += '\\n';
      i++;
      continue;
    }
    if (ch === '\t') {
      out += '\\t';
      i++;
      continue;
    }

    if (ch === '"') {
      if (isRealClosingQuote(src, i, stringRole)) {
        inString = false;
        if (stringRole === 'objVal' && stack[stack.length - 1] === '{') {
          expectingValue = false;
        }
        out += '"';
      } else {
        // Неэкранированная кавычка внутри HTML/текста (например class="tag" или слово "утварь")
        out += '\\"';
      }
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  if (inString) {
    out += '"';
  }

  return out;
}

function skipWs(src, idx) {
  let k = idx;
  while (k < src.length && /\s/.test(src[k])) k++;
  return k;
}

// Проверяет, следует ли за позицией idx структура вида `"asciiKey" : <начало JSON-значения>`
function looksLikeJsonKeyProperty(src, idx) {
  let k = skipWs(src, idx);
  if (src[k] !== '"' && src[k] !== '“') return false;
  const keyStart = k + 1;
  k++;
  while (k < src.length) {
    if (src[k] === '\\') {
      k += 2;
      continue;
    }
    if (src[k] === '\n' || src[k] === '\r') return false;
    if (src[k] === '"' || src[k] === '”') break;
    k++;
  }
  if (src[k] !== '"' && src[k] !== '”') return false;
  const keyName = src.slice(keyStart, k).trim();
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$-]{0,48}$/.test(keyName)) return false;

  const afterKey = skipWs(src, k + 1);
  if (src[afterKey] !== ':') return false;
  const afterColon = skipWs(src, afterKey + 1);
  const vCh = src[afterColon];
  return Boolean(vCh && ('"{[tfn-0123456789'.includes(vCh) || vCh === '“'));
}

function isRealClosingQuote(src, quoteIdx, role) {
  const nextIdx = skipWs(src, quoteIdx + 1);
  if (nextIdx >= src.length) return true;

  const nextCh = src[nextIdx];
  const hasNewlineBetween = src.slice(quoteIdx + 1, nextIdx).includes('\n');

  // Случай двойной кавычки на конце фразы: `"html": "Это слово "утварь""}` -> первая `"` внутренняя, вторая закрывающая
  if (nextCh === '"' && !hasNewlineBetween) {
    const afterSecond = skipWs(src, nextIdx + 1);
    const ch2 = src[afterSecond];
    if (!ch2 || ',}]'.includes(ch2)) {
      return false;
    }
  }

  if (role === 'key') {
    return nextCh === ':';
  }

  if (role === 'objVal') {
    if (nextCh === '}') return true;
    if (nextCh === ',') {
      const afterComma = skipWs(src, nextIdx + 1);
      if (src[afterComma] === '}') return true; // trailing comma
      return looksLikeJsonKeyProperty(src, afterComma);
    }
    // Если ИИ забыл запятую между полями объекта на новой строке: `"label": "Итог"\n "html": "..."`
    if (hasNewlineBetween && looksLikeJsonKeyProperty(src, nextIdx)) {
      return true;
    }
    return false;
  }

  // role === 'arrVal'
  if (nextCh === ']') return true;
  if (nextCh === ',') {
    const afterComma = skipWs(src, nextIdx + 1);
    const ac = src[afterComma];
    return Boolean(ac && ('"{[]tfn-0123456789'.includes(ac) || ac === '“'));
  }
  if (hasNewlineBetween && ('"{['.includes(nextCh) || nextCh === ']')) {
    return true;
  }
  return false;
}

function repairStructure(src) {
  // Токенизируем верхнеуровневые сегменты: строки "..." остаются неприкосновенными, чиним только разделители между ними
  const tokens = [];
  let i = 0;
  const len = src.length;

  while (i < len) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < len) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === '"') {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: 'str', raw: src.slice(i, j) });
      i = j;
      continue;
    }
    if ('{}[]:,'.includes(ch)) {
      tokens.push({ kind: ch, raw: ch });
      i++;
      continue;
    }
    // Числа, true, false, null или случайный мусорный текст от ИИ
    let j = i;
    while (j < len && !/[\s"{}[\]:,]/.test(src[j])) j++;
    const word = src.slice(i, j);
    if (/^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)$/.test(word)) {
      tokens.push({ kind: 'prim', raw: word });
    }
    // Если ИИ вставил случайное слово-разделитель вне строк (напр. "Продолжение" между кусками), просто игнорируем его
    i = j;
  }

  if (!tokens.length) return src;

  // Если скопированы два отдельных корневых массива `[ ... ]` и `[ ... ]` (при нажатии «Продолжи» в ИИ) — склеиваем их в один!
  const mergedTokens = mergeConcatenatedRootArrays(tokens);

  // Удаляем дублирующиеся запятые `,,`, запятые сразу после `[` или `{`, и висячие запятые перед `}` / `]`
  // И автоматически вставляем пропущенные запятые между элементами массива / полями объекта!
  const out = [];
  const stack = [];

  const isValueEnd = (k) => k === 'str' || k === 'prim' || k === '}' || k === ']';
  const isValueStart = (k) => k === 'str' || k === 'prim' || k === '{' || k === '[';

  for (let t = 0; t < mergedTokens.length; t++) {
    const tok = mergedTokens[t];
    const prev = out[out.length - 1];

    // Игнорируем лишний мусор после полного закрытия корневой структуры
    if (out.length > 0 && stack.length === 0) {
      break;
    }

    if (tok.kind === ',') {
      if (!prev || prev.kind === ',' || prev.kind === '{' || prev.kind === '[' || prev.kind === ':') {
        continue;
      }
      out.push(tok);
      continue;
    }

    if (tok.kind === '}' || tok.kind === ']') {
      // Убираем висячую запятую перед закрывающей скобкой
      if (prev && prev.kind === ',') {
        out.pop();
      }
      if (stack.length > 0) {
        const expected = stack[stack.length - 1] === '{' ? '}' : ']';
        if (tok.kind === expected) {
          stack.pop();
          out.push(tok);
        }
      }
      continue;
    }

    // Если закончилось одно значение и сразу без `,` и без `:` начинается следующее — вставляем пропущенную запятую!
    if (prev && isValueEnd(prev.kind) && isValueStart(tok.kind)) {
      const nextAfterTok = mergedTokens[t + 1];
      const inObj = stack[stack.length - 1] === '{';

      // Если внутри объекта две строки подряд и вторая НЕ является ключом (`"key":`), склеиваем их в одну строку
      if (inObj && prev.kind === 'str' && tok.kind === 'str' && nextAfterTok?.kind !== ':') {
        prev.raw = prev.raw.slice(0, -1) + '\\" ' + tok.raw.slice(1);
        continue;
      }

      if (!inObj || (tok.kind === 'str' && nextAfterTok?.kind === ':')) {
        out.push({ kind: ',', raw: ',' });
      }
    }

    if (tok.kind === '{' || tok.kind === '[') {
      stack.push(tok.kind);
    }

    out.push(tok);
  }

  // Если ответ ИИ оборвался на лимите токенов — аккуратно закрываем открытые структуры
  while (out.length && (out[out.length - 1].kind === ',' || out[out.length - 1].kind === ':')) {
    const popped = out.pop();
    if (popped.kind === ':' && out.length && out[out.length - 1].kind === 'str' && stack[stack.length - 1] === '{') {
      // Удаляем оборванный ключ без значения
      out.pop();
      if (out.length && out[out.length - 1].kind === ',') out.pop();
    }
  }
  while (stack.length > 0) {
    const open = stack.pop();
    out.push({ kind: open === '{' ? '}' : ']', raw: open === '{' ? '}' : ']' });
  }

  return out.map((x) => x.raw).join('');
}

function mergeConcatenatedRootArrays(tokens) {
  if (tokens[0]?.kind !== '[') return tokens;

  let depth = 0;
  const rootCloseIndices = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].kind === '[' || tokens[i].kind === '{') depth++;
    else if (tokens[i].kind === ']' || tokens[i].kind === '}') {
      depth--;
      if (depth === 0 && tokens[i].kind === ']') {
        rootCloseIndices.push(i);
      }
    }
  }

  if (rootCloseIndices.length <= 1) return tokens;

  // Проверяем, идут ли несколько корневых массивов `[...]` подряд
  const result = [];
  depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (tk.kind === '[' && depth === 0 && result.length > 0) {
      // Вместо открытия второго корневого массива ставим запятую в общий массив
      if (result[result.length - 1]?.kind !== ',' && result[result.length - 1]?.kind !== '[') {
        result.push({ kind: ',', raw: ',' });
      }
      depth++;
      continue;
    }
    if (tk.kind === ']' && depth === 1 && i < rootCloseIndices[rootCloseIndices.length - 1]) {
      // Пропускаем промежуточное закрытие корневого массива
      depth--;
      continue;
    }

    if (tk.kind === '[' || tk.kind === '{') depth++;
    else if (tk.kind === ']' || tk.kind === '}') depth--;
    result.push(tk);
  }
  return result;
}

function enrichJsonError(err, text) {
  const msg = String(err?.message || err);
  const posMatch = msg.match(/position\s+(\d+)/i);
  if (!posMatch) return new Error(msg);

  const pos = Number(posMatch[1]);
  const start = Math.max(0, pos - 45);
  const end = Math.min(text.length, pos + 45);
  const snippet = text.slice(start, end).replace(/\s+/g, ' ');
  return new Error(`Синтаксис около фрагмента: «...${snippet}...»`);
}


// --- src\utils\studyPlan.js ---


const planExamples = {
  history: '«Древняя Русь до раздробленности» → «Правление первых князей от Рюрика до Святослава»',
  math: '«Алгебра» → «Уравнения и системы уравнений»',
  russian: '«Орфография» → «Правописание корней»',
  social: '«Экономика» → «Рынок, спрос и предложение»'
};
function buildPlanPrompt(subject, withSubtopics = false) {
  const scale = planExamples[subject.id];
  const topic = { title: 'Название темы' };
  if (withSubtopics) topic.subtopics = ['Первая подтема', 'Вторая подтема'];
  const example = { subjectId: subject.id, modules: [{ title: 'Название модуля', topics: [topic] }] };
  return `Составь компактный план подготовки к ЕГЭ по предмету «${subject.name}». Охвати все основные разделы актуального кодификатора ФИПИ.
Модуль — крупный раздел курса или исторический период. Ориентир на весь курс — 6–10 модулей, в каждом по 3–5 крупных тем. Если материала меньше, сократи план.
Тема объединяет несколько связанных пунктов кодификатора. Практику включай в соответствующие темы. Не выделяй отдельные факты, правила, примеры и номера заданий в самостоятельные темы.${scale ? `\nПример масштаба (модуль → одна из его тем): ${scale}.` : ''}
Расположи темы в порядке изучения. Используй короткие названия без нумерации и повторов.
${withSubtopics ? 'Для каждой темы добавь 2–3 подтемы в массиве subtopics. Используй только строки без дальнейшего вложения.' : 'Для каждой темы укажи только title. Пропусти подтемы, не переноси их в список тем или в названия.'}
Верни только JSON по образцу, сохрани subjectId и замени все примерные названия.
${JSON.stringify(example)}`;
}
function parseStudyPlan(raw, subjectId, withSubtopics) {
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


// --- src\utils\math.js ---

// Офлайн-конвертер LaTeX-формул в нативный W3C MathML (работает в Safari iOS и Chrome без внешних CDN)

const SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ',
  sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Lambda: 'Λ', Omega: 'Ω', Phi: 'Φ', Pi: 'Π', Sigma: 'Σ',
  pm: '±', mp: '∓', cdot: '·', times: '×', div: '÷',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', emptyset: '∅',
  infty: '∞', partial: '∂', nabla: '∇', forall: '∀', exists: '∃',
  rightarrow: '→', to: '→', Rightarrow: '⇒', iff: '⇔', Leftarrow: '⇐',leftrightarrow: '↔',
  angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', circ: '°'
};

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'tg', 'ctg', 'cot', 'arcsin', 'arccos', 'arctan', 'arctg',
  'ln', 'lg', 'log', 'lim', 'max', 'min', 'det'
]);

const BLACKBOARD = { Z: 'ℤ', R: 'ℝ', N: 'ℕ', Q: 'ℚ', C: 'ℂ' };
function latexToMathML(latex = '', displayMode = false) {
  const src = String(latex || '').trim();
  if (!src) return '';
  try {
    const tokens = tokenizeLatex(src);
    const cursor = { pos: 0 };
    const inner = parseExpression(tokens, cursor, null);
    const disp = displayMode ? ' display="block"' : '';
    return `<math xmlns="http://www.w3.org/1998/Math/MathML"${disp}><mrow>${inner}</mrow></math>`;
  } catch {
    return `<code class="math-fallback">${escapeHtml(src)}</code>`;
  }
}

// Рендерит текст, заменяя $$...$$ и $...$ на нативный MathML, а остальной текст безопасно экранируя
function renderRichTextWithMath(text = '') {
  const raw = String(text ?? '');
  if (!raw.includes('$')) return escapeHtml(raw);

  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIdx = 0;
  let out = '';
  let match;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(raw.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined) {
      out += `<span class="math-block-inline">${latexToMathML(match[1], true)}</span>`;
    } else if (match[2] !== undefined) {
      out += `<span class="math-inline">${latexToMathML(match[2], false)}</span>`;
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < raw.length) {
    out += escapeHtml(raw.slice(lastIdx));
  }
  return out;
}

function tokenizeLatex(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '\\') {
      if (src[i + 1] === '\\') {
        tokens.push({ type: 'newline' });
        i += 2;
        continue;
      }
      if (src[i + 1] && !/[a-zA-Z]/.test(src[i + 1])) {
        tokens.push({ type: 'esc', value: src[i + 1] });
        i += 2;
        continue;
      }
      let j = i + 1;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      tokens.push({ type: 'cmd', value: src.slice(i + 1, j) });
      i = j;
      continue;
    }
    if ('{}^_&'.includes(ch)) {
      tokens.push({ type: ch });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.,]/.test(src[j])) j++;
      tokens.push({ type: 'num', value: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Zа-яА-ЯёЁ]/.test(ch)) {
      tokens.push({ type: 'ident', value: ch });
      i++;
      continue;
    }
    tokens.push({ type: 'op', value: ch });
    i++;
  }
  return tokens;
}

function parseGroupOrAtom(tokens, cursor) {
  const tok = tokens[cursor.pos];
  if (!tok) return '<mrow></mrow>';
  if (tok.type === '{') {
    cursor.pos++;
    const content = parseExpression(tokens, cursor, '}');
    if (tokens[cursor.pos]?.type === '}') cursor.pos++;
    return `<mrow>${content}</mrow>`;
  }
  return parseSingleAtom(tokens, cursor);
}

function readRawBraceText(tokens, cursor) {
  if (tokens[cursor.pos]?.type !== '{') return '';
  cursor.pos++;
  let str = '';
  let depth = 1;
  while (cursor.pos < tokens.length && depth > 0) {
    const t = tokens[cursor.pos++];
    if (t.type === '{') {
      depth++;
      str += '{';
    } else if (t.type === '}') {
      depth--;
      if (depth > 0) str += '}';
    } else {
      str += t.value || t.type;
    }
  }
  return str;
}

function parseCasesEnvironment(tokens, cursor, envName) {
  const rows = [];
  let currentCells = [];
  let cellParts = [];

  while (cursor.pos < tokens.length) {
    const t = tokens[cursor.pos];
    if (t.type === 'cmd' && t.value === 'end') {
      cursor.pos++;
      readRawBraceText(tokens, cursor);
      break;
    }
    if (t.type === 'newline') {
      cursor.pos++;
      currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
      rows.push(`<mtr>${currentCells.join('')}</mtr>`);
      currentCells = [];
      cellParts = [];
      continue;
    }
    if (t.type === '&') {
      cursor.pos++;
      currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
      cellParts = [];
      continue;
    }
    cellParts.push(parseAtomWithScripts(tokens, cursor));
  }

  if (cellParts.length || currentCells.length) {
    currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
    rows.push(`<mtr>${currentCells.join('')}</mtr>`);
  }

  const openFence = envName === 'cases' ? '{' : envName === 'pmatrix' ? '(' : '[';
  const closeFence = envName === 'cases' ? '' : envName === 'pmatrix' ? ')' : ']';

  return `<mrow><mo stretchy="true">${openFence}</mo><mtable>${rows.join('')}</mtable>${closeFence ? `<mo stretchy="true">${closeFence}</mo>` : ''}</mrow>`;
}

function parseSingleAtom(tokens, cursor) {
  const tok = tokens[cursor.pos];
  if (!tok) return '';

  if (tok.type === '{') {
    return parseGroupOrAtom(tokens, cursor);
  }

  cursor.pos++;

  if (tok.type === 'num') {
    return `<mn>${escapeHtml(tok.value)}</mn>`;
  }
  if (tok.type === 'ident') {
    return `<mi>${escapeHtml(tok.value)}</mi>`;
  }
  if (tok.type === 'op') {
    const val = tok.value === '-' ? '−' : tok.value;
    return `<mo>${escapeHtml(val)}</mo>`;
  }
  if (tok.type === 'esc') {
    if (tok.value === ',' || tok.value === ';' || tok.value === ' ') return `<mspace width="0.22em"/>`;
    return `<mo>${escapeHtml(tok.value)}</mo>`;
  }
  if (tok.type === 'cmd') {
    const cmd = tok.value;
    if (cmd === 'frac' || cmd === 'dfrac') {
      const num = parseGroupOrAtom(tokens, cursor);
      const den = parseGroupOrAtom(tokens, cursor);
      return `<mfrac>${num}${den}</mfrac>`;
    }
    if (cmd === 'sqrt') {
      if (tokens[cursor.pos]?.type === 'op' && tokens[cursor.pos]?.value === '[') {
        cursor.pos++;
        const degParts = [];
        while (cursor.pos < tokens.length && !(tokens[cursor.pos].type === 'op' && tokens[cursor.pos].value === ']')) {
          degParts.push(parseAtomWithScripts(tokens, cursor));
        }
        if (tokens[cursor.pos]?.value === ']') cursor.pos++;
        const rad = parseGroupOrAtom(tokens, cursor);
        return `<mroot>${rad}<mrow>${degParts.join('')}</mrow></mroot>`;
      }
      const rad = parseGroupOrAtom(tokens, cursor);
      return `<msqrt>${rad}</msqrt>`;
    }
    if (cmd === 'vec' || cmd === 'overline' || cmd === 'bar') {
      const base = parseGroupOrAtom(tokens, cursor);
      const accent = cmd === 'vec' ? '→' : '¯';
      return `<mover>${base}<mo>${accent}</mo></mover>`;
    }
    if (cmd === 'mathbb') {
      const letter = readRawBraceText(tokens, cursor);
      return `<mi>${escapeHtml(BLACKBOARD[letter] || letter)}</mi>`;
    }
    if (cmd === 'text' || cmd === 'mathrm') {
      const txt = readRawBraceText(tokens, cursor);
      return `<mtext>${escapeHtml(txt)}</mtext>`;
    }
    if (cmd === 'left' || cmd === 'right') {
      const delim = tokens[cursor.pos];
      if (!delim) return '';
      cursor.pos++;
      const val = delim.value || delim.type;
      if (val === '.') return '';
      return `<mo stretchy="true">${escapeHtml(val)}</mo>`;
    }
    if (cmd === 'begin') {
      const envName = readRawBraceText(tokens, cursor);
      return parseCasesEnvironment(tokens, cursor, envName);
    }
    if (cmd === 'sum' || cmd === 'int' || cmd === 'prod') {
      const sym = cmd === 'sum' ? '∑' : cmd === 'int' ? '∫' : '∏';
      return `<mo>${sym}</mo>`;
    }
    if (FUNCTIONS.has(cmd)) {
      return `<mi mathvariant="normal">${escapeHtml(cmd)}</mi>`;
    }
    if (SYMBOLS[cmd]) {
      const ch = SYMBOLS[cmd];
      const tag = /[α-ωΑ-Ω]/.test(ch) ? 'mi' : 'mo';
      return `<${tag}>${ch}</${tag}>`;
    }
    return `<mi>${escapeHtml(cmd)}</mi>`;
  }

  return '';
}

function parseAtomWithScripts(tokens, cursor) {
  let base = parseSingleAtom(tokens, cursor);
  let sub = null;
  let sup = null;

  while (cursor.pos < tokens.length) {
    const next = tokens[cursor.pos];
    if (next.type === '_' && sub === null) {
      cursor.pos++;
      sub = parseGroupOrAtom(tokens, cursor);
    } else if (next.type === '^' && sup === null) {
      cursor.pos++;
      sup = parseGroupOrAtom(tokens, cursor);
    } else {
      break;
    }
  }

  if (sub !== null && sup !== null) {
    return `<msubsup>${base}${sub}${sup}</msubsup>`;
  }
  if (sub !== null) {
    return `<msub>${base}${sub}</msub>`;
  }
  if (sup !== null) {
    return `<msup>${base}${sup}</msup>`;
  }
  return base;
}

function parseExpression(tokens, cursor, stopType) {
  const parts = [];
  while (cursor.pos < tokens.length) {
    const tok = tokens[cursor.pos];
    if (stopType && tok.type === stopType) break;
    if (tok.type === '}') break;
    if (tok.type === 'cmd' && tok.value === 'end') break;
    parts.push(parseAtomWithScripts(tokens, cursor));
  }
  return parts.join('');
}


// --- src\utils\egeScale.js ---

// Официальные ориентиры перевода первичных баллов ЕГЭ в 100-балльную шкалу
const EGE_SCALES = {
  russian: {
    maxPrimary: 50,
    table: [
      0, 3, 5, 8, 10, 12, 15, 17, 20, 22,
      24, 27, 29, 32, 34, 36, 38, 40, 42, 43,
      45, 46, 48, 50, 52, 53, 55, 57, 58, 60,
      61, 63, 65, 66, 68, 69, 71, 72, 73, 75,
      77, 79, 81, 83, 86, 89, 91, 94, 97, 100, 100
    ]
  },
  math: {
    maxPrimary: 32,
    table: [
      0, 6, 11, 17, 22, 27, 34, 40, 46, 52,
      58, 64, 70, 72, 74, 76, 78, 80, 82, 84,
      86, 88, 90, 92, 94, 95, 96, 97, 98, 99,
      100, 100, 100
    ]
  },
  history: {
    maxPrimary: 42,
    table: [
      0, 4, 8, 12, 16, 20, 24, 28, 32, 34,
      36, 38, 40, 42, 44, 45, 47, 49, 51, 53,
      54, 56, 58, 60, 62, 64, 66, 67, 69, 71,
      73, 75, 76, 78, 80, 82, 84, 87, 89, 91,
      93, 96, 100
    ]
  },
  social: {
    maxPrimary: 58,
    table: [
      0, 2, 4, 6, 8, 10, 13, 15, 17, 19,
      21, 23, 26, 28, 30, 32, 34, 36, 39, 40,
      42, 44, 46, 47, 49, 51, 52, 54, 56, 57,
      59, 61, 62, 64, 66, 67, 69, 70, 72, 73,
      75, 76, 78, 79, 81, 82, 83, 85, 86, 88,
      90, 91, 93, 94, 96, 97, 98, 99, 100
    ]
  }
};
function getMaxPrimaryForSubject(subjectId, customMax = null) {
  if (customMax && Number(customMax) > 0) return Number(customMax);
  return EGE_SCALES[subjectId]?.maxPrimary || 50;
}
function convertPrimaryToSecondary(subjectId, primaryPoints, customMax = null) {
  const p = Math.max(0, Math.round(Number(primaryPoints) || 0));
  const preset = EGE_SCALES[subjectId];
  if (preset && (!customMax || Number(customMax) === preset.maxPrimary)) {
    const clamped = Math.min(p, preset.table.length - 1);
    return preset.table[clamped];
  }
  const maxP = Math.max(1, Number(customMax) || preset?.maxPrimary || 50);
  return Math.min(100, Math.round((p / maxP) * 100));
}

// Интервалы повторения закрытых тем (в днях): Шаг 0 -> 3д, Шаг 1 -> 7д, Шаг 2 -> 21д, Шаг 3 -> 45д
const REVIEW_INTERVAL_DAYS = [3, 7, 21, 45];
function computeNextReviewIso(stage = 0, fromDate = new Date()) {
  const days = REVIEW_INTERVAL_DAYS[Math.min(stage, REVIEW_INTERVAL_DAYS.length - 1)];
  const next = new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}
function isTopicDueForReview(topic, now = new Date()) {
  if (!topic?.completed || !topic?.nextReviewAt) return false;
  return new Date(topic.nextReviewAt).getTime() <= now.getTime();
}


// --- src\utils\fipiBlueprint.js ---

// Официальные структуры КИМ, блоки кодификатора ФИПИ и генераторы промптов ЕГЭ

const RUSSIAN_BLUEPRINT = {
  key: 'russian',
  examName: 'Русский язык',
  totalTasks: 27,
  maxPrimary: 50,
  durationMinutes: 210,
  blockSelectionStyle: 'structural', // каждый блок объединяет конкретные номера КИМ
  blocks: [
    {
      id: 'rus-microtext',
      code: 'Блок 1',
      title: 'Микротекст, лексика и стилистика',
      subtitle: 'Связь предложений, значения слов, жанры и стили речи',
      taskNumbers: [1, 2, 3]
    },
    {
      id: 'rus-norms',
      code: 'Блок 2',
      title: 'Языковые нормы (орфоэпия, лексика, морфология)',
      subtitle: 'Ударения, паронимы, речевые ошибки, формы слов',
      taskNumbers: [4, 5, 6, 7]
    },
    {
      id: 'rus-syntax-norms',
      code: 'Блок 3',
      title: 'Синтаксические нормы (грамматические ошибки)',
      subtitle: 'Причастные и деепричастные обороты, косвенная речь, падежи',
      taskNumbers: [8]
    },
    {
      id: 'rus-ortho',
      code: 'Блок 4',
      title: 'Орфография',
      subtitle: 'Корни, приставки, суффиксы, спряжения, НЕ/НИ, слитно/раздельно, Н и НН',
      taskNumbers: [9, 10, 11, 12, 13, 14, 15]
    },
    {
      id: 'rus-punct',
      code: 'Блок 5',
      title: 'Пунктуация',
      subtitle: 'ССП, однородные, обороты, вводные слова, СПП, стык союзов, тире/двоеточие',
      taskNumbers: [16, 17, 18, 19, 20, 21]
    },
    {
      id: 'rus-macrotext',
      code: 'Блок 6',
      title: 'Анализ большого текста и средства выразительности',
      subtitle: 'Тропы и фигуры, смысловой анализ, типы речи, фразеология, связь предложений',
      taskNumbers: [22, 23, 24, 25, 26]
    },
    {
      id: 'rus-essay',
      code: 'Блок 7',
      title: 'Сочинение-рассуждение ЕГЭ (Часть 2)',
      subtitle: 'Авторская позиция, комментарий с 2 примерами-иллюстрациями и своё отношение',
      taskNumbers: [27]
    }
  ],
  tasks: [
    {
      num: 1, part: 1, points: 1, type: 'text', blockId: 'rus-microtext',
      title: 'Средства связи предложений в микротексте',
      fipiNote: 'Самостоятельный подбор слова/союза/частицы/местоимения на месте пропуска в микротексте из 3–4 предложений (обязательно дай сам микротекст в поле passage).',
      subBlocks: ['Сочинительные и подчинительные союзы', 'Производные предлоги', 'Частицы', 'Местоимения и наречия']
    },
    {
      num: 2, part: 1, points: 1, type: 'multiple', blockId: 'rus-microtext',
      title: 'Лексическое значение многозначных слов в контексте',
      fipiNote: 'Выбор 2–4 верных вариантов толкования выделенных в микротексте слов из 5 словарных статей.',
      subBlocks: ['Прямое и переносное значение', 'Стилистические пометы и примеры употребления']
    },
    {
      num: 3, part: 1, points: 1, type: 'multiple', blockId: 'rus-microtext',
      title: 'Стилистический и жанровый анализ микротекста',
      fipiNote: 'Выбор 2–4 верных характеристик микротекста из 5 утверждений (лексика, синтаксис, функциональный стиль).',
      subBlocks: ['Научный стиль', 'Публицистический стиль', 'Официально-деловой стиль', 'Художественный и разговорный стили']
    },
    {
      num: 4, part: 1, points: 1, type: 'multiple', blockId: 'rus-norms',
      title: 'Орфоэпические нормы (постановка ударения)',
      fipiNote: 'Выбор 2–4 слов из 5 с ВЕРНО выделенной ударной гласной (строго из Орфоэпического словника ФИПИ).',
      subBlocks: ['Ударения в глаголах и причастиях', 'Ударения в существительных', 'Ударения в прилагательных, наречиях и деепричастиях']
    },
    {
      num: 5, part: 1, points: 1, type: 'text', blockId: 'rus-norms',
      title: 'Употребление паронимов',
      fipiNote: 'Найти неверно употреблённое выделенное слово из 5 предложений и подобрать к нему пароним в нужной грамматической форме (строго Словник паронимов ФИПИ).',
      subBlocks: ['Паронимы-прилагательные (-ИЧЕСКИЙ/-ИЧНЫЙ, -НЫЙ/-ЛИВЫЙ)', 'Паронимы-существительные', 'Паронимы-глаголы и причастия']
    },
    {
      num: 6, part: 1, points: 1, type: 'text', blockId: 'rus-norms',
      title: 'Лексические нормы (плеоназм и лексическая сочетаемость)',
      fipiNote: 'Исключить лишнее слово (плеоназм) ИЛИ заменить неверно употреблённое слово в предложении.',
      subBlocks: ['Исключение лишнего слова (плеоназмы)', 'Замена неверного слова (нарушение лексической сочетаемости)']
    },
    {
      num: 7, part: 1, points: 1, type: 'text', blockId: 'rus-norms',
      title: 'Морфологические нормы (образование форм слова)',
      fipiNote: 'Исправить ошибку в образовании формы выделенного слова из 5 словосочетаний и записать верную форму.',
      subBlocks: ['Родительный падеж мн. ч. существительных', 'Формы числительных (оба/обе, полтора, составные)', 'Степени сравнения прилагательных и формы глаголов']
    },
    {
      num: 8, part: 1, points: 2, type: 'matching', blockId: 'rus-syntax-norms',
      title: 'Синтаксические нормы (грамматические ошибки)',
      fipiNote: 'Установить соответствие между 5 видами грамматических ошибок (А–Д) и предложениями из списка (1–9). 2 первичных балла (1 ошибка = 1 балл).',
      subBlocks: ['Причастный и деепричастный обороты', 'Несогласованное приложение и падежная форма с предлогом', 'Связь подлежащего и сказуемого, однородные члены', 'Сложное предложение и косвенная речь']
    },
    {
      num: 9, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Правописание корней',
      fipiNote: '5 рядов по 3 слова с пропущенной буквой; выбрать номера рядов (от 2 до 4 ответов), где во всех словах ряда пропущена ОДНА И ТА ЖЕ буква.',
      subBlocks: ['Чередующиеся гласные в корне', 'Проверяемые безударные гласные и омонимичные корни', 'Непроверяемые гласные и О/Ё после шипящих и Ц в корне']
    },
    {
      num: 10, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Правописание приставок (ПРЕ-/ПРИ-, З/С, Ъ/Ь, Ы/И)',
      fipiNote: '5 рядов по 3 слова; выбрать от 2 до 4 рядов с одной и той же пропущенной буквой.',
      subBlocks: ['Приставки ПРЕ- и ПРИ- (включая омофоны)', 'Приставки на -З/-С и неизменяемые приставки', 'Разделительные Ъ и Ь, буквы Ы/И после приставок']
    },
    {
      num: 11, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Правописание суффиксов существительных, прилагательных, глаголов и наречий',
      fipiNote: '5 рядов по 2 слова; выбрать от 2 до 4 рядов с одной и той же буквой в суффиксе.',
      subBlocks: ['Суффиксы глаголов -ОВА-/-ЕВА-, -ЫВА-/-ИВА-, -ВА-', 'Суффиксы прилагательных (-ЧИВ-/-ЛИВ-, -ЕВ-/-ИВ-, -СК-/-К-)', 'Суффиксы существительных и О/Е/Ё после шипящих']
    },
    {
      num: 12, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Личные окончания глаголов и суффиксы причастий',
      fipiNote: '5 рядов по 2 слова; выбрать от 2 до 4 рядов с одной и той же буквой (настоящее/будущее время по спряжению vs прошедшее время перед -Л-/-ВШ-/-НН-).',
      subBlocks: ['Личные окончания и суффиксы действительных/страдательных причастий наст. вр.', 'Глаголы и причастия прошедшего времени (зависят от инфинитива на -АТЬ/-ЯТЬ/-ЕТЬ/-ИТЬ)', 'Исключения и глаголы с приставкой ВЫ-']
    },
    {
      num: 13, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Правописание НЕ и НИ со словами разных частей речи',
      fipiNote: 'Указать варианты ответов (2–4 из 5 предложений), в которых НЕ/НИ с выделенным словом пишется СЛИТНО (или РАЗДЕЛЬНО — чётко укажи в условии!).',
      subBlocks: ['НЕ с причастиями и отглагольными прилагательными', 'НЕ с существительными, прилагательными и наречиями на -О/-Е', 'НЕ и НИ с глаголами, деепричастиями, местоимениями и числительными']
    },
    {
      num: 14, part: 1, points: 1, type: 'multiple', blockId: 'rus-ortho',
      title: 'Слитное, дефисное и раздельное написание слов',
      fipiNote: '5 предложений по 2 выделенных слова; выбрать 2–4 варианта, где оба выделенных слова пишутся СЛИТНО (или РАЗДЕЛЬНО / ЧЕРЕЗ ДЕФИС).',
      subBlocks: ['Производные предлоги и союзы (ЧТОБЫ, ТАКЖЕ, ЗАТО, В ТЕЧЕНИЕ, ВСЛЕДСТВИЕ)', 'Наречия и наречные сочетания', 'Сложные прилагательные и существительные (слитно / через дефис)']
    },
    {
      num: 15, part: 1, points: 1, type: 'text', blockId: 'rus-ortho',
      title: 'Правописание -Н- и -НН- в разных частях речи',
      fipiNote: 'Предложение с цифрами на месте Н/НН; выписать все цифры (в порядке возрастания), на месте которых пишется НН (или Н).',
      subBlocks: ['Полные и краткие причастия и отглагольные прилагательные', 'Отыменные прилагательные (-АН-/-ЯН-, -ИН-, -ОНН-/-ЕНН-)', 'Наречия и существительные на базе причастий/прилагательных']
    },
    {
      num: 16, part: 1, points: 1, type: 'multiple', blockId: 'rus-punct',
      title: 'Пунктуация в ССП и предложении с однородными членами',
      fipiNote: '5 предложений без запятых; выбрать предложения (от 2 до 4), в которых нужно поставить ОДНУ запятую.',
      subBlocks: ['Общий второстепенный член в ССП (ловушка без запятой)', 'Повторяющиеся, двойные и парные союзы при однородных членах', 'Однородные и неоднородные определения']
    },
    {
      num: 17, part: 1, points: 1, type: 'text', blockId: 'rus-punct',
      title: 'Знаки препинания при обособленных членах предложения',
      fipiNote: 'Выписать цифры, на месте которых должны стоять запятые при причастных, деепричастных и определительных оборотах.',
      subBlocks: ['Причастные обороты до и после определяемого слова', 'Одиночные деепричастия и деепричастные обороты, однородные обороты с союзом И', 'Обособленные дополнения и приложения']
    },
    {
      num: 18, part: 1, points: 1, type: 'text', blockId: 'rus-punct',
      title: 'Вводные слова, обращения и междометия',
      fipiNote: 'Выписать цифры на месте запятых (часто в стихотворном или публицистическом отрывке; обязательно включай лжевводные слова: однако, наконец, ведь, будто, исключительно).',
      subBlocks: ['Вводные слова и омонимичные члены предложения (однако, значит, наконец)', 'Лжевводные частицы и наречия', 'Распространённые обращения с личными местоимениями ТЫ/ВЫ']
    },
    {
      num: 19, part: 1, points: 1, type: 'text', blockId: 'rus-punct',
      title: 'Знаки препинания в сложноподчинённом предложении (СПП)',
      fipiNote: 'Выписать цифры на месте запятых в СПП (включая придаточное с союзным словом «который» и однородное соподчинение).',
      subBlocks: ['Союзное слово КОТОРЫЙ в середине придаточного', 'Последовательное и однородное подчинение придаточных']
    },
    {
      num: 20, part: 1, points: 1, type: 'text', blockId: 'rus-punct',
      title: 'Знаки препинания в сложном предложении с разными видами связи (стык союзов)',
      fipiNote: 'Выписать цифры на месте запятых; обязательно включи стык союзов (ЧТО ЕСЛИ / И КОГДА) с проверкой второй части ТО / НО / ТАК.',
      subBlocks: ['Стык союзов с продолжением ТО / ТАК / НО и без него', 'Общая главная часть у двух придаточных с союзом И']
    },
    {
      num: 21, part: 1, points: 1, type: 'text', blockId: 'rus-punct',
      title: 'Пунктуационный анализ микротекста (тире, двоеточие или запятая по одному правилу)',
      fipiNote: 'Текст из 6–9 пронумерованных предложений: найти номера предложений, в которых ТИРЕ (или ДВОЕТОЧИЕ / ЗАПЯТАЯ) ставится в соответствии с одним и тем же правилом пунктуации.',
      subBlocks: ['Все правила постановки ТИРЕ (подлежащее и сказуемое, приложение, БСП, прямая речь, неполное)', 'Все правила постановки ДВОЕТОЧИЯ (БСП, обобщающее слово, прямая речь)', 'Правила постановки ЗАПЯТОЙ в микротексте']
    },
    {
      num: 22, part: 1, points: 2, type: 'matching', blockId: 'rus-macrotext',
      title: 'Языковые средства выразительности (тропы и фигуры речи)',
      fipiNote: 'Соответствие между 5 примерами/предложениями (А–Д) и 9 средствами выразительности (эпитет, метафора, олицетворение, сравнение, анафора, антитеза, парцелляция, градация, риторический вопрос и др.). 2 балла.',
      subBlocks: ['Тропы (метафора, эпитет, олицетворение, метонимия, гипербола, литота, сравнение)', 'Синтаксические фигуры (анафора, эпифора, антитеза, парцелляция, градация, инверсия, многосоюзие)']
    },
    {
      num: 23, part: 1, points: 1, type: 'multiple', blockId: 'rus-macrotext',
      title: 'Смысловой и композиционный анализ текста',
      fipiNote: 'По исходному тексту (дай его в поле passage!) выбрать 2–4 высказывания из 5, которые соответствуют (или НЕ соответствуют) содержанию текста.',
      subBlocks: ['Высказывания, соответствующие содержанию текста', 'Высказывания, НЕ соответствующие содержанию текста']
    },
    {
      num: 24, part: 1, points: 1, type: 'multiple', blockId: 'rus-macrotext',
      title: 'Функционально-смысловые типы речи и логические связи',
      fipiNote: 'По тексту выбрать 2–4 верных (или ошибочных) утверждения о типах речи (повествование, описание, рассуждение) и логических отношениях между указанными предложениями.',
      subBlocks: ['Повествование, описание и рассуждение', 'Причина, следствие, противопоставление и пояснение между предложениями']
    },
    {
      num: 25, part: 1, points: 1, type: 'text', blockId: 'rus-macrotext',
      title: 'Лексический анализ слова или фразеологизма в тексте',
      fipiNote: 'Из указанного диапазона предложений текста выписать фразеологизм, синоним, антоним или слово с заданным значением.',
      subBlocks: ['Поиск фразеологизма в указанных предложениях', 'Подбор контекстных синонимов и антонимов из текста']
    },
    {
      num: 26, part: 1, points: 1, type: 'text', blockId: 'rus-macrotext',
      title: 'Средства связи предложений в большом тексте',
      fipiNote: 'Среди указанного отрезка предложений найти такое(-ие), которое(-ые) связано(-ы) с предыдущим при помощи заданных средств (лексический повтор, указательное местоимение, формы слова и др.); записать номер(а).',
      subBlocks: ['Местоимения (личные, указательные, притяжательные) + лексический повтор', 'Союзы, частицы, вводные слова и однокоренные слова']
    },
    {
      num: 27, part: 2, points: 22, type: 'self_check', blockId: 'rus-essay',
      title: 'Сочинение-рассуждение по прочитанному тексту',
      fipiNote: 'Сформулируй проблемный вопрос по исходному тексту (дай текст ~250–350 слов в поле passage) и заполни rubric эталонными критериями ФИПИ: позиция автора (К1), 2 примера-иллюстрации со смысловой связью (К2), собственное отношение с аргументом из читательского/исторического/жизненного опыта (К3), композиция и грамотность (К4–К10).',
      subBlocks: ['Нравственно-философская проблематика (совесть, выбор, сострадание)', 'Патриотизм, историческая память и культура', 'Человек, природа, наука и искусство']
    }
  ]
};

const MATH_PROFILE_BLUEPRINT = {
  key: 'math',
  examName: 'Профильная математика',
  totalTasks: 19,
  maxPrimary: 32,
  durationMinutes: 235,
  blockSelectionStyle: 'structural',
  blocks: [
    {
      id: 'math-geom1',
      code: 'Блок 1',
      title: 'Планиметрия, векторы и стереометрия (Часть 1)',
      subtitle: 'Задачи с кратким ответом по геометрии на плоскости, векторам и объёмам тел',
      taskNumbers: [1, 2, 3]
    },
    {
      id: 'math-prob',
      code: 'Блок 2',
      title: 'Теория вероятностей',
      subtitle: 'Классическая вероятность, условная вероятность, теоремы о сумме и произведении',
      taskNumbers: [4, 5]
    },
    {
      id: 'math-alg1',
      code: 'Блок 3',
      title: 'Уравнения, выражения и прикладные формулы (Часть 1)',
      subtitle: 'Базовые уравнения, преобразования тригонометрии/логарифмов/степеней, физические формулы',
      taskNumbers: [6, 7, 9]
    },
    {
      id: 'math-calc1',
      code: 'Блок 4',
      title: 'Производная, графики функций и экстремумы',
      subtitle: 'Касательная, графики элементарных функций, точки максимума/минимума',
      taskNumbers: [8, 11, 12]
    },
    {
      id: 'math-word',
      code: 'Блок 5',
      title: 'Текстовые задачи',
      subtitle: 'Движение по прямой, воде и окружности, совместная работа, смеси и сплавы',
      taskNumbers: [10]
    },
    {
      id: 'math-part2-core',
      code: 'Блок 6',
      title: 'Часть 2 · Уравнения, неравенства и экономика («Джентльменский набор»)',
      subtitle: 'Задания 13, 15, 16 с развёрнутым решением (+6 первичных баллов)',
      taskNumbers: [13, 15, 16]
    },
    {
      id: 'math-part2-geom',
      code: 'Блок 7',
      title: 'Часть 2 · Стереометрия и планиметрия повышенной сложности',
      subtitle: 'Доказательство пункта а) и вычисление пункта б) в заданиях 14 и 17',
      taskNumbers: [14, 17]
    },
    {
      id: 'math-part2-olymp',
      code: 'Блок 8',
      title: 'Часть 2 · Параметры и теория чисел',
      subtitle: 'Задачи высокого уровня сложности 18 и 19 (по 4 первичных балла)',
      taskNumbers: [18, 19]
    }
  ],
  tasks: [
    {
      num: 1, part: 1, points: 1, type: 'text', blockId: 'math-geom1',
      title: 'Планиметрия (треугольники, четырёхугольники, окружность)',
      fipiNote: 'Ответ — целое число или конечная десятичная дробь. Чёткое текстовое условие без необходимости внешнего чертежа (или с полным словесным описанием конфигурации).',
      subBlocks: ['Прямоугольный и равнобедренный треугольник', 'Параллелограмм, ромб и трапеция', 'Центральные/вписанные углы, касательные и описанная/вписанная окружность']
    },
    {
      num: 2, part: 1, points: 1, type: 'text', blockId: 'math-geom1',
      title: 'Векторы на координатной плоскости',
      fipiNote: 'Координаты векторов, длина вектора, скалярное произведение, косинус угла между векторами. Ответ — целое число или конечная десятичная дробь.',
      subBlocks: ['Линейные операции и длина вектора', 'Скалярное произведение и угол между векторами']
    },
    {
      num: 3, part: 1, points: 1, type: 'text', blockId: 'math-geom1',
      title: 'Стереометрия (объёмы и площади поверхностей)',
      fipiNote: 'Призма, пирамида, цилиндр, конус, шар, изменение линейных размеров или комбинации многогранников и тел вращения. Ответ — конечная десятичная дробь или целое число.',
      subBlocks: ['Призма, параллелепипед и пирамида', 'Цилиндр, конус и шар', 'Подобие тел и комбинации фигур']
    },
    {
      num: 4, part: 1, points: 1, type: 'text', blockId: 'math-prob',
      title: 'Начала теории вероятностей (простые события)',
      fipiNote: 'Классическое определение вероятности (жеребьёвка, билеты, насосы, монеты, кубики). Ответ — конечная десятичная дробь.',
      subBlocks: ['Классическая вероятность и противоположные события', 'Жеребьёвка, рассадка и симметрия']
    },
    {
      num: 5, part: 1, points: 1, type: 'text', blockId: 'math-prob',
      title: 'Вероятности сложных событий',
      fipiNote: 'Независимые и несовместные события, условная вероятность, формула полной вероятности / Байеса, схема Бернулли (автоматы с кофе, мишени, фабрики, тесты). Ответ — конечная десятичная дробь.',
      subBlocks: ['Несовместные и независимые события (автоматы, лампы, стрелки)', 'Условная вероятность и формула полной вероятности', 'Игральные кости и испытания до первого успеха']
    },
    {
      num: 6, part: 1, points: 1, type: 'text', blockId: 'math-alg1',
      title: 'Простейшие уравнения',
      fipiNote: 'Иррациональные, показательные, логарифмические, дробно-рациональные уравнения с отбором корня при необходимости. Ответ — число.',
      subBlocks: ['Показательные и логарифмические уравнения', 'Иррациональные и рациональные уравнения']
    },
    {
      num: 7, part: 1, points: 1, type: 'text', blockId: 'math-alg1',
      title: 'Вычисления и преобразования выражений',
      fipiNote: 'Тригонометрические (формулы приведения, двойного угла), логарифмические, степенные и иррациональные выражения. Все формулы строго в $...$.',
      subBlocks: ['Тригонометрические выражения и формулы приведения', 'Логарифмические выражения', 'Степени и корни $n$-й степени']
    },
    {
      num: 8, part: 1, points: 1, type: 'text', blockId: 'math-calc1',
      title: 'Производная и первообразная (геометрический и физический смысл)',
      fipiNote: 'Угловой коэффициент касательной, параллельность прямой, скорость/ускорение материальной точки или анализ свойств по заданному условию на $f(x)$ или $f\'(x)$.',
      subBlocks: ['Геометрический смысл производной и касательная', 'Физический смысл производной и первообразная', 'Монотонность и точки экстремума']
    },
    {
      num: 9, part: 1, points: 1, type: 'text', blockId: 'math-alg1',
      title: 'Задачи с прикладным содержанием',
      fipiNote: 'Физическая или экономическая формула из открытого банка ФИПИ; сведение к линейному, квадратному, показательному, логарифмическому или тригонометрическому уравнению/неравенству.',
      subBlocks: ['Степенные, квадратные и рациональные формулы', 'Показательные, логарифмические и тригонометрические формулы']
    },
    {
      num: 10, part: 1, points: 1, type: 'text', blockId: 'math-word',
      title: 'Текстовые задачи',
      fipiNote: 'Движение по прямой, по воде, по круговой трассе, средняя скорость, совместная работа, проценты, сплавы и растворы.',
      subBlocks: ['Движение по прямой, по воде и средняя скорость', 'Движение по окружности и протяжённые тела (поезда)', 'Совместная работа, трубы, сплавы и растворы']
    },
    {
      num: 11, part: 1, points: 1, type: 'text', blockId: 'math-calc1',
      title: 'Графики функций',
      fipiNote: 'Восстановление параметров функции (парабола, гипербола, логарифм, показательная, корень, тригонометрия) по точкам, через которые проходит график (чётко перечисли координаты узловых точек в условии!), и вычисление $f(x_0)$ или абсциссы пересечения.',
      subBlocks: ['Линейная, квадратичная функции и гипербола', 'Показательная, логарифмическая функции и корень', 'Пересечение двух графиков функций']
    },
    {
      num: 12, part: 1, points: 1, type: 'text', blockId: 'math-calc1',
      title: 'Наибольшее и наименьшее значения функций, точки экстремума',
      fipiNote: 'Исследование функции с помощью производной на отрезке или поиск точки максимума/минимума (многочлены, экспонента, натуральный логарифм, тригонометрия). Ответ — целое число или конечная десятичная дробь.',
      subBlocks: ['Многочлены, дроби и корни', 'Функции с $e^x$ и $\\ln x$', 'Тригонометрические функции на отрезке']
    },
    {
      num: 13, part: 2, points: 2, type: 'self_check', blockId: 'math-part2-core',
      title: 'Уравнение с отбором корней на отрезке',
      fipiNote: 'Пункт а) решить уравнение (1 б.), пункт б) найти корни на заданном промежутке (1 б.). В rubric дай точные ответы к а) и б) и критерии ФИПИ на 1 и 2 балла.',
      subBlocks: ['Тригонометрические уравнения и ОДЗ', 'Смешанные показательно-тригонометрические и логарифмические уравнения']
    },
    {
      num: 14, part: 2, points: 3, type: 'self_check', blockId: 'math-part2-geom',
      title: 'Стереометрическая задача (Часть 2)',
      fipiNote: 'Пункт а) доказательство (1 б.), пункт б) нахождение угла, расстояния или объёма сечения (2 б.). Полный критерий ФИПИ на 1, 2 и 3 балла.',
      subBlocks: ['Сечения многогранников и площади/объёмы', 'Углы и расстояния между прямыми и плоскостями в пространстве']
    },
    {
      num: 15, part: 2, points: 2, type: 'self_check', blockId: 'math-part2-core',
      title: 'Неравенство (логарифмическое, показательное, рациональное)',
      fipiNote: 'Полноценное неравенство уровня ФИПИ (метод рационализации, замена переменной, учёт ОДЗ). В rubric укажи точный ответ в виде объединения промежутков и критерии на 1–2 балла.',
      subBlocks: ['Логарифмические неравенства (в т.ч. переменное основание)', 'Показательные и дробно-рациональные неравенства']
    },
    {
      num: 16, part: 2, points: 2, type: 'self_check', blockId: 'math-part2-core',
      title: 'Финансовая математика (экономическая задача)',
      fipiNote: 'Кредиты (аннуитетные, дифференцированные или таблица остатков долга), вклады или оптимизация производства. В rubric приведи матмодель, вычисления и критерии ФИПИ (1 б. за верную матмодель, 2 б. за полное верное решение).',
      subBlocks: ['Дифференцированные платежи и таблицы долга', 'Аннуитетные платежи и смешанные схемы', 'Оптимизация производства и вклады']
    },
    {
      num: 17, part: 2, points: 3, type: 'self_check', blockId: 'math-part2-geom',
      title: 'Планиметрическая задача повышенной сложности (Часть 2)',
      fipiNote: 'Пункт а) доказательство геометрического факта (1 б.), пункт б) вычисление элемента конфигурации (2 б.). В rubric укажи ответ и критерии на 1, 2, 3 балла.',
      subBlocks: ['Окружности, касательные и вписанные четырёхугольники', 'Треугольники, высоты, биссектрисы и трапеции']
    },
    {
      num: 18, part: 2, points: 4, type: 'self_check', blockId: 'math-part2-olymp',
      title: 'Задача с параметром',
      fipiNote: 'Уравнение, неравенство или система с параметром $a$. В rubric дай полный разбор (графический или аналитический) и шкалу оценивания ФИПИ от 1 до 4 баллов.',
      subBlocks: ['Графический метод в координатах $(x; y)$ и $(x; a)$', 'Аналитический метод, симметрия и свойства функций']
    },
    {
      num: 19, part: 2, points: 4, type: 'self_check', blockId: 'math-part2-olymp',
      title: 'Числа и их свойства (олимпиадная задача)',
      fipiNote: 'Пункты а) (1 б.), б) (1 б.) и в) оценка + пример (2 б.). В rubric приведи примеры/доказательства по каждому пункту и критерии ФИПИ на 1–4 балла.',
      subBlocks: ['Делимость, остатки и числовые наборы', 'Последовательности, прогрессии и оценка + пример']
    }
  ]
};

const HISTORY_BLUEPRINT = {
  key: 'history',
  examName: 'История',
  totalTasks: 21,
  maxPrimary: 42,
  durationMinutes: 210,
  blockSelectionStyle: 'thematic', // блоки — исторические эпохи/разделы кодификатора ФИПИ, применяются ко всем форматам КИМ
  blocks: [
    {
      id: 'hist-ancient',
      code: 'Эпоха 1',
      title: 'Древняя Русь и удельная раздробленность (IX — сер. XV в.)',
      subtitle: 'Первые князья, крещение Руси, монгольское нашествие, возвышение Москвы до Василия II',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]
    },
    {
      id: 'hist-moscow',
      code: 'Эпоха 2',
      title: 'Российское государство в сер. XV — XVII в.',
      subtitle: 'Иван III, Иван IV Грозный, Смутное время, первые Романовы и бунташный век',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]
    },
    {
      id: 'hist-empire18',
      code: 'Эпоха 3',
      title: 'Российская империя в XVIII — первой пол. XIX в.',
      subtitle: 'Реформы Петра I, дворцовые перевороты, Екатерина II, Александр I, Отечественная война 1812 г., Николай I',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]
    },
    {
      id: 'hist-empire19',
      code: 'Эпоха 4',
      title: 'Российская империя во второй пол. XIX — нач. XX в. (до 1914 г.)',
      subtitle: 'Великие реформы Александра II, Александр III, индустриализация, Первая русская революция, Столыпин',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]
    },
    {
      id: 'hist-soviet-vov',
      code: 'Эпоха 5',
      title: 'Новейшая история: 1914–1945 гг. и Великая Отечественная война',
      subtitle: 'Первая мировая, Революция 1917 г., Гражданская война, НЭП, индустриализация, коренной перелом и Победа в ВОВ',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
    },
    {
      id: 'hist-modern',
      code: 'Эпоха 6',
      title: 'СССР в 1945–1991 гг. и современная Россия (1992–2020-е)',
      subtitle: 'Холодная война, оттепель, застой, перестройка, становление РФ и современность',
      taskNumbers: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21]
    },
    {
      id: 'hist-culture-world',
      code: 'Сквозной блок',
      title: 'История культуры России и Всеобщая история',
      subtitle: 'Памятники архитектуры, живописи, литературы (Зад. 7, 15–16) и синхронизация с зарубежной историей (Зад. 2, 21)',
      taskNumbers: [2, 7, 15, 16, 21]
    }
  ],
  tasks: [
    { num: 1, part: 1, points: 2, type: 'matching', title: 'События и годы (хронология)', fipiNote: 'Соответствие между 4 историческими событиями (А–Г) и 6 годами (1–6). 2 балла.' },
    { num: 2, part: 1, points: 1, type: 'sequence', title: 'Хронологическая последовательность (с зарубежной историей)', fipiNote: 'Расположить 3 события в хронологическом порядке (2 из истории России + 1 из всеобщей истории). 1 балл.' },
    { num: 3, part: 1, points: 2, type: 'matching', title: 'Процессы (явления) и факты', fipiNote: 'Соответствие между 4 процессами (А–Г) и 6 историческими фактами (1–6). 2 балла.' },
    { num: 4, part: 1, points: 3, type: 'matching', title: 'Географические объекты, события и время', fipiNote: 'Таблица по географии истории: соответствие 4 пропусков (А–Г) элементам из списка (города/реки, события, десятилетия/века). 3 балла.' },
    { num: 5, part: 1, points: 2, type: 'matching', title: 'События и их участники (современники)', fipiNote: 'Соответствие между 4 событиями (А–Г) и 6 историческими личностями (1–6). 2 балла.' },
    { num: 6, part: 1, points: 2, type: 'multiple', title: 'Анализ письменного исторического источника (Часть 1)', fipiNote: 'Приведи аутентичный исторический отрывок в поле passage и 6 суждений; нужно выбрать верные суждения (от 2 до 4). 2 балла.' },
    { num: 7, part: 1, points: 2, type: 'matching', title: 'Памятники культуры и их характеристики', fipiNote: 'Соответствие между 4 памятниками культуры (А–Г) и 6 характеристиками (автор, век, стиль, факт). 2 балла.' },
    { num: 8, part: 1, points: 1, type: 'text', title: 'Великая Отечественная война (работа с источником/описанием плаката)', fipiNote: 'Задание строго по ВОВ (1941–1945): заполнить пропуск в предложении (год, город, операция, военачальник — словом/словосочетанием). 1 балл.' },
    { num: 9, part: 1, points: 1, type: 'text', title: 'Историческая карта/схема: век, правитель или война (№ 9)', fipiNote: 'Подробно опиши текстовую легенду исторической схемы (маршруты походов, города, реки, цифрами 1–4 обозначенные пункты) в поле passage, чтобы задание решалось однозначно. Ответ — слово или название.' },
    { num: 10, part: 1, points: 1, type: 'text', title: 'Историческая карта/схема: географический объект или деятель (№ 10)', fipiNote: 'По той же схеме (passage) указать название города/реки/полководца, обозначенного на схеме. 1 балл.' },
    { num: 11, part: 1, points: 1, type: 'text', title: 'Историческая карта/схема: работа с фрагментом текста о событии на карте (№ 11)', fipiNote: 'По схеме и короткому отрывку летописи/документа определить цифру или название пункта на схеме. 1 балл.' },
    { num: 12, part: 1, points: 2, type: 'multiple', title: 'Историческая карта/схема: выбор верных суждений (№ 12)', fipiNote: 'Выбрать верные суждения по исторической схеме (от 2 до 4 из 6). 2 балла.' },
    { num: 13, part: 2, points: 2, type: 'self_check', title: 'Атрибуция письменного источника (Часть 2, № 13)', fipiNote: 'Дай развёрнутый исторический документ в passage. Назвать век/год, автора/правителя и др. (3 элемента атрибуции). 2 балла.' },
    { num: 14, part: 2, points: 2, type: 'self_check', title: 'Поиск информации в историческом источнике (№ 14)', fipiNote: 'По тексту документа к № 13 ответить на 3 вопроса строго по тексту (без избыточного цитирования). 2 балла.' },
    { num: 15, part: 2, points: 2, type: 'self_check', title: 'Анализ памятника культуры и обоснование датировки/события (№ 15)', fipiNote: 'Дай детальное описание изображения марки/монеты/плаката в passage. Указать событие/деятеля и привести чёткое обоснование расчёта/атрибуции. 2 балла.' },
    { num: 16, part: 2, points: 2, type: 'self_check', title: 'Выбор памятника культуры эпохи и его автор/стиль (№ 16)', fipiNote: 'Из 4 описанных памятников архитектуры/живописи выбрать созданный в указанный период/стиль и назвать его архитектора/автора/город. 2 балла.' },
    { num: 17, part: 2, points: 3, type: 'self_check', title: 'Великая Отечественная война по двум источникам (№ 17)', fipiNote: 'Два фрагмента воспоминаний об одной битве/операции ВОВ в passage: назвать битву, период/командующего и ответ по тексту. 3 балла.' },
    { num: 18, part: 2, points: 3, type: 'self_check', title: 'Причинно-следственные связи (№ 18)', fipiNote: 'Указать 3 причины (предпосылки) ИЛИ 3 последствия конкретного исторического события. Запрещены абстрактные общие фразы — только конкретные факты в rubric. 3 балла.' },
    { num: 19, part: 2, points: 2, type: 'self_check', title: 'Раскрытие исторического понятия + исторический факт (№ 19)', fipiNote: 'Раскрыть смысл исторического термина (родовое понятие + видовые признаки, 1 б.) и привести 1 конкретный исторический факт с этим понятием (1 б.). 2 балла.' },
    { num: 20, part: 2, points: 3, type: 'self_check', title: 'Сравнение исторических процессов: тезис и два обоснования (№ 20)', fipiNote: 'Сформулировать обобщённый оценочный тезис о различиях/сходстве двух эпох/правителей и 2 конкретных обоснования с фактами по обеим сравниваемым сторонам. 3 балла.' },
    { num: 21, part: 2, points: 3, type: 'self_check', title: 'Аргументация точки зрения (Россия и Всеобщая история, № 21)', fipiNote: 'Привести аргумент для истории России и аргумент для зарубежной истории (конкретной страны) в подтверждение общей исторической закономерности. Факт + объяснение связи с тезисом. 3 балла.' }
  ]
};

const SOCIAL_BLUEPRINT = {
  key: 'social',
  examName: 'Обществознание',
  totalTasks: 25,
  maxPrimary: 58,
  durationMinutes: 210,
  blockSelectionStyle: 'hybrid', // есть прямая привязка Части 1 + сквозные задания Части 2 (17–25) по выбранным блокам
  blocks: [
    {
      id: 'soc-human',
      code: 'Раздел 1',
      title: 'Человек и общество (вкл. духовную культуру)',
      subtitle: 'Деятельность, познание, истина, наука, образование, мораль, религия, глобальные проблемы',
      part1Tasks: [1, 2, 3, 4],
      part2Tasks: [17, 18, 19, 20, 22, 24, 25]
    },
    {
      id: 'soc-econ',
      code: 'Раздел 2',
      title: 'Экономика',
      subtitle: 'Рынок, спрос и предложение, фирма, издержки, конкуренция, банки, инфляция, налоги, бюджет, ВВП',
      part1Tasks: [1, 5, 6, 7],
      part2Tasks: [17, 18, 19, 20, 21, 22, 24, 25]
    },
    {
      id: 'soc-social',
      code: 'Раздел 3',
      title: 'Социальные отношения',
      subtitle: 'Стратификация, мобильность, социальные группы, семья, социализация, отклоняющееся поведение, этносы',
      part1Tasks: [1, 8, 9],
      part2Tasks: [17, 18, 19, 20, 22, 24, 25]
    },
    {
      id: 'soc-politics',
      code: 'Раздел 4',
      title: 'Политика',
      subtitle: 'Власть, государство, режимы, выборы, партии, СМИ, политическое лидерство, органы госвласти РФ',
      part1Tasks: [1, 10, 11, 13],
      part2Tasks: [17, 18, 19, 20, 22, 23, 24, 25]
    },
    {
      id: 'soc-law',
      code: 'Раздел 5',
      title: 'Право и Конституция РФ',
      subtitle: 'Система права, Конституция РФ, гражданское, трудовое, семейное, административное, уголовное и процессуальное право',
      part1Tasks: [1, 12, 13, 14, 15, 16],
      part2Tasks: [17, 18, 19, 20, 22, 23, 24, 25]
    }
  ],
  tasks: [
    { num: 1, part: 1, points: 1, type: 'text', title: 'Выбор двух «выпадающих» понятий из 6', fipiNote: 'Перечень из 6 пронумерованных терминов, все кроме ДВУХ относятся к заданному обобщающему понятию. Записать две цифры в порядке возрастания.' },
    { num: 2, part: 1, points: 2, type: 'multiple', blockId: 'soc-human', title: 'Человек и общество: выбор верных суждений', fipiNote: 'Выбрать верные суждения (от 2 до 4 из 5). 2 балла.' },
    { num: 3, part: 1, points: 1, type: 'matching', blockId: 'soc-human', title: 'Человек и общество: установление соответствия', fipiNote: 'Соответствие между 5 примерами/признаками (А–Д) и 2–3 видами (познание, истина, культура, наука, глобальные проблемы). 1 балл.' },
    { num: 4, part: 1, points: 2, type: 'multiple', blockId: 'soc-human', title: 'Человек и общество: задача-ситуация', fipiNote: 'Социальная/познавательная ситуация с выбором 2–4 верных характеристик из 6 вариантов. 2 балла.' },
    { num: 5, part: 1, points: 2, type: 'multiple', blockId: 'soc-econ', title: 'Экономика: выбор верных суждений', fipiNote: 'Выбрать верные суждения об экономике (2–4 из 5): инфляция, рынок труда, ценные бумаги, ЦБ РФ, налоги, ВВП. 2 балла.' },
    { num: 6, part: 1, points: 2, type: 'matching', blockId: 'soc-econ', title: 'Экономика: установление соответствия', fipiNote: 'Соответствие 5 позиций (А–Д) видам издержек, налогов (федеральные/региональные/местные — ст. 13–15 НК РФ!), факторов производства или функций банков. 2 балла.' },
    { num: 7, part: 1, points: 2, type: 'multiple', blockId: 'soc-econ', title: 'Экономика: задача-кейс', fipiNote: 'Кейс про фирму, государство Z или домохозяйство: выбрать 2–4 верных вывода/признака из 6. 2 балла.' },
    { num: 8, part: 1, points: 2, type: 'multiple', blockId: 'soc-social', title: 'Социальные отношения: выбор верных суждений', fipiNote: 'Выбрать 2–4 верных суждения из 5 по социологии (стратификация, мобильность, социальный контроль, семья, молодёжь, этносы). 2 балла.' },
    { num: 9, part: 1, points: 1, type: 'multiple', blockId: 'soc-social', title: 'Анализ статистического опроса / диаграммы', fipiNote: 'Приведи в условии таблицу результатов социологического опроса (%) для двух групп респондентов; выбрать 2–4 верных вывода из 5 строго по данным таблицы. 1 балл.' },
    { num: 10, part: 1, points: 2, type: 'multiple', blockId: 'soc-politics', title: 'Политика: выбор верных суждений', fipiNote: 'Выбрать 2–4 верных суждения из 5 (политическая система, государство, избирательные системы, партии, элита, лидерство). 2 балла.' },
    { num: 11, part: 1, points: 2, type: 'multiple', blockId: 'soc-politics', title: 'Политика: задача о государстве Z', fipiNote: 'Кейс про форму государства Z, выборы или политическую партию: выбрать 2–4 характеристики из 6. 2 балла.' },
    { num: 12, part: 1, points: 1, type: 'multiple', blockId: 'soc-law', title: 'Основы конституционного строя и права гражданина по Конституции РФ', fipiNote: 'Строго по главам 1 и 2 Конституции РФ: выбрать 2–4 верных положения из 5. 1 балл.' },
    { num: 13, part: 1, points: 2, type: 'matching', blockId: 'soc-politics', title: 'Полномочия органов госвласти РФ и разграничение предметов ведения (Конституция РФ)', fipiNote: 'Строго по ст. 71–72 или гл. 4–7 Конституции РФ (с поправками): соответствие 5 полномочий (А–Д) органам власти РФ (Президент, Госдума, Совет Федерации, Правительство, Конституционный Суд) ИЛИ ведению РФ и совместному ведению. 2 балла.' },
    { num: 14, part: 1, points: 2, type: 'multiple', blockId: 'soc-law', title: 'Право: выбор верных суждений', fipiNote: 'Выбрать 2–4 верных суждения из 5 по отраслям российского права (ГК, ТК, СК, УК, КоАП, ГПК, УПК). 2 балла.' },
    { num: 15, part: 1, points: 2, type: 'matching', blockId: 'soc-law', title: 'Право: установление соответствия', fipiNote: 'Соответствие 5 позиций (А–Д) видам юридической ответственности, субъектам процесса, способам защиты гражданских прав или правам/обязанностям работника. 2 балла.' },
    { num: 16, part: 1, points: 2, type: 'multiple', blockId: 'soc-law', title: 'Право: юридическая задача-ситуация', fipiNote: 'Правовой кейс (трудовой договор, брачный договор, наследование, организационно-правовая форма юрлица, воинская обязанность / АГС): выбрать 2–4 позиции из 6. 2 балла.' },
    { num: 17, part: 2, points: 2, type: 'self_check', title: 'Поиск информации в обществоведческом тексте (№ 17)', fipiNote: 'Обязательно дай полноценный научно-популярный обществоведческий текст (~200–280 слов) в поле passage. Три прямых вопроса строго по тексту. 2 балла.' },
    { num: 18, part: 2, points: 2, type: 'self_check', title: 'Признаки понятия и связь явлений по тексту (№ 18)', fipiNote: '1) Указать не менее трёх основных признаков обществоведческого понятия (не менее 2 обязательных сущностных по учебникам ФПУ!); 2) объяснить связь явлений из текста. 2 балла.' },
    { num: 19, part: 2, points: 3, type: 'self_check', title: 'Конкретизация положений текста тремя развёрнутыми примерами (№ 19)', fipiNote: 'Проиллюстрировать 3 примерами (развёрнутые предложения с конкретными субъектами и действиями, в т.ч. из российской действительности при требовании КИМ). 3 балла.' },
    { num: 20, part: 2, points: 3, type: 'self_check', title: 'Три теоретических суждения / аргумента по проблеме текста (№ 20)', fipiNote: 'Сформулировать 3 развёрнутых теоретических аргумента/суждения (не бытовые примеры, а причинно-следственные и функциональные объяснения!). 3 балла.' },
    { num: 21, part: 2, points: 3, type: 'self_check', blockId: 'soc-econ', title: 'График спроса и предложения: равновесная цена и неценовые факторы (№ 21)', fipiNote: 'Чётко опиши сдвиг кривой спроса $D \\to D_1$ или предложения $S \\to S_1$ (вправо или влево) при неизменной второй кривой на конкретном рынке: 1) как изменилась равновесная цена; 2) неценовой фактор с объяснением применительно к этому рынку; 3) как изменятся второй показатель и равновесная цена при заданном условии. 3 балла.' },
    { num: 22, part: 2, points: 4, type: 'self_check', title: 'Составная задача-кейс из 4 вопросов по разным блокам (№ 22)', fipiNote: 'Описание государства Z / семьи / экономики с 4 чёткими вопросами по обществознанию. По 1 баллу за каждый из 4 вопросов (макс. 4 балла).' },
    { num: 23, part: 2, points: 3, type: 'self_check', blockId: 'soc-law', title: 'Характеристика Конституции РФ (три подтверждения, № 23)', fipiNote: 'Подтвердить 3 положениями Конституции РФ характеристики РФ (социальное, светское, демократическое, федеративное государство, республиканская форма правления, идеологическое многообразие, гарантия презумпции невиновности и др.) — без номеров статей, развёрнутыми предложениями. 3 балла.' },
    { num: 24, part: 2, points: 4, type: 'self_check', title: 'Сложный план развёрнутого ответа по теме (№ 24)', fipiNote: 'Составить сложный план: минимум 3 пункта, непосредственно раскрывающих тему по существу, детализированных в подпунктах (минимум по 3 подпункта, кроме случаев, где их всего два с точки зрения общественных наук). В rubric дай эталонный план с обязательными пунктами ФИПИ и критериями К24.1 (3 б.) + К24.2 (1 б.). 4 балла.' },
    { num: 25, part: 2, points: 6, type: 'self_check', title: 'Обоснование + ответ на вопрос + три примера (№ 25)', fipiNote: '1) Обоснование связи/необходимости в нескольких связанных предложениях с опорой на теорию (2 б.); 2) ответ на вопрос — 3 элемента (1 б.); 3) по 1 развёрнутому примеру для каждого из 3 названных в п. 2 элементов, строго применительно к РФ, где требуется (3 б.). Итого 6 баллов.' }
  ]
};

const INFORMATICS_BLUEPRINT = {
  key: 'informatics',
  examName: 'Информатика (КЕГЭ)',
  totalTasks: 27,
  maxPrimary: 29,
  durationMinutes: 235,
  blockSelectionStyle: 'structural',
  blocks: [
    { id: 'inf-models', code: 'Блок 1', title: 'Графы, базы данных и математическая логика', subtitle: 'Задания 1–3, 13, 15 (таблицы истинности, реляционные БД, IP-сети)', taskNumbers: [1, 2, 3, 13, 15] },
    { id: 'inf-coding', code: 'Блок 2', title: 'Кодирование информации, комбинаторика и системы счисления', subtitle: 'Задания 4, 7, 8, 10, 11, 14 (Фано, звук/графика, объём паролей)', taskNumbers: [4, 7, 8, 10, 11, 14] },
    { id: 'inf-algo1', code: 'Блок 3', title: 'Алгоритмы, исполнители, таблицы и рекурсия (Часть 1)', subtitle: 'Задания 5, 6, 9, 12, 16, 17, 18, 22, 23', taskNumbers: [5, 6, 9, 12, 16, 17, 18, 22, 23] },
    { id: 'inf-games', code: 'Блок 4', title: 'Теория игр (выигрышная стратегия)', subtitle: 'Связанная тройка заданий 19, 20, 21 на одну или две кучи камней', taskNumbers: [19, 20, 21] },
    { id: 'inf-prog2', code: 'Блок 5', title: 'Программирование повышенной и высокой сложности', subtitle: 'Строки, делители/маски, жадные алгоритмы и анализ больших данных (Зад. 24–27)', taskNumbers: [24, 25, 26, 27] }
  ],
  tasks: [
    { num: 1, part: 1, points: 1, type: 'text', blockId: 'inf-models', title: 'Анализ информационных моделей (граф и таблица дорог)' },
    { num: 2, part: 1, points: 1, type: 'text', blockId: 'inf-models', title: 'Таблицы истинности логических выражений' },
    { num: 3, part: 1, points: 1, type: 'text', blockId: 'inf-models', title: 'Поиск информации в реляционных базах данных' },
    { num: 4, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Неравномерное двоичное кодирование и условие Фано' },
    { num: 5, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Анализ и построение алгоритмов для автоматов' },
    { num: 6, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Циклические алгоритмы для исполнителя Черепаха' },
    { num: 7, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Кодирование графической и звуковой информации, скорость передачи' },
    { num: 8, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Комбинаторика и системы счисления (подсчёт слов и чисел)' },
    { num: 9, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Обработка числовой информации в электронных таблицах' },
    { num: 10, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Поиск слов и подстрок в текстовом документе' },
    { num: 11, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Вычисление информационного объёма идентификаторов и паролей' },
    { num: 12, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Выполнение алгоритмов для исполнителя Редактор' },
    { num: 13, part: 1, points: 1, type: 'text', blockId: 'inf-models', title: 'IP-адресация и маски подсетей' },
    { num: 14, part: 1, points: 1, type: 'text', blockId: 'inf-coding', title: 'Позиционные системы счисления и арифметика с основанием $p$' },
    { num: 15, part: 1, points: 1, type: 'text', blockId: 'inf-models', title: 'Истинность логического выражения с параметром $A$ (отрезки, ДЕЛ, поразрядная конъюнкция)' },
    { num: 16, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Вычисление рекуррентных выражений' },
    { num: 17, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Обработка целочисленных последовательностей (пары и тройки элементов)' },
    { num: 18, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Динамическое программирование в таблицах (Робот-сборщик монет)' },
    { num: 19, part: 1, points: 1, type: 'text', blockId: 'inf-games', title: 'Теория игр: выигрыш за 1 ход / после неудачного хода (№ 19)' },
    { num: 20, part: 1, points: 1, type: 'text', blockId: 'inf-games', title: 'Теория игр: выигрышная стратегия за 2 хода (№ 20)' },
    { num: 21, part: 1, points: 1, type: 'text', blockId: 'inf-games', title: 'Теория игр: выигрышная стратегия за 1 или 2 хода (№ 21)' },
    { num: 22, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Многопроцессорные системы и параллельные процессы' },
    { num: 23, part: 1, points: 1, type: 'text', blockId: 'inf-algo1', title: 'Динамическое программирование: количество программ исполнителя' },
    { num: 24, part: 1, points: 1, type: 'text', blockId: 'inf-prog2', title: 'Обработка символьных строк (максимальная подстрока)' },
    { num: 25, part: 1, points: 1, type: 'self_check', blockId: 'inf-prog2', title: 'Обработка целочисленной информации: маски чисел и поиск делителей' },
    { num: 26, part: 1, points: 2, type: 'self_check', blockId: 'inf-prog2', title: 'Обработка данных с помощью сортировки (жадные алгоритмы, 2 ответа)' },
    { num: 27, part: 1, points: 2, type: 'self_check', blockId: 'inf-prog2', title: 'Кластеризация / эффективный алгоритм обработки больших данных (файлы A и B)' }
  ]
};

const PHYSICS_BLUEPRINT = {
  key: 'physics',
  examName: 'Физика',
  totalTasks: 26,
  maxPrimary: 45,
  durationMinutes: 235,
  blockSelectionStyle: 'structural',
  blocks: [
    { id: 'phys-mech', code: 'Блок 1', title: 'Механика (Часть 1)', subtitle: 'Кинематика, динамика, законы сохранения, статика, колебания (Зад. 1–6)', taskNumbers: [1, 2, 3, 4, 5, 6] },
    { id: 'phys-mkt', code: 'Блок 2', title: 'МКТ и термодинамика (Часть 1)', subtitle: 'Идеальный газ, изопроцессы, влажность, тепловые явления, КПД (Зад. 7–10)', taskNumbers: [7, 8, 9, 10] },
    { id: 'phys-electro', code: 'Блок 3', title: 'Электродинамика и оптика (Часть 1)', subtitle: 'Электростатика, постоянный ток, магнетизм, ЭМ-колебания, оптика (Зад. 11–15)', taskNumbers: [11, 12, 13, 14, 15] },
    { id: 'phys-quant', code: 'Блок 4', title: 'Квантовая физика и методология эксперимента', subtitle: 'Ядерная физика, фотоэффект, выбор утверждений, погрешности и опыт (Зад. 16–20)', taskNumbers: [16, 17, 18, 19, 20] },
    { id: 'phys-part2', code: 'Блок 5', title: 'Часть 2 · Качественная и расчётные задачи с обоснованием', subtitle: 'Задания 21–26 с развёрнутым решением (механика, МКТ, электродинамика)', taskNumbers: [21, 22, 23, 24, 25, 26] }
  ],
  tasks: Array.from({ length: 26 }, (_, i) => {
    const n = i + 1;
    const names = {
      1: ['Кинематика (графики и равномерное/равноускоренное движение)', 'text', 1, 'phys-mech'],
      2: ['Динамика (законы Ньютона, силы тяжести, упругости, трения)', 'text', 1, 'phys-mech'],
      3: ['Импульс, механическая работа и энергия', 'text', 1, 'phys-mech'],
      4: ['Статика, гидростатика и механические колебания', 'text', 1, 'phys-mech'],
      5: ['Комплексный анализ механического процесса (выбор 2–3 утверждений)', 'multiple', 2, 'phys-mech'],
      6: ['Изменение физических величин в механике (соответствие)', 'matching', 2, 'phys-mech'],
      7: ['Основное уравнение МКТ и газовые законы', 'text', 1, 'phys-mkt'],
      8: ['Термодинамика, количество теплоты и КПД тепловых машин', 'text', 1, 'phys-mkt'],
      9: ['Комплексный анализ процессов МКТ и термодинамики (множественный выбор)', 'multiple', 2, 'phys-mkt'],
      10: ['Изменение величин в тепловых процессах (соответствие)', 'matching', 2, 'phys-mkt'],
      11: ['Электростатика и законы постоянного тока', 'text', 1, 'phys-electro'],
      12: ['Магнитное поле, ЭМ-индукция и электромагнитные колебания', 'text', 1, 'phys-electro'],
      13: ['Геометрическая и волновая оптика, колебательный контур', 'text', 1, 'phys-electro'],
      14: ['Комплексный анализ процессов электродинамики (множественный выбор)', 'multiple', 2, 'phys-electro'],
      15: ['Изменение величин и формулы в электродинамике (соответствие)', 'matching', 2, 'phys-electro'],
      16: ['Ядерные реакции, радиоактивный распад и атом Бора', 'text', 1, 'phys-quant'],
      17: ['Фотоэффект и корпускулярно-волновой дуализм (соответствие)', 'matching', 2, 'phys-quant'],
      18: ['Теоретические утверждения по всем разделам курса физики', 'multiple', 2, 'phys-quant'],
      19: ['Показания измерительных приборов с учётом погрешности', 'text', 1, 'phys-quant'],
      20: ['Планирование физического эксперимента (выбор 2 установок)', 'text', 1, 'phys-quant'],
      21: ['Качественная задача с опорой на физические законы (Часть 2)', 'self_check', 3, 'phys-part2'],
      22: ['Расчётная задача по механике или МКТ (2 балла)', 'self_check', 2, 'phys-part2'],
      23: ['Расчётная задача по МКТ или электродинамике (2 балла)', 'self_check', 2, 'phys-part2'],
      24: ['Расчётная задача высокой сложности по МКТ и термодинамике (3 балла)', 'self_check', 3, 'phys-part2'],
      25: ['Расчётная задача высокой сложности по электродинамике (3 балла)', 'self_check', 3, 'phys-part2'],
      26: ['Расчётная задача по механике с обоснованием применимости законов (4 балла)', 'self_check', 4, 'phys-part2']
    }[n];
    return { num: n, part: n <= 20 ? 1 : 2, title: names[0], type: names[1], points: names[2], blockId: names[3] };
  })
};

const CHEMISTRY_BLUEPRINT = {
  key: 'chemistry',
  examName: 'Химия',
  totalTasks: 34,
  maxPrimary: 56,
  durationMinutes: 210,
  blockSelectionStyle: 'structural',
  blocks: [
    { id: 'chem-general', code: 'Блок 1', title: 'Общая химия и строение вещества', subtitle: 'Атом, ПСХЭ, связи, степени окисления, скорость, равновесие, электролиз, гидролиз (Зад. 1–5, 17–23)', taskNumbers: [1, 2, 3, 4, 5, 17, 18, 19, 20, 21, 22, 23] },
    { id: 'chem-inorg', code: 'Блок 2', title: 'Неорганическая химия (Часть 1)', subtitle: 'Свойства оксидов, кислот, оснований, солей, металлов и неметаллов (Зад. 6–9, 24)', taskNumbers: [6, 7, 8, 9, 24] },
    { id: 'chem-org', code: 'Блок 3', title: 'Органическая химия (Часть 1)', subtitle: 'Углеводороды, кислород- и азотсодержащие вещества, полимеры (Зад. 10–16, 25)', taskNumbers: [10, 11, 12, 13, 14, 15, 16, 25] },
    { id: 'chem-calc1', code: 'Блок 4', title: 'Расчётные задачи первой части', subtitle: 'Массовая доля в растворе, термохимия, выход реакции / примеси (Зад. 26–28)', taskNumbers: [26, 27, 28] },
    { id: 'chem-part2', code: 'Блок 5', title: 'Часть 2 · ОВР, РИО, цепочки и задача 34', subtitle: 'Развёрнутые задания 29–34 (ОВР, ионный обмен, неорганика, органика, расчётная 34)', taskNumbers: [29, 30, 31, 32, 33, 34] }
  ],
  tasks: Array.from({ length: 34 }, (_, i) => {
    const n = i + 1;
    const part = n <= 28 ? 1 : 2;
    let blockId = 'chem-general';
    if ([6, 7, 8, 9, 24].includes(n)) blockId = 'chem-inorg';
    else if ((n >= 10 && n <= 16) || n === 25) blockId = 'chem-org';
    else if (n >= 26 && n <= 28) blockId = 'chem-calc1';
    else if (n >= 29) blockId = 'chem-part2';
    const titles = {
      1: 'Строение электронных оболочек атомов', 2: 'Изменение свойств элементов по ПСХЭ', 3: 'Валентность и степень окисления',
      4: 'Типы химической связи и кристаллических решёток', 5: 'Классификация и номенклатура неорганических веществ',
      6: 'Химические свойства неорганических веществ (выбор реагентов)', 7: 'Соответствие вещества и набора реагентов',
      8: 'Продукты взаимодействия неорганических веществ', 9: 'Взаимосвязь неорганических веществ (X и Y)',
      10: 'Классификация и номенклатура органических соединений', 11: 'Гибридизация, изомерия и гомология в органике',
      12: 'Химические свойства углеводородов и кислородсодержащих веществ', 13: 'Амины, аминокислоты, белки, жиры и углеводы',
      14: 'Установление соответствия в реакциях углеводородов', 15: 'Установление соответствия в реакциях кислородсодержащих соединений',
      16: 'Взаимосвязь органических соединений (цепочка X и Y)', 17: 'Классификация химических реакций',
      18: 'Скорость химической реакции и факторы её изменения', 19: 'Окислительно-восстановительные реакции (окислитель/восстановитель)',
      20: 'Электролиз расплавов и растворов электролитов', 21: 'Гидролиз солей и среда водных растворов (шкала pH)',
      22: 'Смещение химического равновесия (принцип Ле Шателье)', 23: 'Расчёт равновесных и исходных концентраций в реакторе',
      24: 'Качественные реакции на неорганические и органические вещества', 25: 'Химическое производство, полимеры, лабораторная посуда',
      26: 'Расчёт массовой доли растворённого вещества при смешивании/выпаривании', 27: 'Расчёты по термохимическим уравнениям',
      28: 'Расчёты по уравнению реакции (примеси или выход продукта)', 29: 'Составление ОВР с электронным балансом (Часть 2)',
      30: 'Реакция ионного обмена (молекулярное, полное и сокращённое ионные уравнения)', 31: 'Мысленный эксперимент: 4 уравнения неорганических реакций',
      32: 'Цепочка из 5 превращений органических веществ со структурными формулами', 33: 'Установление молекулярной и структурной формулы органического вещества',
      34: 'Комплексная расчётная задача (атомистика, электролиз, растворимость, пластинка)'
    };
    const pts = n >= 29 ? ({ 29: 2, 30: 2, 31: 4, 32: 5, 33: 3, 34: 4 }[n]) : ([7, 8, 14, 15, 22, 23, 24].includes(n) ? 2 : 1);
    const type = part === 2 ? 'self_check' : ([7, 8, 14, 15, 19, 20, 22, 24, 25].includes(n) ? 'matching' : (n >= 26 ? 'text' : 'multiple'));
    return { num: n, part, points: pts, type, blockId, title: titles[n] };
  })
};

const BIOLOGY_BLUEPRINT = {
  key: 'biology',
  examName: 'Биология',
  totalTasks: 28,
  maxPrimary: 57,
  durationMinutes: 235,
  blockSelectionStyle: 'structural',
  blocks: [
    { id: 'bio-cell', code: 'Блок 1', title: 'Цитология, биохимия и генетика (Часть 1)', subtitle: 'Методы биологии, клетка, метаболизм, митоз/мейоз, задачи по генетике (Зад. 1–8)', taskNumbers: [1, 2, 3, 4, 5, 6, 7, 8] },
    { id: 'bio-diversity', code: 'Блок 2', title: 'Многообразие организмов: ботаника, зоология, грибы и бактерии', subtitle: 'Строение, жизненные циклы и систематика растений и животных (Зад. 9–12)', taskNumbers: [9, 10, 11, 12] },
    { id: 'bio-human', code: 'Блок 3', title: 'Анатомия и физиология человека', subtitle: 'Ткани, нервная, эндокринная, кровеносная, дыхательная, выделительная системы (Зад. 13–16)', taskNumbers: [13, 14, 15, 16] },
    { id: 'bio-evo-eco', code: 'Блок 4', title: 'Эволюция, экология и анализ данных (Часть 1)', subtitle: 'Факторы эволюции, ароморфозы, экосистемы, биосфера, таблицы и графики (Зад. 17–21)', taskNumbers: [17, 18, 19, 20, 21] },
    { id: 'bio-part2', code: 'Блок 5', title: 'Часть 2 · Эксперимент, эвристические задачи, биосинтез и генетика', subtitle: 'Развёрнутые задания 22–28 (нулевая гипотеза, геохронология, синтез белка, сцепленное наследование)', taskNumbers: [22, 23, 24, 25, 26, 27, 28] }
  ],
  tasks: Array.from({ length: 28 }, (_, i) => {
    const n = i + 1;
    const part = n <= 21 ? 1 : 2;
    let blockId = 'bio-cell';
    if (n >= 9 && n <= 12) blockId = 'bio-diversity';
    else if (n >= 13 && n <= 16) blockId = 'bio-human';
    else if (n >= 17 && n <= 21) blockId = 'bio-evo-eco';
    else if (n >= 22) blockId = 'bio-part2';
    const titles = {
      1: 'Методы, уровни организации и признаки живого', 2: 'Прогноз изменения параметров в биологическом эксперименте',
      3: 'Расчётная задача по цитологии (нуклеотиды, кодоны, плоидность)', 4: 'Простейшая генетическая задача (родословная или моногибридное скрещивание)',
      5: 'Цитология и процессы жизнедеятельности по схеме (№ 5)', 6: 'Соответствие по схеме клетки / метаболизма / гаметогенеза (№ 6)',
      7: 'Цитология и размножение организмов (выбор 3 из 6)', 8: 'Последовательность процессов в клетке и селекции',
      9: 'Ботаника и зоология: работа с биологическим рисунком (№ 9)', 10: 'Ботаника и зоология: соответствие по объектам со схемы (№ 10)',
      11: 'Многообразие растений и животных (выбор 3 из 6)', 12: 'Систематика таксонов (последовательность от наибольшего или наименьшего)',
      13: 'Анатомия человека: работа со схемой органа (№ 13)', 14: 'Анатомия человека: соответствие функций и структур (№ 14)',
      15: 'Организм человека и гигиена (выбор 3 из 6)', 16: 'Последовательность физиологических процессов в организме человека',
      17: 'Эволюция живой природы (выбор 3 предложений с критериями вида / факторами)', 18: 'Экологические закономерности и биосфера (выбор 3 из 6)',
      19: 'Соответствие по эволюции и экологии', 20: 'Заполнение пропусков в биологической таблице',
      21: 'Анализ графика или таблицы экспериментальных данных', 22: 'Методология эксперимента: переменные и нулевая гипотеза (Часть 2)',
      23: 'Объяснение результатов эксперимента из задания 22', 24: 'Задание с изображением биологического объекта / геохронологической таблицей',
      25: 'Эвристическая задача по цитологии, ботанике, зоологии или анатомии', 26: 'Эвристическая задача по эволюции и экологии',
      27: 'Задача на биосинтез белка (палиндром / рамка считывания) ИЛИ Харди-Вайнберга / жизненный цикл растений',
      28: 'Генетическая задача (псевдоаутосомное, сцепленное с полом наследование, кроссинговер, летальные гены)'
    };
    const pts = part === 2 ? 3 : ([1, 3, 4, 5, 9, 13].includes(n) ? 1 : 2);
    const type = part === 2 ? 'self_check' : ([1, 3, 4, 5, 9, 13].includes(n) ? 'text' : ([8, 12, 16].includes(n) ? 'sequence' : ([2, 6, 10, 14, 19, 20].includes(n) ? 'matching' : 'multiple')));
    return { num: n, part, points: pts, type, blockId, title: titles[n] };
  })
};
const FIPI_SUBJECT_CATALOG = {
  russian: RUSSIAN_BLUEPRINT,
  math: MATH_PROFILE_BLUEPRINT,
  history: HISTORY_BLUEPRINT,
  social: SOCIAL_BLUEPRINT,
  informatics: INFORMATICS_BLUEPRINT,
  physics: PHYSICS_BLUEPRINT,
  chemistry: CHEMISTRY_BLUEPRINT,
  biology: BIOLOGY_BLUEPRINT
};

/**
 * Определяет официальную спецификацию ФИПИ для предмета (по его ID или названию).
 * Если пользователь добавил нестандартный предмет, строит адаптивный шаблон ФИПИ на основе его плана.
 */
function getFipiBlueprintForSubject(subject) {
  if (!subject) return RUSSIAN_BLUEPRINT;
  if (FIPI_SUBJECT_CATALOG[subject.id]) return FIPI_SUBJECT_CATALOG[subject.id];

  const norm = `${subject.name || ''} ${subject.shortName || ''}`.toLowerCase();
  if (/русск/.test(norm)) return RUSSIAN_BLUEPRINT;
  if (/проф.*мат|алгебр|математ/.test(norm) && !/баз/.test(norm)) return MATH_PROFILE_BLUEPRINT;
  if (/истор/.test(norm)) return HISTORY_BLUEPRINT;
  if (/обществ/.test(norm)) return SOCIAL_BLUEPRINT;
  if (/информ|кегэ/.test(norm)) return INFORMATICS_BLUEPRINT;
  if (/физик/.test(norm)) return PHYSICS_BLUEPRINT;
  if (/хими/.test(norm)) return CHEMISTRY_BLUEPRINT;
  if (/биолог/.test(norm)) return BIOLOGY_BLUEPRINT;

  // Универсальный адаптер ФИПИ для любого другого предмета ЕГЭ (Английский, Литература, География, Базовая математика и др.)
  const userModules = [...new Set((subject.topics || []).map((t) => t.module).filter(Boolean))];
  const fallbackBlocks = userModules.length > 0
    ? userModules.map((mod, idx) => ({
        id: `custom-blk-${idx + 1}`,
        code: `Блок ${idx + 1}`,
        title: mod,
        subtitle: (subject.topics || [])
          .filter((t) => t.module === mod)
          .map((t) => t.title)
          .slice(0, 3)
          .join(' · ') || 'Раздел кодификатора ФИПИ'
      }))
    : [
        { id: 'fipi-b1', code: 'Блок 1', title: 'Базовые понятия и теория (Часть 1)', subtitle: 'Задания базового уровня по кодификатору ФИПИ' },
        { id: 'fipi-b2', code: 'Блок 2', title: 'Повышенный уровень и соответствия (Часть 1)', subtitle: 'Множественный выбор, работа с источниками и таблицами' },
        { id: 'fipi-b3', code: 'Блок 3', title: 'Задания с развёрнутым ответом (Часть 2)', subtitle: 'Задачи и эссе с проверкой по критериям ФИПИ' }
      ];

  const count = 20;
  return {
    key: subject.id,
    examName: subject.name || 'ЕГЭ',
    totalTasks: count,
    maxPrimary: Number(subject.maxPrimary) || 50,
    durationMinutes: 210,
    blockSelectionStyle: 'thematic',
    isAdaptive: true,
    blocks: fallbackBlocks,
    tasks: Array.from({ length: count }, (_, idx) => ({
      num: idx + 1,
      part: idx < 14 ? 1 : 2,
      points: idx < 14 ? 1 : 3,
      type: idx < 14 ? 'text' : 'self_check',
      title: `Задание № ${idx + 1} КИМ ЕГЭ (${idx < 14 ? 'Часть 1' : 'Часть 2'})`,
      fipiNote: 'Строго по актуальной демоверсии и спецификации ФИПИ для данного предмета.'
    }))
  };
}

/**
 * Вычисляет список заданий КИМ, попадающих в выбранные блоки и выбранную часть экзамена.
 */
function resolveVariantTasks(blueprint, selectedBlockIds = [], partScope = 'all') {
  const allBlockIds = blueprint.blocks.map((b) => b.id);
  const chosenSet = new Set(
    selectedBlockIds && selectedBlockIds.length > 0 ? selectedBlockIds : allBlockIds
  );
  const isFullBlocks = chosenSet.size >= blueprint.blocks.length;

  const filterByPart = (tasks) =>
    tasks.filter((t) => {
      if (partScope === 'part1') return t.part === 1;
      if (partScope === 'part2') return t.part === 2;
      return true;
    });

  if (isFullBlocks) {
    return filterByPart(blueprint.tasks);
  }

  if (blueprint.blockSelectionStyle === 'structural') {
    const allowedNums = new Set();
    for (const blk of blueprint.blocks) {
      if (chosenSet.has(blk.id)) {
        (blk.taskNumbers || []).forEach((n) => allowedNums.add(n));
      }
    }
    return filterByPart(blueprint.tasks.filter((t) => allowedNums.has(t.num)));
  }

  if (blueprint.blockSelectionStyle === 'hybrid') {
    const allowedNums = new Set();
    for (const blk of blueprint.blocks) {
      if (chosenSet.has(blk.id)) {
        (blk.part1Tasks || []).forEach((n) => allowedNums.add(n));
        (blk.part2Tasks || []).forEach((n) => allowedNums.add(n));
      }
    }
    return filterByPart(blueprint.tasks.filter((t) => allowedNums.has(t.num)));
  }

  // thematic (например, История): все форматы заданий КИМ (кроме узкоспецифичных, не входящих в эпоху), но строго по выбранным эпохам
  const allowedNums = new Set();
  let hasTaskMapping = false;
  for (const blk of blueprint.blocks) {
    if (chosenSet.has(blk.id) && Array.isArray(blk.taskNumbers)) {
      hasTaskMapping = true;
      blk.taskNumbers.forEach((n) => allowedNums.add(n));
    }
  }
  return filterByPart(
    hasTaskMapping ? blueprint.tasks.filter((t) => allowedNums.has(t.num)) : blueprint.tasks
  );
}

/**
 * Возвращает доступные блоки / подтемы ФИПИ для конкретного номера задания ЕГЭ.
 */
function getBlocksForTaskNumber(blueprint, taskNum) {
  const task = blueprint.tasks.find((t) => t.num === Number(taskNum)) || blueprint.tasks[0];
  if (!task) return [];

  if (Array.isArray(task.subBlocks) && task.subBlocks.length > 0) {
    return task.subBlocks.map((label, idx) => ({
      id: `sub_${task.num}_${idx + 1}`,
      title: label,
      isSubBlock: true
    }));
  }

  if (blueprint.blockSelectionStyle === 'thematic') {
    return blueprint.blocks
      .filter((b) => !Array.isArray(b.taskNumbers) || b.taskNumbers.includes(task.num))
      .map((b) => ({ id: b.id, title: `${b.code} · ${b.title}`, isSubBlock: false }));
  }

  if (blueprint.blockSelectionStyle === 'hybrid') {
    if (task.blockId) {
      const own = blueprint.blocks.find((b) => b.id === task.blockId);
      return own ? [{ id: own.id, title: `${own.code} · ${own.title}`, isSubBlock: false }] : [];
    }
    return blueprint.blocks
      .filter((b) => (b.part1Tasks || []).includes(task.num) || (b.part2Tasks || []).includes(task.num))
      .map((b) => ({ id: b.id, title: `${b.code} · ${b.title}`, isSubBlock: false }));
  }

  const parentBlock = blueprint.blocks.find(
    (b) => b.id === task.blockId || (b.taskNumbers || []).includes(task.num)
  );
  return parentBlock
    ? [{ id: parentBlock.id, title: `${parentBlock.code} · ${parentBlock.title}`, isSubBlock: false }]
    : [];
}

const DIFFICULTY_LABELS = {
  standard: 'Реальный уровень ЕГЭ ФИПИ (сбалансированный вариант открытого банка ФИПИ)',
  hard: 'Повышенная сложность ФИПИ / СтатГрад (редкие исключения, тонкие ловушки формулировок, нетривиальные прототипы)',
  basic: 'Базовая отработка прототипов ФИПИ (чистые классические формулировки без перегруза)'
};

function renderJsonSchemaHint(sampleHeaderJson) {
  return `Верни ТОЛЬКО валидный JSON-объект (без обёрток с пояснениями до/после JSON и без комментариев //).
Индексы в "correctIndex" и "correctIndices" считаются СТРОГО С НУЛЯ (0, 1, 2...), а в "matching" ("correctOrder") и "sequence" ("correctSequence") указываются номера позиций строками ("1", "2", "3"...), как на экране. Математические и химические формулы пиши в LaTeX внутри $...$.

Структура JSON:
${sampleHeaderJson}

Допустимые форматы объектов внутри массива "questions" (оставляй у каждого вопроса ТОЛЬКО нужные его типу поля!):
1) Краткий ответ (число, слово, набор цифр в бланк № 1 без фиксированного списка утверждений):
   { "id": "q1", "egeNumber": "1", "type": "text", "points": 1, "passage": "Опционально: исходный текст/источник к заданию", "prompt": "Текст задания...", "acceptedAnswers": ["верныйответ", "альтернатива"], "explanation": "Чёткий разбор по ФИПИ" }
2) Множественный выбор (выбор 2–4 верных строк/суждений из 5–6):
   { "id": "q2", "egeNumber": "9", "type": "multiple", "points": 2, "prompt": "Укажите варианты ответов...", "options": ["...", "...", "...", "...", "..."], "correctIndices": [0, 3], "explanation": "Разбор каждого варианта и ловушек" }
3) Установление соответствия (А, Б, В, Г, Д ↔ 1..6):
   { "id": "q3", "egeNumber": "8", "type": "matching", "points": 2, "prompt": "Установите соответствие...", "leftItems": ["А) ...", "Б) ...", "В) ..."], "rightOptions": ["1) ...", "2) ...", "3) ...", "4) ..."], "correctOrder": ["2", "1", "4"], "explanation": "Разбор соответствия" }
4) Последовательность (хронология / систематика):
   { "id": "q4", "egeNumber": "2", "type": "sequence", "points": 1, "prompt": "Расположите в последовательности...", "items": ["1) ...", "2) ...", "3) ..."], "correctSequence": ["3", "1", "2"], "explanation": "Даты / логика порядка" }
5) Один верный ответ из списка:
   { "id": "q5", "egeNumber": "1", "type": "single", "points": 1, "prompt": "...", "options": ["...", "..."], "correctIndex": 1, "explanation": "..." }
6) Развёрнутый ответ Части 2 с самопроверкой по эталонным критериям ФИПИ:
   { "id": "q6", "egeNumber": "24", "type": "self_check", "points": 4, "passage": "Опционально: текст источника", "prompt": "Полное условие задания Части 2...", "rubric": ["Эталонный ответ / ключ...", "Критерий ФИПИ на макс. балл...", "Условия снижения баллов..."], "explanation": "Методический комментарий эксперта ЕГЭ" }`;
}

/**
 * Строит промпт для генерации пробника ЕГЭ по ФИПИ (полноценного КИМ или по выбранным блокам).
 */
function buildFipiVariantPrompt(subject, options = {}) {
  const blueprint = getFipiBlueprintForSubject(subject);
  const allBlockIds = blueprint.blocks.map((b) => b.id);
  const selectedIds =
    Array.isArray(options.selectedBlockIds) && options.selectedBlockIds.length > 0
      ? options.selectedBlockIds
      : allBlockIds;
  const partScope = options.partScope || 'all'; // 'all' | 'part1' | 'part2'
  const difficulty = options.difficulty || 'standard';
  const customWishes = String(options.customWishes || '').trim();

  const isFullBlocks = selectedIds.length >= blueprint.blocks.length;
  const isFullExam = isFullBlocks && partScope === 'all';
  const chosenBlocks = blueprint.blocks.filter((b) => selectedIds.includes(b.id));
  const targetTasks = resolveVariantTasks(blueprint, selectedIds, partScope);
  const expectedPrimary = targetTasks.reduce((sum, t) => sum + (t.points || 1), 0);

  const partLabel =
    partScope === 'part1'
      ? ' (Часть 1 — краткий ответ)'
      : partScope === 'part2'
        ? ' (Часть 2 — развёрнутый ответ)'
        : '';

  const fipiKind = isFullExam ? 'full_mock' : 'block_mock';
  const variantTitle = isFullBlocks
    ? `Пробник ЕГЭ ФИПИ · ${blueprint.examName}${partLabel}`
    : `Пробник ФИПИ по блокам (${chosenBlocks.map((b) => b.code).join(', ')}) · ${blueprint.examName}${partLabel}`;

  const blocksSummary = chosenBlocks
    .map((b) => `- ${b.code}: «${b.title}» (${b.subtitle})`)
    .join('\n');

  const tasksSpecLines = targetTasks
    .map(
      (t) =>
        `  • ЕГЭ № ${t.num} [type: "${t.type}", points: ${t.points}] — ${t.title}${t.fipiNote ? `. Требование ФИПИ: ${t.fipiNote}` : ''}`
    )
    .join('\n');

  const estMinutes = isFullExam
    ? blueprint.durationMinutes
    : Math.max(15, Math.round((targetTasks.length / Math.max(1, blueprint.totalTasks)) * blueprint.durationMinutes));

  const headerSample = `{
  "id": "fipi-${blueprint.key}-${Math.floor(1000 + Math.random() * 9000)}",
  "subjectId": "${subject.id}",
  "topicId": "__fipi__",
  "fipiKind": "${fipiKind}",
  "fipiBlocks": ${JSON.stringify(chosenBlocks.map((b) => b.title))},
  "title": ${JSON.stringify(variantTitle)},
  "description": ${JSON.stringify(
    isFullExam
      ? `Полноценный тренировочный вариант КИМ ЕГЭ по спецификации ФИПИ (${targetTasks.length} зад., ${expectedPrimary} перв. б.)`
      : `Тематический пробник ЕГЭ ФИПИ по выбранным блокам (${targetTasks.length} зад., ${expectedPrimary} перв. б.)`
  )},
  "estimatedMinutes": ${estMinutes},
  "tags": ${JSON.stringify([
    'ФИПИ',
    isFullExam ? 'Полный КИМ' : 'По блокам',
    ...(partScope === 'part1' ? ['Часть 1'] : partScope === 'part2' ? ['Часть 2'] : [])
  ])},
  "questions": [ ... строго ${targetTasks.length} заданий по списку спецификации ниже ... ]
}`;

  return `Ты — ведущий разработчик КИМ ЕГЭ и эксперт комиссии ФИПИ по предмету «${blueprint.examName}».
Составь ${
    isFullBlocks
      ? `ПОЛНОЦЕННЫЙ тренировочный вариант ЕГЭ${partLabel}`
      : `БЛОЧНЫЙ пробник ЕГЭ${partLabel} строго по выбранным блокам кодификатора ФИПИ`
  } в 100% соответствии с актуальной демоверсией, спецификацией и кодификатором ФИПИ (никаких устаревших форматов прошлых лет!).

ПАРАМЕТРЫ ВАРИАНТА:
• Предмет: ${blueprint.examName}
• Охват блоков ФИПИ: ${isFullBlocks ? 'ВСЕ блоки кодификатора ФИПИ (полный экзамен)' : 'Только выбранные блоки (см. ниже)'}
${blocksSummary}
• Уровень сложности: ${DIFFICULTY_LABELS[difficulty] || DIFFICULTY_LABELS.standard}
• Количество заданий: строго ${targetTasks.length} (сумма первичных баллов: ${expectedPrimary})
${customWishes ? `• Дополнительный фокус / пожелание ученика: ${customWishes}\n` : ''}
СПЕЦИФИКАЦИЯ НОМЕРОВ КИМ ДЛЯ ГЕНЕРАЦИИ (создай по одному аутентичному заданию каждого указанного номера в этом порядке и обязательно проставляй поле "egeNumber"):
${tasksSpecLines}

КРИТИЧЕСКИ ВАЖНЫЕ ПРАВИЛА ФИПИ:
1. Никогда не сокращай условия и НЕ пиши заглушки вроде «[текст пропущен]». Если номер опирается на микротекст, большой текст, исторический источник или описание карты/схемы (например, Русский № 1–3, № 23–27; Обществознание № 17–20; История № 6, 9–14, 17), напиши ПОЛНЫЙ аутентичный текст в поле "passage" у первого задания к этому тексту (для остальных заданий к тому же тексту можешь указать краткую отсылку или продублировать "passage").
2. В заданиях множественного выбора ФИПИ ("multiple"), где в реальном ЕГЭ не фиксировано число ответов, верных вариантов должно быть от 2 до 4 (не делай везде одинаковое количество ответов!).
3. Проверяй математическую, фактическую и правовую точность каждого ответа перед записью "correctIndices", "correctOrder" или "acceptedAnswers", чтобы ключ на 100% совпадал с твоим "explanation".

${renderJsonSchemaHint(headerSample)}`;
}

/**
 * Строит промпт для генерации большой пачки заданий ОДНОГО конкретного номера ЕГЭ по ФИПИ и блокам.
 */
function buildFipiSingleNumberPrompt(subject, options = {}) {
  const blueprint = getFipiBlueprintForSubject(subject);
  const taskNum = Number(options.taskNumber) || 1;
  const taskSpec =
    blueprint.tasks.find((t) => t.num === taskNum) ||
    {
      num: taskNum,
      part: 1,
      points: 1,
      type: 'text',
      title: `Задание № ${taskNum} ЕГЭ`,
      fipiNote: 'Строго по актуальной спецификации ФИПИ.'
    };

  const count = Math.max(2, Math.min(50, Number(options.count) || 10));
  const difficulty = options.difficulty || 'standard';
  const customWishes = String(options.customWishes || '').trim();

  const availableBlocks = getBlocksForTaskNumber(blueprint, taskNum);
  const selectedIds = Array.isArray(options.selectedSubBlockIds) ? options.selectedSubBlockIds : [];
  const chosenBlocks =
    selectedIds.length > 0 && selectedIds.length < availableBlocks.length
      ? availableBlocks.filter((b) => selectedIds.includes(b.id))
      : availableBlocks;

  const isFilteredBlocks =
    chosenBlocks.length > 0 && chosenBlocks.length < availableBlocks.length;

  const blocksLine =
    chosenBlocks.length > 0
      ? chosenBlocks.map((b) => `  - ${b.title}`).join('\n')
      : '  - Все темы и подблоки кодификатора ФИПИ для данного номера';

  const drillTitle = isFilteredBlocks
    ? `ЕГЭ № ${taskSpec.num} (${count} шт.) · ${chosenBlocks.map((b) => b.title.replace(/^.*?·\s*/, '')).join(', ').slice(0, 58)}`
    : `Отработка ЕГЭ № ${taskSpec.num} · ${taskSpec.title} (${count} зад.)`;

  const estMinutes = Math.max(5, Math.round(count * (taskSpec.part === 2 ? 8 : 2)));

  const headerSample = `{
  "id": "drill-${blueprint.key}-n${taskSpec.num}-${Math.floor(1000 + Math.random() * 9000)}",
  "subjectId": "${subject.id}",
  "topicId": "__fipi__",
  "fipiKind": "number_drill",
  "targetEgeNumber": "${taskSpec.num}",
  "fipiBlocks": ${JSON.stringify(chosenBlocks.map((b) => b.title))},
  "title": ${JSON.stringify(drillTitle)},
  "description": ${JSON.stringify(
    `Интенсивная нарешка Задания № ${taskSpec.num} КИМ ФИПИ (${count} разнообразных прототипов по ${taskSpec.points} перв. б.)`
  )},
  "estimatedMinutes": ${estMinutes},
  "tags": ${JSON.stringify(['ФИПИ', `ЕГЭ № ${taskSpec.num}`, `${count} зад.`])},
  "questions": [ ... строго ${count} уникальных заданий № ${taskSpec.num} ... ]
}`;

  return `Ты — старший методист и составитель Открытого банка заданий ФИПИ ЕГЭ по предмету «${blueprint.examName}».
Сгенерируй интенсивную тренировочную пачку из СТРОГО ${count} РАЗНЫХ заданий ТОЛЬКО ОДНОГО НОМЕРА КИМ — **Задание № ${taskSpec.num} («${taskSpec.title}»)** в точном формате актуального ЕГЭ ФИПИ.

ПАРАМЕТРЫ ПАЧКИ ОТРАБОТКИ:
• Предмет: ${blueprint.examName}
• Отрабатываемый номер КИМ: Задание № ${taskSpec.num} (${taskSpec.part === 2 ? 'Часть 2 — развёрнутый ответ' : 'Часть 1 — краткий ответ'})
• Тип вопроса в движке: "${taskSpec.type}" · Первичных баллов за каждое задание: ${taskSpec.points}
• Количество заданий в пачке: строго ${count} шт. (id от "q1" до "q${count}", у каждого "egeNumber": "${taskSpec.num}")
• Охват блоков / подтем ФИПИ (${isFilteredBlocks ? 'СТРОГО только выбранные блоки/подтемы' : 'равномерно по всем блокам/подтемам ФИПИ этого номера'}):
${blocksLine}
• Уровень сложности: ${DIFFICULTY_LABELS[difficulty] || DIFFICULTY_LABELS.standard}
${taskSpec.fipiNote ? `• Специфика номера по ФИПИ: ${taskSpec.fipiNote}\n` : ''}${customWishes ? `• Дополнительный акцент от ученика: ${customWishes}\n` : ''}
ТРЕБОВАНИЯ К КАЧЕСТВУ ПАЧКИ (${count} ЗАДАНИЙ):
1. Максимальное разнообразие прототипов: НЕ клонируй однотипные задачи с заменой одной цифры/слова. Охвати разные формулировки, классические исключения и типичные ловушки ФИПИ внутри указанных блоков.
2. Чередуй комбинации правильных ответов (в "multiple" варьируй количество правильных ответов от 2 до 4 и их позиции, чтобы нельзя было угадать по шаблону).
3. Если задание № ${taskSpec.num} требует микротекста, фрагмента источника или описания схемы — включай полноценный текст в поле "passage" у каждого такого вопроса.
4. В поле "explanation" каждого из ${count} заданий давай конкретный пошаговый разбор по правилам ФИПИ (почему верные пункты подходят и почему отпадают дистракторы-ловушки).

${renderJsonSchemaHint(headerSample)}`;
}


// --- src\store\idb.js ---

// Надёжный транзакционный движок IndexedDB с очередью записи, медиа-блобами и авто-снапшотами
const DB_NAME = 'focus_ios_study_db';
const DB_VERSION = 2;

const STORE_META = 'meta';
const STORE_WORKSPACES = 'workspaces';
const STORE_SNAPSHOTS = 'snapshots';
const STORE_MEDIA = 'media';

const MAX_SNAPSHOTS_PER_MODE = 2;
const SNAPSHOT_INTERVAL = 3 * 60 * 1000;
function snapshotDue(latest, revision, now) {
  return !latest || (latest.revision !== revision &&
    now - Date.parse(latest.createdAt) >= SNAPSHOT_INTERVAL);
}

class IndexedDbEngine {
  constructor() {
    this.dbPromise = null;
    this.writeQueue = Promise.resolve();
    this.versions = new Map();
    this.savedTimes = new Map();
  }

  open() {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB не поддерживается в этом браузере'));
        return;
      }

      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_WORKSPACES)) {
          db.createObjectStore(STORE_WORKSPACES, { keyPath: 'mode' });
        }
        if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
          const snapStore = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
          snapStore.createIndex('by_mode', 'mode', { unique: false });
          snapStore.createIndex('by_created', 'createdAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
        }
      };

      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          this.dbPromise = null;
        };
        resolve(db);
      };

      req.onerror = () => reject(req.error || new Error('Ошибка открытия IndexedDB'));
    });

    this.dbPromise.catch(() => { this.dbPromise = null; });
    return this.dbPromise;
  }

  // Сериализованная очередь записи гарантирует отсутствие гонок транзакций при быстром вводе
  enqueueWrite(taskFn) {
    const next = this.writeQueue.then(() => taskFn());
    this.writeQueue = next.catch((err) => {
      console.error('[IDB Write Queue Error]:', err);
    });
    return next;
  }

  async getMeta(key) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : undefined);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async setMeta(key, value) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_META, 'readwrite');
        tx.objectStore(STORE_META).put({ key, value, updatedAt: new Date().toISOString() });
        tx.oncomplete = () => resolve(true);
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async readWorkspace(mode) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WORKSPACES, 'readonly');
      const req = tx.objectStore(STORE_WORKSPACES).get(mode);
      req.onsuccess = () => resolve(req.result);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async getWorkspace(mode) {
    const row = await this.readWorkspace(mode);
    this.versions.set(mode, row?.revision ?? row?.updatedAt);
    this.savedTimes.set(mode, row?.updatedAt);
    return row?.payload;
  }

  async current(mode) {
    const row = await this.readWorkspace(mode);
    return this.versions.get(mode) === (row?.revision ?? row?.updatedAt);
  }

  async saveWorkspace(mode, payload, media = null) {
    const cloned = structuredClone(payload);
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const stores = media ? [STORE_WORKSPACES, STORE_MEDIA] : [STORE_WORKSPACES];
        const tx = db.transaction(stores, 'readwrite');
        const table = tx.objectStore(STORE_WORKSPACES);
        const revision = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        const createdAt = new Date().toISOString();
        const check = table.get(mode);
        let failure;
        check.onsuccess = () => {
          const previous = check.result?.revision ?? check.result?.updatedAt;
          if (previous !== this.versions.get(mode)) {
            failure = new DOMException('Данные изменились в другой вкладке. Сохраните JSON и обновите страницу.', 'VersionError');
            tx.abort();
            return;
          }
          try {
            if (media) {
              const images = tx.objectStore(STORE_MEDIA);
              for (const [id, blob] of Object.entries(media)) images.put({id, blob, createdAt});
            }
            table.put({mode, revision, updatedAt: createdAt, schemaVersion: 2, payload: cloned});
          } catch (error) {
            failure = error;
            tx.abort();
          }
        };
        tx.onabort = () => reject(failure || tx.error || new Error('Запись отменена'));
        tx.oncomplete = () => {
          this.versions.set(mode, revision);
          this.savedTimes.set(mode, createdAt);
          resolve(revision);
        };
      });
    });
  }

  // Reading the current revision, inserting and pruning share one transaction across tabs.
  async updateSnapshots(mode, reason = null, automatic = false) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_SNAPSHOTS, STORE_WORKSPACES], 'readwrite');
        const snapshots = tx.objectStore(STORE_SNAPSHOTS);
        const workspace = tx.objectStore(STORE_WORKSPACES).get(mode);
        const records = snapshots.index('by_mode').getAll(mode);
        let id = null;
        records.onsuccess = () => {
          const rows = records.result.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
          const current = workspace.result;
          const revision = current?.revision ?? current?.updatedAt;
          const now = Date.now();
          if (reason && current && (!automatic || snapshotDue(rows[0], revision, now))) {
            const payload = current.payload;
            id = 'snap_' + mode + '_' + now + '_' + Math.random().toString(36).slice(2, 8);
            const createdAt = new Date(Math.max(now, rows.length ? Date.parse(rows[0].createdAt) + 1 : 0)).toISOString();
            snapshots.add({
              id, mode, reason, revision, createdAt, payload,
              subjectsCount: payload.subjects?.length || 0,
              notesCount: Object.keys(payload.notesByTopic || {}).length,
              mocksCount: payload.mockExams?.length || 0
            });
          }
          const keep = MAX_SNAPSHOTS_PER_MODE - (id ? 1 : 0);
          for (const row of rows.slice(keep)) snapshots.delete(row.id);
        };
        tx.oncomplete = () => resolve(id);
        tx.onabort = () => reject(tx.error || new Error('Не удалось обновить снимки'));
      });
    });
  }

  async listSnapshots(mode) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const idx = tx.objectStore(STORE_SNAPSHOTS).index('by_mode');
      const req = idx.getAll(mode);
      req.onsuccess = () => {
        const list = (req.result || []).map(({ payload, ...meta }) => meta);
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(list);
      };
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  async getSnapshotPayload(snapshotId) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const req = tx.objectStore(STORE_SNAPSHOTS).get(snapshotId);
      req.onsuccess = () => resolve(req.result ? req.result.payload : null);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  // Медиа-хранилище для картинок (карты, графики, схемы) без переполнения JSON-состояния
  async saveMedia(id, blob) {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MEDIA, 'readwrite');
        tx.objectStore(STORE_MEDIA).put({id, blob, createdAt: new Date().toISOString()});
        tx.oncomplete = () => resolve(id);
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async getMedia(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readonly');
      const req = tx.objectStore(STORE_MEDIA).get(id);
      req.onsuccess = () => resolve(req.result || null);
      tx.onabort = () => reject(tx.error || new Error('Чтение отменено'));
      req.onerror = () => reject(req.error);
    });
  }

  // Keep images used by either workspace or any snapshot. New drafts get a grace period.
  async pruneMedia() {
    return this.enqueueWrite(async () => {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_MEDIA, STORE_WORKSPACES, STORE_SNAPSHOTS], 'readwrite');
        const used = new Set();
        let pending = 2;
        for (const name of [STORE_WORKSPACES, STORE_SNAPSHOTS]) {
          const req = tx.objectStore(name).openCursor();
          req.onsuccess = () => {
            const cursor = req.result;
            if (cursor) {
              for (const id of referencedImages(cursor.value.payload)) used.add(id);
              cursor.continue();
            } else if (--pending === 0) {
              const images = tx.objectStore(STORE_MEDIA).openCursor();
              images.onsuccess = () => {
                const item = images.result;
                if (!item) return;
                if (!used.has(item.key) && Date.parse(item.value.createdAt) < Date.now() - 7 * 86400000) item.delete();
                item.continue();
              };
            }
          };
        }
        tx.oncomplete = () => resolve();
        tx.onabort = tx.onerror = () => reject(tx.error || new Error('Транзакция отменена'));
      });
    });
  }

  async getStorageDiagnostics() {
    let persisted = false;
    let usageBytes = 0;
    let quotaBytes = 0;
    try {
      if (navigator.storage?.persisted) {
        persisted = await navigator.storage.persisted();
      }
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        usageBytes = est.usage || 0;
        quotaBytes = est.quota || 0;
      }
    } catch {
      // ignore
    }
    return {
      engine: 'IndexedDB v2',
      persisted,
      usageMB: (usageBytes / (1024 * 1024)).toFixed(2),
      quotaMB: quotaBytes ? Math.round(quotaBytes / (1024 * 1024)) : null
    };
  }

  async flush() {
    await this.writeQueue;
  }
}
const idb = new IndexedDbEngine();

// Сжатие изображения через Canvas перед сохранением в IndexedDB (оптимально для iPhone фото)
function compressImageFileToDataUrl(file, maxDimension = 1280, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Неподдерживаемый формат изображения'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outType, quality);
        resolve({ dataUrl, mimeType: outType, width, height });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
function referencedImages(data) {
  const ids = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.mediaId === 'string' && value.mediaId) ids.add(value.mediaId);
    for (const child of Object.values(value)) visit(child);
  }
  visit(data);
  return ids;
}
function imageBlob(url) {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|avif));base64,/i.exec(url);
  if (!match) throw new Error('Неверный формат изображения');
  const bytes = Uint8Array.from(atob(url.slice(match[0].length)), c => c.charCodeAt(0));
  if (!bytes.length) throw new Error('Пустое изображение');
  return new Blob([bytes], {type:match[1]});
}
function imageDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}


// --- src\store\seed.js ---

const DEMO_DATA = {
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

  customTests: [
    {
      id: 'demo-fipi-rus-ortho-punct',
      subjectId: 'russian',
      topicId: '__fipi__',
      fipiKind: 'block_mock',
      fipiBlocks: ['Орфография', 'Пунктуация'],
      title: 'Пробник ФИПИ по блокам (Блок 4, Блок 5) · Русский язык',
      description: 'Демо-пример блочного пробника ЕГЭ ФИПИ по орфографии и пунктуации с автопроверкой.',
      estimatedMinutes: 12,
      tags: ['ФИПИ', 'По блокам'],
      questions: [
        {
          id: 'fr1',
          egeNumber: '9',
          type: 'multiple',
          points: 1,
          prompt: 'Укажите варианты ответов, в которых во всех словах одного ряда пропущена одна и та же буква. Запишите номера ответов.',
          options: [
            'к..сательная, оз..рение, выр..щенный',
            'прим..рять (друзей), заж..гать, бл..стящий',
            'покл..ниться, укр..титель, благосл..вить',
            'пл..вучий, заг..релый, прик..сновение',
            'расст..лить, зам..реть, соб..раться'
          ],
          correctIndices: [0, 2],
          explanation: '1) кАсательная, озАрение, вырАщенный (везде А); 3) поклОниться, укрОтитель, благослОвить (везде О). Во 2 ряду блЕстящий; в 4 ряду плАвучий; в 5 ряду собИраться.'
        },
        {
          id: 'fr2',
          egeNumber: '15',
          type: 'text',
          points: 1,
          prompt: 'Укажите все цифры, на месте которых пишется НН: «Стари(1)ый кова(2)ый сундук, найде(3)ый на чердаке заброше(4)ой усадьбы, был искусно украше(5) резьбой».',
          acceptedAnswers: ['134'],
          explanation: '1 — стариННый (основа на -Н + суффикс -Н-); 2 — коваНый (отглагольное прил. без приставки и зависимых слов); 3 — найдеННый (причастие сов. вида с зависимым словом); 4 — заброшеННой (причастие сов. вида с приставкой); 5 — украшеН (краткое причастие, всегда одна Н).'
        },
        {
          id: 'fr3',
          egeNumber: '16',
          type: 'multiple',
          points: 1,
          prompt: 'Расставьте знаки препинания. Укажите предложения, в которых нужно поставить ОДНУ запятую.',
          options: [
            'На рассвете туман рассеялся и вершины гор засияли розовым светом.',
            'Ветер срывал с деревьев сухие листья и кружил их над опустевшими аллеями.',
            'В лесу пахло сырой землёй да прелой осенней листвой.',
            'Звёзды уже начали бледнеть но небо на востоке ещё оставалось тёмным.',
            'Мы долго бродили по старым улочкам и любовались как готическими соборами так и уютными двориками.'
          ],
          correctIndices: [3, 4],
          explanation: 'В 1-м общий второстепенный член «На рассвете» — запятая в ССП не ставится. Во 2-м и 3-м одиночные союзы И / ДА(=И) между однородными. В 4-м запятая перед НО в ССП. В 5-м запятая перед второй частью двойного союза «как..., так и...».'
        }
      ]
    },
    {
      id: 'demo-fipi-math-drill-n4',
      subjectId: 'math',
      topicId: '__fipi__',
      fipiKind: 'number_drill',
      targetEgeNumber: '4',
      fipiBlocks: ['Классическая вероятность и противоположные события', 'Жеребьёвка, рассадка и симметрия'],
      title: 'Отработка ЕГЭ № 4 · Теория вероятностей (4 зад.)',
      description: 'Демо-пример пачки заданий одного номера КИМ ФИПИ для интенсивной нарешки.',
      estimatedMinutes: 8,
      tags: ['ФИПИ', 'ЕГЭ № 4'],
      questions: [
        {
          id: 'md1',
          egeNumber: '4',
          type: 'text',
          points: 1,
          prompt: 'На олимпиаде по математике 400 участников разместили в трёх аудиториях. В первых двух удалось разместить по 130 человек, оставшихся перевели в запасную аудиторию в другом корпусе. Найдите вероятность того, что случайно выбранный участник писал олимпиаду в запасной аудитории.',
          acceptedAnswers: ['0.35'],
          explanation: 'В запасную аудиторию попали $400 - 2 \\cdot 130 = 140$ человек. Искомая вероятность $P = \\frac{140}{400} = \\frac{7}{20} = 0{,}35$.'
        },
        {
          id: 'md2',
          egeNumber: '4',
          type: 'text',
          points: 1,
          prompt: 'В чемпионате по бадминтону выступает 25 спортсменов, среди них 7 спортсменов из России, в том числе Егор. Порядок выступлений определяется жребием. Найдите вероятность того, что в первом туре Егор будет играть с каким-либо бадминтонистом из России.',
          acceptedAnswers: ['0.25'],
          explanation: 'Помимо Егора остаётся $25 - 1 = 24$ потенциальных соперника, среди которых $7 - 1 = 6$ россиян. Вероятность $P = \\frac{6}{24} = 0{,}25$.'
        },
        {
          id: 'md3',
          egeNumber: '4',
          type: 'text',
          points: 1,
          prompt: 'Вероятность того, что новый электрический чайник прослужит больше года, равна $0{,}94$. Вероятность того, что он прослужит больше двух лет, равна $0{,}86$. Найдите вероятность того, что он прослужит меньше двух лет, но больше года.',
          acceptedAnswers: ['0.08'],
          explanation: 'Событие «прослужит больше года» состоит из двух несовместных событий: «от 1 до 2 лет» и «больше 2 лет». Значит, $P = 0{,}94 - 0{,}86 = 0{,}08$.'
        },
        {
          id: 'md4',
          egeNumber: '4',
          type: 'text',
          points: 1,
          prompt: 'За круглый стол на 9 стульев в случайном порядке рассаживаются 7 мальчиков и 2 девочки. Найдите вероятность того, что девочки окажутся на соседних местах.',
          acceptedAnswers: ['0.25'],
          explanation: 'Пусть первая девочка заняла любой стул. Осталось 8 свободных мест, из которых ровно 2 соседних с ней. Искомая вероятность $P = \\frac{2}{8} = 0{,}25$.'
        }
      ]
    }
  ],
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
const PERSONAL_EMPTY_DATA = {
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
const INITIAL_DATA = DEMO_DATA;


// --- src\store\db.js ---








const STRIP_PREFERENCE = 'focus.showSyncStrip';
const NOTE_TOOLS_PREFERENCE = 'focus.sideNoteTools';
const LEGACY_LS_KEY = 'focus_ios_study_pwa_v1';

class StudyStore {
  constructor() {
    this.listeners = new Set();
    this.mode = 'demo'; // 'demo' (Тестовый режим) | 'personal' (Полноценный личный режим)
    this.state = structuredClone(DEMO_DATA);
    this.dirty = false;
    this.change = 0;
    this.busy = false;
    this.ready = false;
    this.showSyncStrip = true;
    this.sideNoteTools = false;
    this.saveDebounceTimer = null;
    this.lastSavedAt = null;
    this.idbFallbackActive = false;
  }

  async init() {
    if (navigator.locks) return navigator.locks.request('focus-workspace-init', () => this.load());
    return this.load();
  }

  async load() {
    try {
      this.showSyncStrip = localStorage.getItem(STRIP_PREFERENCE) !== 'false';
      this.sideNoteTools = localStorage.getItem(NOTE_TOOLS_PREFERENCE) === 'true';
    }
    catch { /* Use the default if browser settings block storage. */ }
    window.addEventListener('storage', event => {
      if (event.key === STRIP_PREFERENCE) {
        this.showSyncStrip = event.newValue !== 'false';
        this.onStatus?.();
      } else if (event.key === NOTE_TOOLS_PREFERENCE) {
        this.sideNoteTools = event.newValue === 'true';
        this.onStatus?.();
      }
    });
    this.requestPersistentStorage();
    this.bindLifecycleFlush();

    try {
      await idb.open();

      const savedMode = await idb.getMeta('activeMode');
      this.mode = savedMode === 'personal' ? 'personal' : 'demo';

      // Миграция из localStorage v1 (чтобы не потерять уже созданные пользователем тесты/заметки)
      let demoWorkspace = await idb.getWorkspace('demo');
      if (!demoWorkspace) {
        const legacyRaw = localStorage.getItem(LEGACY_LS_KEY);
        if (legacyRaw) {
          try {
            const parsedLegacy = JSON.parse(legacyRaw);
            demoWorkspace = this.mergeWithDefaults(DEMO_DATA, parsedLegacy);
          } catch {
            demoWorkspace = structuredClone(DEMO_DATA);
          }
        } else {
          demoWorkspace = structuredClone(DEMO_DATA);
        }
        await idb.saveWorkspace('demo', demoWorkspace);
      } else {
        demoWorkspace = this.mergeWithDefaults(DEMO_DATA, demoWorkspace);
      }

      let personalWorkspace = await idb.getWorkspace('personal');
      if (!personalWorkspace) {
        personalWorkspace = structuredClone(PERSONAL_EMPTY_DATA);
        await idb.saveWorkspace('personal', personalWorkspace);
      } else {
        personalWorkspace = this.mergeWithDefaults(PERSONAL_EMPTY_DATA, personalWorkspace);
      }

      this.state = this.mode === 'personal' ? personalWorkspace : demoWorkspace;
      this.lastSavedAt = idb.savedTimes.get(this.mode);
    } catch (err) {
      console.warn('[Store] IndexedDB недоступна, активирован резервный контур:', err);
      this.idbFallbackActive = true;
      this.state = this.loadFallbackLocalStorage( this.mode );
    }

    this.report(this.idbFallbackActive ? 'Резервное хранилище · только текст' : 'На устройстве');
    if (!this.idbFallbackActive) {
      this.watchImages();
      for (const mode of ['demo','personal']) {
        await idb.updateSnapshots(mode).catch(error => this.report(error.message, true));
      }
      setInterval(() => this.autoSnapshot(), SNAPSHOT_INTERVAL);
      idb.pruneMedia().catch(error => console.warn(error));
    }
    this.ready = true;
    this.notify();
  }

  mergeWithDefaults(baseTemplate, loaded) {
    const base = structuredClone(baseTemplate);
    const merged = {
      ...base,
      ...loaded,
      profile: { ...base.profile, ...(loaded.profile || {}) },
      notesByTopic: { ...base.notesByTopic, ...(loaded.notesByTopic || {}) },
      flashcardsByTopic: { ...base.flashcardsByTopic, ...(loaded.flashcardsByTopic || {}) },
      mockExams: Array.isArray(loaded.mockExams) ? loaded.mockExams : base.mockExams
    };
    return merged;
  }

  requestPersistentStorage() {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }

  setSyncStrip(visible) {
    localStorage.setItem(STRIP_PREFERENCE, String(visible));
    this.showSyncStrip = visible;
    this.onStatus?.();
  }

  setSideNoteTools(enabled) {
    localStorage.setItem(NOTE_TOOLS_PREFERENCE, String(enabled));
    this.sideNoteTools = enabled;
    this.onStatus?.();
  }

  report(message, failed = false) {
    this.localStatus = message;
    this.saveFailed = failed;
    this.onStatus?.();
  }

  bindLifecycleFlush() {
    const pauseRefresh = () => { this.resumeRefreshAt = performance.now() + 500; };
    for (const event of ['scroll', 'touchstart', 'touchmove', 'touchend']) {
      window.addEventListener(event, pauseRefresh, {passive: true, capture: true});
    }
    const flush = () => {
      if (this.saveDebounceTimer) {
        clearTimeout(this.saveDebounceTimer);
        this.saveDebounceTimer = null;
        this.commitToIndexedDb();
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) flush();
      else this.refreshTab();
    });
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', e => {
      if (this.dirty) {
        flush();
        e.preventDefault();
        e.returnValue = true;
      }
    });
    if (window.BroadcastChannel) {
      this.channel = new BroadcastChannel('focus-workspace-v2');
      this.channel.onmessage = ({data}) => {
        if (data === this.mode) this.refreshTab();
        if (data?.snapshot === this.mode) this.onSnapshots?.();
      };
    }
  }

  async refreshTab() {
    if (!this.ready || this.idbFallbackActive || this.busy || this.dirty) return;
    const mode = this.mode;
    try {
      const row = await idb.readWorkspace(mode);
      if (!row || this.mode !== mode || this.dirty || this.busy ||
          (row.revision ?? row.updatedAt) === idb.versions.get(mode)) return;
      if (this.scrolling() || this.editing()) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = setTimeout(() => this.refreshTab(), 2000);
        return;
      }
      idb.versions.set(mode, row.revision ?? row.updatedAt);
      this.state = this.mergeWithDefaults(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, row.payload);
      this.change++;
      this.lastSavedAt = row.updatedAt;
      this.report('Обновлено из другой вкладки');
      this.notify(true);
    } catch (error) {
      this.report(error.message, true);
    }
  }

  scrolling() {
    return performance.now() < this.resumeRefreshAt;
  }

  editing() {
    return Boolean(document.querySelector('#modal-root:not(:empty), input:focus, textarea:focus, select:focus, [contenteditable]:focus, #btn-finish-test, #test-result'));
  }

  loadFallbackLocalStorage(mode) {
    try {
      const raw = localStorage.getItem(`${LEGACY_LS_KEY}_${mode}`);
      if (!raw) return structuredClone(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
      return JSON.parse(raw);
    } catch {
      return structuredClone(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA);
    }
  }

  save(silent = false, immediate = false) {
    this.change++;
    this.dirty = true;
    this.report('Сохранение…');
    if (this.saveDebounceTimer) {
      clearTimeout(this.saveDebounceTimer);
      this.saveDebounceTimer = null;
    }

    if (immediate) {
      this.commitToIndexedDb();
    } else {
      this.saveDebounceTimer = setTimeout(() => {
        this.saveDebounceTimer = null;
        this.commitToIndexedDb();
      }, 180);
    }

    if (!silent) this.notify();
  }

  async commitToIndexedDb(attempt = 0) {
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = null;
    const mode = this.mode;
    const change = this.change;
    try {
      if (this.idbFallbackActive) {
        localStorage.setItem(`${LEGACY_LS_KEY}_${mode}`, JSON.stringify(this.state));
      } else {
        await idb.saveWorkspace(mode, this.state);
        this.channel?.postMessage(mode);
      }
    } catch (error) {
      if (this.change !== change || mode !== this.mode) return false;
      this.dirty = true;
      this.report('Не сохранено. ' + error.message, true);
      if (attempt < 2 && error.name !== 'VersionError') {
        this.saveDebounceTimer = setTimeout(() => this.commitToIndexedDb(attempt + 1), 1200 * (attempt + 1));
      }
      return false;
    }
    if (change !== this.change || mode !== this.mode) return false;
    this.dirty = false;
    this.lastSavedAt = new Date().toISOString();
    this.report(this.idbFallbackActive ? 'Резервное хранилище · только текст' : 'Сохранено на устройстве');
    this.onLocalCommit?.();
    return true;
  }

  async setAppMode(target) {
    if (this.busy || !['demo','personal'].includes(target)) return false;
    if (target === this.mode) return true;
    this.busy = true;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) return false;
      const loaded = this.idbFallbackActive ? this.loadFallbackLocalStorage(target) : await idb.getWorkspace(target);
      if (!loaded) throw new Error('Не удалось загрузить данные');
      if (!this.idbFallbackActive) await idb.setMeta('activeMode', target);
      if (this.dirty) return false;
      this.mode = target;
      this.change++;
      this.lastSavedAt = idb.savedTimes.get(target);
      this.state = this.mergeWithDefaults(target === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, loaded);
      this.onLocalCommit?.();
      this.notify();
      return true;
    } catch (error) {
      this.report(error.message, true);
      return false;
    } finally { this.busy = false; }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(background = false) {
    for (const fn of this.listeners) fn(this.state, background);
  }

  // --- Subjects Management ---
  getSubjects() {
    return this.state.subjects || [];
  }

  getSubject(subjectId) {
    return this.getSubjects().find((s) => s.id === subjectId);
  }

  addSubject({ name, shortName, color, icon = 'book', targetScore = 90, maxPrimary = 50 }) {
    const id = uid('subj');
    const initialTopics =
      this.mode === 'personal'
        ? []
        : [
            {
              id: uid('top'),
              module: 'Блок 1 · Введение',
              title: 'Вводная тема и план подготовки',
              completed: false
            }
          ];

    this.state.subjects.push({
      id,
      name: name.trim(),
      shortName: (shortName || name).trim(),
      color,
      softBg: `${color}1C`,
      icon,
      targetScore: Number(targetScore) || 90,
      maxPrimary: Number(maxPrimary) || 50,
      activeTopicId: initialTopics[0]?.id || null,
      topics: initialTopics
    });
    this.save(false, true);
    return id;
  }

  deleteSubject(subjectId) {
    this.state.subjects = this.state.subjects.filter((s) => s.id !== subjectId);
    if (this.state.profile.studySubjectId === subjectId) this.state.profile.studySubjectId = null;
    if (this.state.profile.lastSubjectId === subjectId) {
      this.state.profile.lastSubjectId = this.state.subjects[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Study Plan & Spaced Repetition ---
  selectStudySubject(subjectId) {
    if (!this.getSubject(subjectId)) return;
    this.state.profile.studySubjectId = subjectId;
    this.save(false, true);
  }

  getActiveTopic(subjectId) {
    const subj = this.getSubject(subjectId);
    if (!subj || !subj.topics.length) return null;
    return subj.topics.find((t) => t.id === subj.activeTopicId) || subj.topics[0];
  }

  setActiveTopic(subjectId, topicId, silent = false) {
    const subj = this.getSubject(subjectId);
    if (!subj?.topics.some(t => t.id === topicId)) return;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save(silent);
  }

  toggleTopicCompleted(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    const topic = subj.topics.find((t) => t.id === topicId);
    if (!topic) return;

    topic.completed = !topic.completed;
    if (topic.completed) {
      topic.completedAt = new Date().toISOString();
      topic.reviewStage = 0;
      topic.nextReviewAt = computeNextReviewIso(0);

      if (subj.activeTopicId === topicId) {
        const idx = subj.topics.findIndex((t) => t.id === topicId);
        const nextOpen = subj.topics.slice(idx + 1).find((t) => !t.completed);
        if (nextOpen) subj.activeTopicId = nextOpen.id;
      }
    } else {
      delete topic.nextReviewAt;
      delete topic.reviewStage;
    }
    this.save(false, true);
  }

  closePreviousAndFocusTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    const targetIndex = subj.topics.findIndex((t) => t.id === topicId);
    if (targetIndex === -1) return;
    const nowIso = new Date().toISOString();

    subj.topics.forEach((t, idx) => {
      if (idx < targetIndex) {
        if (!t.completed) {
          t.completed = true;
          t.completedAt = nowIso;
          t.reviewStage = 0;
          t.nextReviewAt = computeNextReviewIso(0);
        }
      }
    });
    subj.topics[targetIndex].completed = false;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save(false, true);
  }

  markTopicReviewed(subjectId, topicId, silent = false) {
    const subj = this.getSubject(subjectId);
    const topic = subj?.topics.find((t) => t.id === topicId);
    if (!topic || !topic.completed) return null;

    const nextStage = Math.min((topic.reviewStage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length - 1);
    topic.reviewStage = nextStage;
    topic.lastReviewedAt = new Date().toISOString();
    topic.nextReviewAt = computeNextReviewIso(nextStage);
    this.save(silent, true);
    return REVIEW_INTERVAL_DAYS[nextStage];
  }

  getDueReviewTopics(subjectId = null) {
    const now = new Date();
    const list = [];
    const subjects = subjectId ? [this.getSubject(subjectId)].filter(Boolean) : this.getSubjects();

    for (const subj of subjects) {
      for (const topic of subj.topics || []) {
        if (isTopicDueForReview(topic, now)) {
          const overdueDays = Math.max(
            0,
            Math.floor((now.getTime() - new Date(topic.nextReviewAt).getTime()) / (1000 * 60 * 60 * 24))
          );
          list.push({
            subject: subj,
            topic,
            stage: topic.reviewStage ?? 0,
            nextIntervalDays:
              REVIEW_INTERVAL_DAYS[Math.min((topic.reviewStage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length - 1)],
            overdueDays
          });
        }
      }
    }
    return list;
  }

  // Сборный блиц-тест по уже закрытым темам (предмета или всех предметов сразу)
  buildClosedTopicsBlitzTest(subjectId = null, limit = 7) {
    const subjects = subjectId ? [this.getSubject(subjectId)].filter(Boolean) : this.getSubjects();
    const pool = [];

    for (const subj of subjects) {
      const closedTopics = (subj.topics || []).filter((t) => t.completed);
      for (const top of closedTopics) {
        const tests = this.getTestsForTopic(subj.id, top.id);
        for (const tst of tests) {
          for (const q of tst.questions || []) {
            pool.push({
              ...structuredClone(q),
              id: `blitz_${tst.id}_${q.id}`,
              _originTestId: tst.id,
              _originQuestionId: q.id,
              _originSubjectId: subj.id,
              _originTopicId: top.id,
              _originTopicTitle: top.title,
              _originSubjectName: subj.shortName || subj.name
            });
          }
        }
      }
    }

    if (!pool.length) return null;

    // Перемешиваем (Фишер-Йетс)
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const picked = pool.slice(0, limit);
    const subjObj = subjectId ? this.getSubject(subjectId) : null;

    return {
      id: `blitz_${subjectId || 'all'}_${Date.now()}`,
      subjectId: subjectId || picked[0]._originSubjectId,
      topicId: picked[0]._originTopicId,
      isReviewBlitz: true,
      title: subjObj
        ? `Блиц по пройденному · ${subjObj.shortName || subjObj.name}`
        : 'Сборный блиц по закрытым темам',
      description: 'Случайная выборка заданий из уже закрытых тем плана, чтобы знания не выветривались.',
      questions: picked
    };
  }

  addTopic(subjectId, { title, module, parentId, makeActive = false }) {
    const subj = this.getSubject(subjectId);
    if (!subj || !title.trim()) return null;
    const topic = this.insertTopic(subj, { title, module, parentId, makeActive });
    if (topic) this.save(false, true);
    return topic;
  }

  insertTopic(subj, { title, module, parentId, makeActive }) {
    const parent = parentId && subj.topics.find(t => t.id === parentId && !t.parentId);
    if (parentId && !parent) return null;
    const newTopic = {
      id: uid('top'),
      module: parent?.module || module?.trim() || 'Основной план',
      ...(parent ? {parentId} : {}),
      title: title.trim(),
      completed: false
    };
    // Keep the previous/next arrows in the same order as the plan.
    const last = subj.topics.findLastIndex(t => parent
      ? t.id === parentId || t.parentId === parentId
      : t.module === newTopic.module);
    subj.topics.splice(last < 0 ? subj.topics.length : last + 1, 0, newTopic);
    if (makeActive || !subj.activeTopicId) subj.activeTopicId = newTopic.id;
    return newTopic;
  }

  importStudyPlan(subjectId, modules) {
    const subject = this.getSubject(subjectId);
    if (!subject) throw new Error('Предмет не найден.');
    const draft = { ...subject, topics: [...subject.topics] };
    const key = name => name.trim().replace(/\s+/g, ' ').toLowerCase();
    const moduleNames = new Map(draft.topics.map(t => [key(t.module), t.module]));
    for (const group of modules) {
      const module = moduleNames.get(key(group.title)) ?? group.title;
      moduleNames.set(key(module), module);
      const ensureTopic = (title, parentId = null) =>
        draft.topics.find(t => t.module === module && (t.parentId || null) === parentId &&
          key(t.title) === key(title)) || this.insertTopic(draft, { title, module, parentId });
      for (const topic of group.topics) {
        const parent = ensureTopic(topic.title);
        for (const child of topic.subtopics) ensureTopic(child, parent.id);
      }
    }
    const added = draft.topics.length - subject.topics.length;
    if (added) {
      subject.topics = draft.topics;
      subject.activeTopicId = draft.activeTopicId;
      this.save(false, true);
    }
    return added;
  }

  deleteTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    subj.topics = subj.topics.filter((t) => t.id !== topicId);
    // Keep any child material accessible as independent topics.
    for (const t of subj.topics) if (t.parentId === topicId) delete t.parentId;
    if (subj.activeTopicId === topicId) {
      subj.activeTopicId = subj.topics.find((t) => !t.completed)?.id || subj.topics[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Topic-Scoped Notes + AI Import + Media ---
  getTopicNote(topicId) {
    return this.state.notesByTopic[topicId] || null;
  }

  ensureTopicNote(topicId, defaultTitle = '') {
    if (!this.state.notesByTopic[topicId]) {
      this.state.notesByTopic[topicId] = {
        updatedAt: new Date().toISOString(),
        blocks: [
          { id: uid('blk'), type: 'h1', html: escapeHtml(defaultTitle) },
          { id: uid('blk'), type: 'p', highlight: '', label: '', html: '' }
        ]
      };
      this.save(true);
    }
    return this.state.notesByTopic[topicId];
  }

  saveTopicNoteBlocks(topicId, blocks, silent = true) {
    this.state.notesByTopic[topicId] = {
      updatedAt: new Date().toISOString(),
      blocks
    };
    this.save(silent);
  }

  importNoteBlocksFromAi(topicId, rawBlocks, append = false) {
    const normalized = rawBlocks.map((b) => this.normalizeImportedBlock(b)).filter(Boolean);
    if (!normalized.length) throw new Error('Не найдено корректных блоков конспекта');

    const existing = this.state.notesByTopic[topicId]?.blocks || [];
    this.state.notesByTopic[topicId] = {
      updatedAt: new Date().toISOString(),
      blocks: append && existing.length ? [...existing, ...normalized] : normalized
    };
    this.save(false, true);
    return normalized.length;
  }

  normalizeImportedBlock(b) {
    if (!b || typeof b !== 'object') return null;
    const id = uid('blk');
    const type = b.type || 'p';
    if (type === 'chronology') return normalizeChronology(b);
    if (['timeline','chain','columns'].includes(type)) return normalizeStudyGrid(b);
    const text = () => cleanNoteHtml(b.html ?? b.text);

    if (type === 'table') {
      if (!Array.isArray(b.rows) || !b.rows.length || !b.rows[0]?.length ||
          !b.rows.every(r => Array.isArray(r) && r.length === b.rows[0].length)) return null;
      return {
        id,
        type: 'table',
        hasHeader: b.hasHeader !== false,
        firstColAccent: b.firstColAccent !== false,
        rows: b.rows.map((row) =>
          (Array.isArray(row) ? row : []).map((cell) =>
            typeof cell === 'string'
              ? { html: cleanNoteHtml(cell), tint: '' }
              : { html: cleanNoteHtml(cell?.html ?? cell?.text), tint: ['green','rose','yellow','blue'].includes(cell?.tint) ? cell.tint : '' }
          )
        )
      };
    }
    if (type === 'spoiler') {
      return {
        id,
        type: 'spoiler',
        open: false,
        title: String(b.title || 'Проверь себя'),
        html: text()
      };
    }
    if (type === 'formula') {
      return {
        id,
        type: 'formula',
        latex: String(b.latex ?? b.formula ?? '')
      };
    }
    if (type === 'check') {
      return {
        id,
        type: 'check',
        checked: Boolean(b.checked),
        html: text()
      };
    }
    return {
      id,
      type: ['h1', 'h2', 'p'].includes(type) ? type : 'p',
      highlight: ['amber','blue','rose','green','gray'].includes(b.highlight) ? b.highlight : '',
      label: String(b.label || ''),
      html: text()
    };
  }

  clearTopicNote(topicId) {
    delete this.state.notesByTopic[topicId];
    this.save(false, true);
  }

  async saveImageFromFile(file) {
    if (this.idbFallbackActive) throw new Error('Для фотографий требуется IndexedDB');
    const compressed = await compressImageFileToDataUrl(file);
    const mediaId = uid('img');
    await idb.saveMedia(mediaId, imageBlob(compressed.dataUrl));
    return mediaId;
  }

  async getImage(id) {
    const item = await idb.getMedia(id);
    return item?.blob || (item?.dataUrl ? imageBlob(item.dataUrl) : null);
  }

  watchImages() {
    const load = async img => {
      try {
        const blob = await this.getImage(img.dataset.media);
        if (!img.isConnected || !blob) return;
        const url = URL.createObjectURL(blob);
        img.onload = img.onerror = () => URL.revokeObjectURL(url);
        img.src = url;
      } catch { img.alt = 'Ошибка загрузки изображения'; }
    };
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) {
          observer.unobserve(target);
          load(target);
        }
      }
    }, {rootMargin:'300px'});
    const track = (node, add) => {
      if (node.nodeType !== 1) return;
      const images = node.matches('img[data-media]') ? [node] : node.querySelectorAll('img[data-media]');
      for (const img of images) add ? observer.observe(img) : observer.unobserve(img);
    };
    new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(n => track(n, false));
        record.addedNodes.forEach(n => track(n, true));
      }
    }).observe(document.body, {subtree:true, childList:true});
  }

  // --- Topic-Scoped Tests & FIPI Mock / Number Drill Tests ---
  isFipiTest(t) {
    return Boolean(t?.fipiKind) || t?.topicId === '__fipi__';
  }

  getTestsForTopic(subjectId, topicId) {
    return this.getTestsForTopics(subjectId, new Set([topicId]));
  }

  getTestsForModule(subjectId, topicId) {
    const topics = this.getSubject(subjectId)?.topics || [];
    const current = topics.find(t => t.id === topicId);
    if (!current) return [];
    const ids = new Set([current.id]);
    if (current.module) {
      for (const t of topics) if (t.module === current.module) ids.add(t.id);
    }
    const order = new Map([...ids].map((id, i) => [id, i]));
    return this.getTestsForTopics(subjectId, ids)
      .sort((a, b) => order.get(a.topicId) - order.get(b.topicId));
  }

  getTestsForTopics(subjectId, topicIds) {
    const matches = t => t.subjectId === subjectId && topicIds.has(t.topicId) && !this.isFipiTest(t);
    const fromCode = CODE_TESTS.filter(matches).map((t) => ({ ...t, source: 'code' }));

    const fromCustom = (this.state.customTests || [])
      .filter(matches)
      .map((t) => ({ ...t, source: 'custom' }));

    // Исключаем дубли по id, если один и тот же тест вставлен и файлом, и кодом
    const seen = new Set();
    const merged = [];
    for (const item of [...fromCustom, ...fromCode]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }

  getFipiTestsForSubject(subjectId, kindFilter = null) {
    const matchesKind = (t) => {
      if (!this.isFipiTest(t)) return false;
      if (!kindFilter) return true;
      const k = t.fipiKind || 'block_mock';
      if (kindFilter === 'variants') return k === 'full_mock' || k === 'block_mock';
      return k === kindFilter;
    };

    const fromCustom = [...(this.state.customTests || [])]
      .reverse()
      .filter((t) => t.subjectId === subjectId && matchesKind(t))
      .map((t) => ({ ...t, source: 'custom' }));

    const fromCode = CODE_TESTS.filter(
      (t) => t.subjectId === subjectId && matchesKind(t)
    ).map((t) => ({ ...t, source: 'code' }));

    const seen = new Set();
    const merged = [];
    for (const item of [...fromCustom, ...fromCode]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }

  appendQuestionsToCustomTest(testId, extraQuestions = []) {
    const existing = (this.state.customTests || []).find((t) => t.id === testId);
    if (!existing) throw new Error('Тест не найден');
    existing.questions = [...(existing.questions || []), ...extraQuestions];
    existing.updatedAt = new Date().toISOString();
    this.save(false, true);
    return existing;
  }

  addCustomTestFromCode(testObj, silent = false) {
    const clean = {
      ...testObj,
      id: testObj.id || uid('test'),
      createdAt: new Date().toISOString()
    };
    this.state.customTests = [
      ...(this.state.customTests || []).filter((t) => t.id !== clean.id),
      clean
    ];
    this.save(silent, true);
    return clean;
  }

  deleteCustomTest(testId) {
    this.state.customTests = (this.state.customTests || []).filter((t) => t.id !== testId);
    this.save(false, true);
  }

  clearNumberDrills(subjectId, ids) {
    this.state.customTests = (this.state.customTests || []).filter(t =>
      t.subjectId !== subjectId || t.fipiKind !== 'number_drill' || !ids.has(t.id));
    this.save(false, true);
  }

  clearMistakes(subjectId, silent = false) {
    const mistakes = this.state.mistakes || [];
    const remaining = subjectId === null ? [] : mistakes.filter(m => m.subjectId !== subjectId);
    if (remaining.length === mistakes.length) return;
    this.state.mistakes = remaining;
    this.save(silent, true);
  }

  recordTestAttempt({ testId, subjectId, topicId, earned, maxPoints, wrongQuestions = [] }) {
    const pct = maxPoints > 0 ? Math.round((earned / maxPoints) * 100) : 0;
    this.state.testAttempts.unshift({
      id: uid('att'),
      testId,
      subjectId,
      topicId,
      earned,
      maxPoints,
      pct,
      date: new Date().toISOString()
    });

    for (const q of wrongQuestions) {
      const origSubj = q._originSubjectId || subjectId;
      const origTop = q._originTopicId || topicId;
      const sourceId = q._originTestId || testId;
      const key = `${sourceId}::${q._originQuestionId || q.id}`;
      const existing = this.state.mistakes.find((m) => m.key === key);
      if (!existing) {
        this.state.mistakes.unshift({
          key,
          subjectId: origSubj,
          topicId: origTop,
          testId: sourceId,
          streak: 0,
          addedAt: new Date().toISOString(),
          question: q
        });
      } else {
        existing.streak = 0;
      }
    }
    this.save(true, true);
  }

  resolveMistakeQuestion(mistakeKey, isCorrect) {
    const item = this.state.mistakes.find((m) => m.key === mistakeKey);
    if (!item) return;
    if (isCorrect) {
      item.streak = (item.streak || 0) + 1;
      if (item.streak >= 2) {
        this.state.mistakes = this.state.mistakes.filter((m) => m.key !== mistakeKey);
      }
    } else {
      item.streak = 0;
    }
    // The runner commits all streaks together with the attempt.
  }

  getBestAttempt(testId) {
    const list = (this.state.testAttempts || []).filter((a) => a.testId === testId);
    if (!list.length) return null;
    return list.reduce((best, cur) => (cur.pct > best.pct ? cur : best), list[0]);
  }

  // --- Topic-Scoped Flashcards + AI Import ---
  getFlashcards(topicId) {
    return this.state.flashcardsByTopic[topicId] || [];
  }

  addFlashcard(topicId, front, back) {
    if (!this.state.flashcardsByTopic[topicId]) {
      this.state.flashcardsByTopic[topicId] = [];
    }
    this.state.flashcardsByTopic[topicId].push({
      id: uid('fc'),
      front: front.trim(),
      back: back.trim()
    });
    this.save(false, true);
  }

  importFlashcardsFromAi(topicId, cardsList) {
    if (!Array.isArray(cardsList) || !cardsList.length) {
      throw new Error('Ожидался массив карточек [{ "front": "...", "back": "..." }]');
    }
    if (!this.state.flashcardsByTopic[topicId]) {
      this.state.flashcardsByTopic[topicId] = [];
    }
    let added = 0;
    for (const c of cardsList) {
      const f = String(c?.front ?? c?.term ?? c?.q ?? '').trim();
      const b = String(c?.back ?? c?.definition ?? c?.a ?? '').trim();
      if (f && b) {
        this.state.flashcardsByTopic[topicId].push({ id: uid('fc'), front: f, back: b });
        added++;
      }
    }
    if (!added) throw new Error('В массиве нет карточек с полями front и back');
    this.save(false, true);
    return added;
  }

  deleteFlashcard(topicId, cardId) {
    if (!this.state.flashcardsByTopic[topicId]) return;
    this.state.flashcardsByTopic[topicId] = this.state.flashcardsByTopic[topicId].filter(
      (c) => c.id !== cardId
    );
    this.save(false, true);
  }

  // --- Full Mock Exams (Пробники ЕГЭ + перевод в 100 баллов) ---
  getMockExams(subjectId = null) {
    const all = [...(this.state.mockExams || [])];
    const filtered = subjectId ? all.filter((m) => m.subjectId === subjectId) : all;
    return filtered.sort((a, b) => a.date.localeCompare(b.date));
  }

  addMockExam({ subjectId, date, source, primaryScore, notes = '' }, silent = false) {
    const subj = this.getSubject(subjectId);
    const maxPrimary = getMaxPrimaryForSubject(subjectId, subj?.maxPrimary);
    const clampedPrimary = Math.max(0, Math.min(maxPrimary, Math.round(Number(primaryScore) || 0)));
    const secondaryScore = convertPrimaryToSecondary(subjectId, clampedPrimary, maxPrimary);

    if (!Array.isArray(this.state.mockExams)) this.state.mockExams = [];
    const entry = {
      id: uid('mock'),
      subjectId,
      date: date || new Date().toISOString().slice(0, 10),
      source: (source || 'Вариант ЕГЭ').trim(),
      primaryScore: clampedPrimary,
      maxPrimary,
      secondaryScore,
      notes: notes.trim()
    };
    this.state.mockExams.push(entry);
    this.save(silent, true);
    return entry;
  }

  deleteMockExam(mockId) {
    this.state.mockExams = (this.state.mockExams || []).filter((m) => m.id !== mockId);
    this.save(false, true);
  }

  // --- Focus Sessions ---
  logFocusSession(subjectId, minutes) {
    if (minutes < 1) return;
    this.state.focusSessions.push({
      id: uid('fs'),
      subjectId,
      minutes,
      date: new Date().toISOString().slice(0, 10)
    });
    this.save(this.editing(), true);
  }

  getTodayFocusMinutes() {
    const today = new Date().toISOString().slice(0, 10);
    return (this.state.focusSessions || [])
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + (s.minutes || 0), 0);
  }

  // --- School Schedule ---
  getDaySchedule(dayIndex) {
    return this.state.schedule[dayIndex] || [];
  }

  toggleHomeworkDone(dayIndex, lessonId) {
    const list = this.state.schedule[dayIndex] || [];
    const lesson = list.find((l) => l.id === lessonId);
    if (lesson) {
      lesson.hwDone = !lesson.hwDone;
      this.save();
    }
  }

  updateLessonHomework(dayIndex, lessonId, hwText) {
    const list = this.state.schedule[dayIndex] || [];
    const lesson = list.find((l) => l.id === lessonId);
    if (lesson) {
      lesson.hw = hwText.trim();
      if (!lesson.hw) lesson.hwDone = false;
      this.save();
    }
  }

  addLesson(dayIndex, { start, end, title, room, hw = '', isExamFocus = false }) {
    if (!this.state.schedule[dayIndex]) this.state.schedule[dayIndex] = [];
    this.state.schedule[dayIndex].push({
      id: uid('les'),
      start,
      end,
      title: title.trim(),
      room: room.trim(),
      hw: hw.trim(),
      hwDone: false,
      isExamFocus
    });
    this.state.schedule[dayIndex].sort((a, b) => a.start.localeCompare(b.start));
    this.save(false, true);
  }

  deleteLesson(dayIndex, lessonId) {
    if (!this.state.schedule[dayIndex]) return;
    this.state.schedule[dayIndex] = this.state.schedule[dayIndex].filter((l) => l.id !== lessonId);
    this.save(false, true);
  }

  // --- Snapshots & Reliable Backup ---
  async autoSnapshot() {
    if (this.busy || this.idbFallbackActive) return;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) return;
      const mode = this.mode;
      const id = await idb.updateSnapshots(mode, 'Автоматическая копия', true);
      if (id) this.snapshotChanged(mode);
    } catch (error) {
      this.report('Ошибка снимка. ' + error.message, true);
    }
  }

  snapshotChanged(mode) {
    this.channel?.postMessage({snapshot:mode});
    if (mode === this.mode) this.onSnapshots?.();
  }

  async createManualSnapshot(reason = 'Ручная точка сохранения') {
    if (this.idbFallbackActive || (this.dirty && !await this.commitToIndexedDb())) throw new Error('Снимок недоступен');
    const mode = this.mode;
    const id = await idb.updateSnapshots(mode, reason);
    if (!id) throw new Error('Снимок недоступен');
    this.snapshotChanged(mode);
    return id;
  }

  async listSnapshots() {
    if (this.idbFallbackActive) return [];
    return idb.listSnapshots(this.mode);
  }

  async restoreSnapshot(snapshotId) {
    if (this.idbFallbackActive) return false;
    const mode = this.mode;
    const snapPayload = await idb.getSnapshotPayload(snapshotId);
    if (this.mode !== mode || !snapshotId.startsWith('snap_' + mode + '_')) throw new Error('Режим изменился');
    if (!snapPayload) throw new Error('Снапшот не найден');

    await this.replaceWorkspace({workspace:snapPayload}, 'Перед откатом снимка');
    return true;
  }

  async getDiagnostics() {
    if (this.idbFallbackActive) {
      return { engine: 'LocalStorage Fallback', persisted: false, usageMB: (new Blob([JSON.stringify(this.state)]).size / 1048576).toFixed(2), quotaMB: null };
    }
    return idb.getStorageDiagnostics();
  }

  async exportFullBackupJson() {
    const workspace = structuredClone(this.state);
    const mode = this.mode;
    const media = Object.create(null);
    const missing = [];
    for (const id of referencedImages(workspace)) {
      const blob = await this.getImage(id).catch(() => null);
      if (blob) media[id] = await imageDataUrl(blob);
      else missing.push(id);
    }
    if (missing.length) this.report('Часть изображений недоступна. Экспортирован текст.', true);
    return JSON.stringify({backupFormat:'focus-study-idb-v2', exportedAt:new Date().toISOString(),
      mode, workspace, media, missing}, null, 2);
  }

  async downloadBackup() {
    const data = await this.exportFullBackupJson();
    const url = URL.createObjectURL(new Blob([data], {type:'application/json'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'focus-' + this.mode + '-' + Date.now() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  async restoreCloudBackup(copy, manual = false) {
    if (this.mode !== 'personal') throw new Error('Включите личный режим');
    await this.replaceWorkspace(copy, manual ? 'Перед восстановлением из Supabase' : null, false);
  }

  async replaceWorkspace(copy, reason, publish = true) {
    if (this.idbFallbackActive || this.busy) throw new Error('Хранилище занято или недоступно');
    this.busy = true;
    const shell = document.getElementById('app');
    const previous = shell.inert;
    shell.inert = true;
    try {
      if (this.dirty && !await this.commitToIndexedDb()) throw new Error('Сначала сохраните изменения');
      const mode = this.mode;
      validateStudyData(copy.workspace);
      const next = this.mergeWithDefaults(mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA, copy.workspace);
      const media = Object.create(null);
      for (const id of referencedImages(next)) {
        const incoming = copy.media?.[id];
        const existing = await this.getImage(id);
        if (!incoming && !existing) throw new Error('Нет изображения ' + id);
        if (incoming) {
          const blob = incoming instanceof Blob ? incoming : imageBlob(incoming);
          if (existing && await imageDataUrl(existing) !== await imageDataUrl(blob)) {
            throw new Error('Разные изображения с одним идентификатором. Восстановление отменено.');
          }
          if (!existing) media[id] = blob;
        }
      }
      if (reason) {
        await idb.updateSnapshots(mode, reason);
        this.snapshotChanged(mode);
      }
      if (this.dirty) throw new Error('Данные изменились во время восстановления');
      await idb.saveWorkspace(mode, next, media);
      this.state = next;
      if (publish) this.change++;
      this.channel?.postMessage(mode);
      this.lastSavedAt = new Date().toISOString();
      this.report('Данные восстановлены');
      if (publish) this.onLocalCommit?.();
      this.notify(!publish);
    } finally {
      this.busy = false;
      shell.inert = previous;
    }
  }

  async importFullBackupJson(rawJson) {
    const parsed = JSON.parse(rawJson);
    const workspace = parsed?.workspace || parsed;
    if (parsed?.mode && parsed.mode !== this.mode) throw new Error('Выберите режим, из которого сделана копия');
    validateStudyData(workspace);
    await this.replaceWorkspace({workspace, media:parsed.media}, 'Перед импортом JSON');
  }

  async resetCurrentWorkspace() {
    const workspace = this.mode === 'personal' ? PERSONAL_EMPTY_DATA : DEMO_DATA;
    await this.replaceWorkspace({workspace:structuredClone(workspace)}, 'Перед сбросом режима');
  }
}
function validateStudyData(ws) {
  const valid = Array.isArray(ws?.subjects) && ws.subjects.every(s => s?.id && Array.isArray(s.topics)) &&
    ['mockExams','customTests','testAttempts','mistakes','focusSessions'].every(k => !(k in ws) || Array.isArray(ws[k])) &&
    ['profile','notesByTopic','flashcardsByTopic','schedule'].every(k => !(k in ws) ||
      (ws[k] && typeof ws[k] === 'object' && !Array.isArray(ws[k]))) &&
    Object.values(ws.notesByTopic || {}).every(note => Array.isArray(note?.blocks)) &&
    Object.values(ws.flashcardsByTopic || {}).every(Array.isArray) &&
    Object.values(ws.schedule || {}).every(Array.isArray);
  if (!valid) throw new Error('Повреждённая или несовместимая копия');
}
const store = new StudyStore();


// --- src\store\merge.js ---

// JSONB preserves array order but can reorder keys.
function workspaceKey(value) {
  return JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
}

function studyObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function recordId(record) {
  return record?.id ?? record?.key;
}

function keyedList(list) {
  return Array.isArray(list) && list.every(item => recordId(item) != null)
    && new Set(list.map(recordId)).size === list.length;
}

// A delete and a concurrent edit of the same record always require confirmation.
function mergeStudy(base, local, remote) {
  const localKey = workspaceKey(local);
  const remoteKey = workspaceKey(remote);
  if (localKey === remoteKey) return local;
  const original = workspaceKey(base);
  if (original === localKey) return remote;
  if (original === remoteKey) return local;
  const values = [base, local, remote];
  if (values.every(studyObject)) {
    const keys = new Set(values.flatMap(Object.keys));
    const entries = [];
    for (const key of keys) {
      const fields = values.map(obj => Object.hasOwn(obj, key) ? obj[key] : undefined);
      // Editing different blocks also changes the timestamp of their common note.
      const result = key === 'updatedAt' && fields.every(v => typeof v === 'string') ?
        [local.updatedAt, remote.updatedAt].sort().pop() : mergeStudy(...fields);
      if (result !== undefined) entries.push([key, result]);
    }
    return Object.fromEntries(entries);
  }
  if (values.every(keyedList)) {
    const maps = values.map(items => new Map(items.map(item => [recordId(item), item])));
    const order = values.map(list => list.map(recordId).filter(id => maps.every(m => m.has(id))));
    const common = mergeStudy(...order.map(ids => JSON.stringify(ids)));
    const preferred = common === JSON.stringify(order[1]) ? local : remote;
    const ids = new Set([...preferred, ...local, ...remote].map(recordId));
    return [...ids].map(id => mergeStudy(...maps.map(m => m.get(id)))).filter(Boolean);
  }
  throw new Error('Конфликт изменений');
}

// Array paths refer to the guarded server revision. Replace a reordered list as a unit.
function studyChanges(before, after, path = [], changes = []) {
  if (workspaceKey(before) === workspaceKey(after)) return changes;
  if (studyObject(before) && studyObject(after)) {
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      studyChanges(before[key], after[key], [...path,key], changes);
    }
  } else if (keyedList(before) && keyedList(after) && before.length === after.length &&
             before.every((row,i) => recordId(row) === recordId(after[i]))) {
    after.forEach((row,i) => studyChanges(before[i], row, [...path,String(i)], changes));
  } else {
    changes.push({path, value:after});
  }
  return changes;
}


// --- src\store\supabase.js ---






const projectUrl = 'https://ozqjetdcpgzoeprgsjvg.supabase.co';
const publishableKey = 'sb_publishable_CBDryAK3wStCDz8Ok6HrHg_pafQFDm4';
let cloudSession = null;

async function cloudRequest(path, body, session, prefer, method) {
  const binary = body instanceof Blob;
  const headers = { apikey: publishableKey, 'Content-Type': binary ? body.type : 'application/json' };
  if (session) headers.Authorization = 'Bearer ' + session.access_token;
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(projectUrl + path, {
    method: method || (body ? 'POST' : 'GET'), headers, cache: 'no-store',
    body: binary ? body : JSON.stringify(body), signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw Object.assign(new Error(error.msg || error.message || error.error || 'Ошибка Supabase ' + response.status), {status:response.status, code:error.error_code || error.code});
  }
  if (path.startsWith('/storage/') && !body) return response.blob();
  return response.status === 204 ? null : response.json();
}

const imageBucket = '/storage/v1/object/focus-study-images/';
const cloudFormat = 'focus-study-v3';

async function imageHash(blob) {
  const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}

async function makePayload(workspace, known, session) {
  const media = Object.create(null);
  for (const id of referencedImages(workspace)) {
    if (known?.[id] && /^[a-f0-9]{64}$/.test(known[id])) {
      media[id] = known[id];
      continue;
    }
    const blob = await localStore.getImage(id);
    if (!blob) throw new Error('Нет изображения ' + id);
    const hash = await imageHash(blob);
    try {
      await cloudRequest(imageBucket + session.user.id + '/' + hash, blob, session);
    } catch (error) {
      if (error.code !== 'Duplicate' && error.code !== 'KeyAlreadyExists' &&
          !/already exists/i.test(error.message)) throw error;
    }
    media[id] = hash;
  }
  return {backupFormat:cloudFormat, exportedAt:new Date().toISOString(), mode:'personal', workspace, media};
}

async function hydrateCopy(copy, session) {
  if (copy?.mode !== 'personal' || ![cloudFormat,'focus-study-idb-v2'].includes(copy.backupFormat)) {
    throw new Error('Неподдерживаемая версия копии');
  }
  validateStudyData(copy.workspace);
  if (copy.backupFormat !== cloudFormat) return copy;
  const media = Object.create(null);
  for (const id of referencedImages(copy.workspace)) {
    const hash = copy.media?.[id];
    if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error('Нет ссылки на изображение');
    const blob = await localStore.getImage(id);
    if (blob && await imageHash(blob) === hash) continue;
    const url = '/storage/v1/object/authenticated/focus-study-images/' + session.user.id + '/' + hash;
    const incoming = await cloudRequest(url, undefined, session);
    if (!incoming.type.startsWith('image/') || await imageHash(incoming) !== hash) {
      throw new Error('Не удалось проверить изображение');
    }
    media[id] = incoming;
  }
  return {...copy, media};
}

const cloudKey = 'study.session.' + projectUrl;
const cloudMeta = 'study.base.' + projectUrl;
let localStore, timerCloud, liveSocket, cloudBusy = false, cloudPending = false;
let cloudStatus = '', cloudConflict = null, cloudPanel = null;
let lastSync = null;

function cloudReport(message) {
  cloudStatus = message;
  const visible = cloudSession && localStore.mode === 'personal' ? message : '';
  if (localStore.cloudStatus !== visible) {
    localStore.cloudStatus = visible;
    localStore.onStatus?.();
  }
  cloudPanel?.();
}

function scheduleCloud(delay = 800) {
  clearTimeout(timerCloud);
  if (!cloudSession || localStore.mode !== 'personal' || !navigator.onLine) {
    liveSocket?.close();
    if (!navigator.onLine) cloudReport('Нет сети. Повторим после подключения.');
    return;
  }
  timerCloud = setTimeout(() => runCloud(), delay);
}

function saveSession(data) {
  lastSync = null;
  liveSocket?.close();
  liveSocket = null;
  cloudConflict = null;
  cloudSession = data;
  if (data) localStorage.setItem(cloudKey, JSON.stringify(data));
  else localStorage.removeItem(cloudKey);
  cloudReport('');
  scheduleCloud(0);
}
function startCloud(store) {
  localStore = store;
  if (!projectUrl || !publishableKey.startsWith('sb_publishable_') || store.idbFallbackActive) return;
  try { cloudSession = JSON.parse(localStorage.getItem(cloudKey)); } catch {}
  store.onLocalCommit = () => {
    cloudReport(cloudSession && store.mode === 'personal' ? (navigator.onLine ? 'Ожидает синхронизации' : 'Офлайн') : '');
    scheduleCloud();
  };
  for (const event of ['online','offline','pageshow','focus']) {
    window.addEventListener(event, () => scheduleCloud(100));
  }
  window.addEventListener('storage', e => {
    if (e.key !== cloudKey) return;
    lastSync = null;
    liveSocket?.close();
    cloudSession = JSON.parse(e.newValue);
    cloudConflict = null;
    cloudReport('');
    scheduleCloud();
  });
  setInterval(() => { if (!document.hidden && !cloudBusy) scheduleCloud(50); }, 45000);
  if (cloudSession) cloudReport('Проверка обновлений…');
  scheduleCloud(0);
}

function subscribeCloud(session) {
  if (liveSocket || !window.WebSocket) return;
  const socket = new WebSocket(projectUrl.replace('https:', 'wss:') +
    '/realtime/v1/websocket?apikey=' + encodeURIComponent(publishableKey) + '&vsn=1.0.0');
  liveSocket = socket;
  let pulse, ref = 1;
  socket.onopen = () => {
    socket.send(JSON.stringify({topic:'realtime:study', event:'phx_join', ref:'1', join_ref:'1',
      payload:{access_token:session.access_token, config:{private:false,
        broadcast:{ack:false,self:false}, presence:{key:''},
        postgres_changes:[{event:'*',schema:'public',table:'study_backups',
          filter:'user_id=eq.' + session.user.id}]}}}));
    pulse = setInterval(() => {
      if (socket.readyState === 1) socket.send(JSON.stringify({
        topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)
      }));
    }, 25000);
  };
  socket.onmessage = ({data}) => {
    const msg = JSON.parse(data);
    if (msg.event === 'phx_error' || msg.payload?.status === 'error') return socket.close();
    if (msg.event === 'postgres_changes' || (msg.event === 'phx_reply' && msg.ref === '1')) scheduleCloud(100);
  };
  socket.onclose = () => {
    clearInterval(pulse);
    if (liveSocket === socket) {
      liveSocket = null;
      if (navigator.onLine) scheduleCloud(10000);
    }
  };
}
function syncDecision(base, local, revision, empty) {
  if (!revision) return base ? 'conflict' : 'push';
  if (!base) return local === empty ? 'pull' : 'conflict';
  if (local === base.key) return revision === base.revision ? 'idle' : 'pull';
  return revision === base.revision ? 'push' : 'conflict';
}

function runCloud(choice) {
  if (navigator.locks) {
    return navigator.locks.request('focus-cloud', {ifAvailable:true}, lock => {
      if (lock) return syncWorkspace(choice);
      scheduleCloud(2000);
    });
  }
  return syncWorkspace(choice);
}

async function syncWorkspace(choice) {
  if (cloudBusy) { cloudPending = true; return; }
  const store = localStore;
  let session = cloudSession;
  if (!session || store.mode !== 'personal' || !navigator.onLine || store.dirty || store.busy) return;
  if (!choice && store.scrolling()) return scheduleCloud(650);
  const change = store.change;
  const active = () => session === cloudSession && store.mode === 'personal' &&
    !store.busy && !store.dirty && store.change === change;
  cloudBusy = true;
  try {
    if (session.expires_at * 1000 < Date.now() + 90000) {
      const updated = await cloudRequest('/auth/v1/token?grant_type=refresh_token',
        {refresh_token:session.refresh_token});
      if (session !== cloudSession) return;
      saveSession(updated);
      session = updated;
    }
    subscribeCloud(session);
    const user = session.user.id;
    const path = '/rest/v1/study_backups?user_id=eq.' + user;
    const [head] = await cloudRequest(path + '&select=revision', undefined, session);
    if (!active()) return;
    if (!choice && store.scrolling()) return scheduleCloud(650);
    const revision = head?.revision;
    const localRevision = idb.versions.get('personal');
    // Realtime echoes and polling usually return the same pair of revisions.
    if (revision && localRevision && lastSync?.user === user &&
        lastSync.revision === revision && lastSync.localRevision === localRevision &&
        lastSync.change === change && !cloudConflict) {
      if (cloudStatus !== 'Синхронизировано') cloudReport('Синхронизировано');
      return;
    }
    const saved = await idb.getMeta(cloudMeta);
    const base = saved?.user === user ? saved : null;
    if (!await idb.current('personal')) return store.refreshTab();
    if (!active()) return;
    const key = workspaceKey(store.state);
    let action = syncDecision(base, key, revision, workspaceKey(PERSONAL_EMPTY_DATA));
    if (saved && !base) action = 'conflict';
    const explicit = choice && cloudConflict?.user === user && cloudConflict.revision === revision && cloudConflict.key === key;
    if (explicit) action = choice;
    if (action === 'idle' && !base.media) action = 'push';
    if (action === 'idle') {
      lastSync = {user, revision, localRevision, change};
      cloudConflict = null;
      return cloudReport('Синхронизировано');
    }

    let workspace = JSON.parse(key);
    let remote;
    let incoming;
    if (revision && (action === 'pull' || (action === 'conflict' && (!saved || base)))) {
      if (store.editing()) {
        scheduleCloud(3000);
        return cloudReport('Ожидаем завершения редактирования');
      }
      const [row] = await cloudRequest(path + '&revision=eq.' + revision + '&select=payload', undefined, session);
      if (!active()) return;
      if (!row) return scheduleCloud();
      remote = row.payload;
      validateStudyData(remote.workspace);
      if (action === 'conflict') {
        if (key === workspaceKey(remote.workspace)) action = 'pull';
        else if (base) {
          try {
            workspace = mergeStudy(JSON.parse(base.key), workspace, remote.workspace);
            action = workspaceKey(workspace) === workspaceKey(remote.workspace) ? 'pull' : 'merge';
          } catch { action = 'conflict'; }
        }
      }
      if (action === 'pull' || action === 'merge') {
        if (action === 'pull') workspace = remote.workspace;
        const sameContent = action === 'pull' && base?.media && remote.backupFormat === cloudFormat &&
          workspaceKey(remote.workspace) === key && workspaceKey(remote.media) === workspaceKey(base.media);
        if (!sameContent) incoming = await hydrateCopy(remote, session);
      }
    }
    if (!active()) return;
    if (action === 'conflict') {
      if (!cloudConflict) showToast('Версии различаются. Откройте настройки.');
      cloudConflict = {revision,key,user};
      return cloudReport('Конфликт. Выберите версию для обоих устройств.');
    }
    cloudConflict = null;
    if (incoming || action !== 'pull') cloudReport('Синхронизация…');
    if (incoming) {
      if ((!explicit && store.scrolling()) || store.editing() || key !== workspaceKey(store.state)) return scheduleCloud(1500);
      await store.restoreCloudBackup({...incoming, workspace}, explicit || !base);
      if (!active()) return;
      workspace = structuredClone(store.state);
    }
    let next = revision;
    let media = remote?.backupFormat === cloudFormat ? remote.media : {};
    if (action !== 'pull') {
      const previous = remote || (base?.revision === revision && base?.media ? {
        workspace:JSON.parse(base.key), media:base.media, backupFormat:cloudFormat
      } : null);
      const known = previous?.backupFormat === cloudFormat ? previous.media : base?.media;
      const payload = await makePayload(workspace, known, session);
      if (!active() || !await idb.current('personal') || !active()) return scheduleCloud();
      media = payload.media;
      if (previous && revision && previous.backupFormat === cloudFormat) {
        const changes = studyChanges(previous, payload);
        next = await cloudRequest('/rest/v1/rpc/study_patch', {expected:revision, changes}, session);
      } else {
        const url = revision ? path + '&revision=eq.' + revision + '&select=revision'
          : '/rest/v1/study_backups?select=revision';
        const [row] = await cloudRequest(url, {user_id:user,payload}, session,
          'return=representation', revision ? 'PATCH' : 'POST');
        next = row?.revision;
      }
      if (!next) return scheduleCloud(100);
    }
    if (session !== cloudSession) return;
    const syncedRevision = idb.versions.get('personal');
    const syncedMedia = action === 'pull' && remote.backupFormat !== cloudFormat ? null : media;
    await idb.setMeta(cloudMeta, {user, revision:next, key:workspaceKey(workspace), media:syncedMedia});
    if (active() && syncedMedia) lastSync = {user, revision:next, localRevision:syncedRevision, change};
    if (active()) cloudReport('Синхронизировано');
    else scheduleCloud();
  } catch (error) {
    if (!active()) return;
    if (error.status === 401 || error.code === 'refresh_token_not_found' || error.code === 'refresh_token_already_used') {
      saveSession(null);
      return cloudReport('Войдите снова');
    }
    cloudReport('Обмен приостановлен. ' + error.message);
    scheduleCloud(error.status === 409 ? 500 : 15000);
  } finally {
    cloudBusy = false;
    if (cloudPending) { cloudPending = false; scheduleCloud(200); }
  }
}
function mountSupabase(root, store, onSessionChange) {
  let lastSession = cloudSession;
  onSessionChange?.();
  root.innerHTML = '<h2 class="section-title">Синхронизация · Supabase</h2>' +
    '<p role="status" style="font-size:14px;margin:12px 0 4px;overflow-wrap:anywhere"></p>' +
    '<p class="cloud-detail" style="font-size:14px;margin:0 0 12px;overflow-wrap:anywhere"></p>' +
    '<form style="display:grid;gap:10px"></form>';
  const status = root.querySelector('p');
  const form = root.querySelector('form');
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectUrl) ||
      !publishableKey.startsWith('sb_publishable_')) {
    status.textContent = 'Для подключения укажите Project URL и Publishable key в src/store/supabase.js и выполните supabase/setup.sql.';
    return;
  }
  if (store.idbFallbackActive) {
    status.textContent = 'Для синхронизации нужен IndexedDB';
    return;
  }
  let formKey;
  function draw() {
    if (!root.isConnected) return;
    if (lastSession !== cloudSession) {
      lastSession = cloudSession;
      onSessionChange?.();
    }
    const personal = store.mode === 'personal';
    const button = (action, label) => '<button class="btn btn-soft" value="' + action + '">' + label + '</button>';
    const text = cloudStatus || (cloudSession && personal ? 'Синхронизация включена' : '');
    const detail = root.querySelector('.cloud-detail');
    const info = [cloudSession?.user.email,
      personal ? 'После входа личные данные и изображения синхронизируются автоматически. Выход оставляет данные на устройстве.' :
        'Для синхронизации выключите тестовый режим.'].filter(Boolean).join(' · ');
    if (status.textContent !== text) status.textContent = text;
    if (detail.textContent !== info) detail.textContent = info;
    const key = [personal, cloudSession?.user.id, Boolean(cloudConflict), Boolean(cloudConflict?.revision)].join('/');
    if (formKey === key) return;
    formKey = key;
    if (!cloudSession || history.dataset.owner !== cloudSession.user.id) history.replaceChildren();
    history.dataset.owner = cloudSession?.user.id || '';
    form.innerHTML = cloudSession ?
      (personal ? (cloudConflict ? button('push', 'Оставить данные устройства') +
        (cloudConflict.revision ? button('pull', 'Загрузить из облака') : '') :
        button('sync', 'Проверить обновления') + button('history', 'История версий')) : '') + button('logout', 'Выйти') :
      (personal ? '<input class="ege-input" name="email" placeholder="Электронная почта" type="email" autocomplete="username" required>' +
        '<input class="ege-input" name="password" placeholder="Пароль" type="password" autocomplete="current-password" required>' +
        button('login', 'Войти и включить синхронизацию') + button('signup', 'Зарегистрироваться') : '');
  }
  const history = document.createElement('div');
  root.append(history);
  async function showHistory(session) {
    const rows = await cloudRequest('/rest/v1/study_history?select=revision,saved_at&order=saved_at.desc&limit=2', undefined, session);
    if (session !== cloudSession || !root.isConnected) return;
    history.textContent = rows.length ? '' : 'История появится после следующего изменения.';
    for (const row of rows) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-soft btn-sm';
      btn.style.marginTop = '8px';
      btn.textContent = 'До ' + new Date(row.saved_at).toLocaleString('ru-RU');
      btn.onclick = async () => {
        if (!confirm('Восстановить эту версию на всех устройствах? Сначала создадим локальный снимок.')) return;
        const key = workspaceKey(store.state);
        try {
          const [item] = await cloudRequest('/rest/v1/study_history?select=payload&revision=eq.' + row.revision + '&limit=1', undefined, session);
          if (!item) throw new Error('Снимок устарел');
          const copy = await hydrateCopy(item.payload, session);
          if (cloudBusy || session !== cloudSession || !root.isConnected || store.dirty ||
              workspaceKey(store.state) !== key || cloudConflict) throw new Error('Проверьте синхронизацию и повторите');
          await store.replaceWorkspace(copy, 'Перед откатом облачной версии');
          showToast('Версия восстановлена');
        } catch (error) { showToast(error.message); }
      };
      history.append(btn);
    }
  }
  cloudPanel = draw;
  form.onsubmit = async event => {
    event.preventDefault();
    const action = event.submitter?.value || 'login';
    const credentials = Object.fromEntries(new FormData(form));
    form.querySelectorAll('button').forEach(b => b.disabled = true);
    status.textContent = 'Подождите…';
    try {
      const session = cloudSession;
      if (!session) {
        const path = action === 'signup' ? 'signup' : 'token?grant_type=password';
        const data = await cloudRequest('/auth/v1/' + path, credentials);
        if (!data.access_token) return cloudReport('Подтвердите почту и войдите');
        saveSession(data);
      } else if (action === 'logout') {
        saveSession(null);
        await cloudRequest('/auth/v1/logout?scope=local', {}, session);
      } else if (action === 'history') {
        if (history.childNodes.length) history.replaceChildren();
        else await showHistory(session);
      } else if (action === 'sync') {
        await runCloud();
      } else if (confirm(action === 'push' ?
        'Заменить облачные данные аккаунта ' + session.user.email + ' данными устройства? Облачная версия будет потеряна.' :
        'Заменить данные устройства облачной версией? Перед заменой будет создан локальный снимок.')) {
        await runCloud(action);
      }
    } catch (error) {
      cloudReport(error.message);
    } finally {
      form.querySelectorAll('button').forEach(button => button.disabled = false);
      if (!cloudSession) form.reset();
      draw();
    }
  };
  draw();
}

function localStudyAI() { return location.origin === 'http://localhost:8080'; }

function studyModelKey() {
  return 'study.ai.model.' + (localStudyAI() ? 'local' : projectUrl + '.' + cloudSession?.user.id);
}
function getStudyModel() {
  try {
    const saved = localStorage.getItem(studyModelKey());
    if (!saved) return {};
    // Older versions saved just the provider ID. IDs cannot contain "|".
    if (!saved.includes('|')) return {model:saved};
    const [slot, model] = saved.split('|');
    return {slot:Number(slot), model};
  } catch { return {}; }
}
function setStudyModel(choice) {
  localStorage.setItem(studyModelKey(), choice);
}
function requestStudyModels() {
  return sendStudyRequest({action:'models'}, AbortSignal.timeout(15000));
}
function requestStudyAI(prompt, signal, image) {
  return sendStudyRequest({prompt, image, ...getStudyModel()}, signal).then(data => data.content);
}

async function sendStudyRequest(body, signal) {
  const local = localStudyAI();
  if (!navigator.onLine) throw Error('Для генерации нужен интернет.');
  if (!local && !cloudSession?.access_token) throw Error('Войдите в Supabase через настройки или запустите «Фокус» на ПК с ИИ.');
  const headers = {'Content-Type':'application/json'};
  if (!local) Object.assign(headers,{apikey:publishableKey,Authorization:'Bearer '+cloudSession.access_token});
  let response;
  try {
    response = await fetch(local ? '/api/generate' : projectUrl+'/functions/v1/generate',{
      method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.any([signal,AbortSignal.timeout(250000)]),
      cache:'no-store',redirect:'error'
    });
  } catch { throw Error('Проверьте интернет и доступность сервера генерации.'); }
  const data = await response.json().catch(()=>null);
  if (body.action === 'models' && response.ok && !Array.isArray(data?.models)) {
    throw Error(local ? 'Перезапустите обновлённый сервер с ИИ.' : 'Обновите функцию generate в Supabase.');
  }
  if (!response.ok || data?.error || (!body.action && !data?.content)) throw Error(data?.error || (local ?
    'Откройте приложение через «Запустить с ИИ.cmd».' : 'Проверьте вход в аккаунт и публикацию функции generate.'));
  return data;
}



// --- src\utils\generate.js ---

function checkStudyResult(raw, count, cards, tasks) {
  let data;
  try { data = JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'')); }
  catch { throw Error('ИИ вернул неполный JSON. Попробуйте ещё раз или уменьшите объём.'); }
  const list = cards ? (Array.isArray(data) ? data : data?.cards) : data?.questions;
  if (!Array.isArray(list) || list.length !== count)
    throw Error('Ожидалось ' + count + ', получено ' + (list?.length || 0) + '. Повторите генерацию.');
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const lines = a => Array.isArray(a) && a.length && a.every(str);
  const seen = new Set();
  const valid = list.every((q,i) => {
    const key = (cards ? q?.front : q?.prompt);
    if (!str(key) || seen.has(key.trim())) return false;
    seen.add(key.trim());
    if (cards) return str(q.back);
    if (tasks && String(tasks[i].num) !== String(q.egeNumber)) return false;
    q.id = 'q' + (i+1);
    q.points = tasks?.[i].points || (Number.isInteger(q.points) && q.points > 0 ? q.points : 1);
    const option = n => Number.isInteger(n) && n >= 0 && n < q.options.length;
    const order = (arr,len,max) => Array.isArray(arr) && arr.length === len &&
      arr.every(x => Number.isInteger(+x) && +x >= 1 && +x <= max);
    switch(q.type) {
      case 'single': return lines(q.options) && q.options.length > 1 && option(q.correctIndex);
      case 'multiple': return lines(q.options) && Array.isArray(q.correctIndices) &&
        q.correctIndices.length && q.correctIndices.every(option);
      case 'text': return lines(q.acceptedAnswers);
      case 'self_check': return lines(q.rubric);
      case 'matching': return lines(q.leftItems) && lines(q.rightOptions) &&
        order(q.correctOrder,q.leftItems.length,q.rightOptions.length);
      case 'sequence': return lines(q.items) && order(q.correctSequence,q.items.length,q.items.length) &&
        new Set(q.correctSequence.map(Number)).size === q.items.length;
      default: return false;
    }
  });
  if (!valid) throw Error('Проверьте параметры и повторите генерацию. Есть повторы, неверные номера или ошибки в ответах.');
  if (cards) return list.map(({front,back}) => ({front,back}));
  if (!str(data.title)) data.title = 'Тренировка';
  data.id = uid('ai');
  return data;
}
function addStudyButton(anchor, label, configure) {
  if (!anchor) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-sm';
  button.textContent = '✦ ' + label;
  button.disabled = anchor.disabled;
  anchor.before(button);
  button.onclick = () => openModal((sheet,close) => {
    const {prompt, cards, tasks, save, context} = configure();
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <h3 style="margin:0">${label}</h3><button class="btn btn-soft btn-sm" data-cancel>Отмена</button>
      </div>
      <p>${escapeHtml(context)}</p>
      <form>
        ${tasks ? '<p>Заданий по выбранным параметрам — '+tasks.length+'</p>' :
        '<label class="form-label">Количество (1–30)<input class="ege-input" type="number" min="1" max="30" value="10" required></label>'}
        <label class="form-label">Дополнительные пожелания
        <textarea class="ege-input" rows="3" maxlength="2500" placeholder="Например, больше заданий на даты"></textarea></label>
        <p style="font-size:13px;color:var(--text-secondary)">Тема, параметры и пожелания отправятся ИИ. Запрос может быть платным. Проверьте ответы перед сохранением.</p>
        <div role="status" style="margin-bottom:10px"></div>
        <div data-preview style="max-height:35vh;overflow:auto;overflow-wrap:anywhere"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;margin-top:12px">Сгенерировать</button>
      </form>`;
    const get = selector => sheet.querySelector(selector);
    const controller = new AbortController();
    const observer = new MutationObserver(() => {
      if (!sheet.isConnected) { controller.abort(); observer.disconnect(); }
    });
    observer.observe(sheet.parentNode.parentNode,{childList:true});
    get('[data-cancel]').onclick = close;
    const submit = get('[type=submit]'), status = get('[role=status]');
    let result;
    get('form').onsubmit = async e => {
      e.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        if (result) { save(result); if (sheet.isConnected) close(); return; }
        const count = tasks?.length || Number(get('input').value);
        const wishes = get('textarea').value.trim();
        sheet.querySelectorAll('input,textarea').forEach(el => el.disabled = true);
        status.textContent = 'Создаю материал… Большой вариант может занять несколько минут.';
        const raw = await requestStudyAI(prompt + '\n' + wishes + '\nСоздай ровно ' + count +
          (cards ? ' карточек.' : ' заданий.') + ' Без повторов. Верни только JSON.', controller.signal);
        if (!sheet.isConnected) return;
        result = checkStudyResult(raw,count,cards,tasks);
        const list = cards ? result : result.questions;
        status.textContent = (cards ? 'Карточки' : result.title) + ' · ' + count;
        for (const [i,q] of list.entries()) {
          const item = document.createElement('details');
          const summary = document.createElement('summary');
          summary.textContent = (i+1)+'. '+(cards ? q.front : q.prompt);
          const answer = document.createElement('p');
          answer.style.whiteSpace = 'pre-line';
          answer.textContent = cards ? q.back : [q.passage,...(q.options || q.items || q.leftItems || []),
            ...(q.rightOptions || []), 'Ответ — '+ (q.type === 'single' ? q.options[q.correctIndex] :
            q.correctIndices?.map(n=>q.options[n]).join(', ') || (q.acceptedAnswers || q.correctOrder ||
            q.correctSequence || q.rubric).join(', ')), q.explanation].filter(Boolean).join('\n');
          item.append(summary, answer);
          get('[data-preview]').append(item);
        }
        submit.textContent = 'Сохранить';
      } catch(err) {
        status.textContent = err.message;
        if (!result) sheet.querySelectorAll('input,textarea').forEach(el => el.disabled = false);
      } finally { submit.disabled = false; }
    };
  });
}


// --- src\views\noteViewport.js ---

// iOS may pan the visual viewport when the keyboard opens. Move only the
// sticky bars. Scrolling to a focused field here would undo a manual swipe.
function setNotePixels(view, name, value) {
  const pixels = value + 'px';
  if (view.style.getPropertyValue(name) !== pixels) view.style.setProperty(name, pixels);
}

function updateNotePan(view) {
  const viewport = window.visualViewport;
  // Ignore bounce beyond the layout viewport at the ends of the page.
  const top = viewport?.offsetTop > 0
    ? Math.min(viewport.offsetTop, Math.max(0, window.innerHeight - viewport.height))
    : 0;
  setNotePixels(view, '--notes-pan', Math.round(top));
}

// Only an explicit line change may move the page. A split can leave a long
// paragraph below the caret, so reveal one line, never the entire field.
function revealNoteLine(field, atEnd = false) {
  const viewport = window.visualViewport;
  const style = getComputedStyle(field);
  const dock = parseFloat(style.getPropertyValue('--notes-dock')) || 0;
  const rect = field.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight);
  const top = atEnd ? rect.bottom - lineHeight : rect.top;
  const bottom = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight) - dock;
  const overflow = top + lineHeight + 12 - bottom;
  if (overflow > 0) {
    window.scrollBy({top: Math.ceil(overflow), behavior: 'instant'});
  } else if (atEnd) {
    const editor = field.closest('.editor-shell');
    const bar = editor.classList.contains('editor-side')
      ? field.closest('#view-root').querySelector('.ios-topbar')
      : editor.querySelector('.editor-toolbar');
    const underBar = top - (bar?.getBoundingClientRect().bottom || 0) - 8;
    if (underBar < 0) window.scrollBy({top: Math.floor(underBar), behavior: 'instant'});
  }
}
function updateNoteViewport(view) {
  const editor = view?.querySelector('#editor-paste-zone');
  if (!editor) {
    view?.classList.remove('notes-view', 'notes-keyboard', 'notes-compact');
    return;
  }

  const viewport = window.visualViewport;
  const height = Math.round(viewport?.height || window.innerHeight);
  const field = document.activeElement;
  const editing = editor.contains(field) && field.matches('[contenteditable], [data-formula-input]');
  // Browser chrome and pinch zoom can also shrink the visual viewport.
  const lostHeight = window.innerHeight - height * (viewport?.scale || 1);
  const keyboard = editing && lostHeight > (view.classList.contains('notes-keyboard') ? 90 : 120);
  const compact = height < (view.classList.contains('notes-compact') ? 336 : 320);

  if (!view.classList.contains('notes-view')) view.classList.add('notes-view');
  view.classList.toggle('notes-keyboard', keyboard);
  view.classList.toggle('notes-compact', compact);

  const header = view.querySelector('.ios-topbar');
  const dock = view.parentElement.querySelector('.ios-tabbar');
  const headerHeight = header?.offsetHeight || 0;
  const dockHeight = keyboard ? 0 : (dock?.offsetHeight || 0);
  setNotePixels(view, '--notes-header', headerHeight);
  setNotePixels(view, '--notes-dock', dockHeight);
  setNotePixels(view, '--notes-height', height);
  updateNotePan(view);

  if (editor.classList.contains('editor-side')) {
    // At either end of the tool list let the swipe continue on the page.
    const rail = editor.querySelector('.editor-toolbar');
    if (rail && rail.style.overscrollBehaviorY !== 'auto') rail.style.overscrollBehaviorY = 'auto';
  }
}
function watchNoteViewport(root) {
  let frame = 0;
  let measure = false;
  function schedule(full) {
    measure ||= full;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const view = root.querySelector('#view-root');
      if (measure) updateNoteViewport(view);
      else if (view?.classList.contains('notes-view')) updateNotePan(view);
      measure = false;
    });
  }

  const queueMeasurement = () => schedule(true);
  window.visualViewport?.addEventListener('scroll', () => schedule(false), { passive: true });
  window.visualViewport?.addEventListener('resize', queueMeasurement);
  window.addEventListener('resize', queueMeasurement);
  for (const event of ['focusin', 'focusout']) {
    root.addEventListener(event, e => {
      if (e.target.closest('#editor-canvas')) queueMeasurement();
    });
  }
}


// --- src\views\noteSearch.js ---



function noteWords(value) {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function indexNotes(subjects, outline) {
  // Parse formatting in an inert template, without loading embedded media.
  const template = document.createElement('template');
  const plain = html => {
    if (!html) return '';
    template.innerHTML = String(html).replace(/<(?:br|\/div|\/p)\b[^>]*>/gi, ' ');
    return template.content.textContent;
  };
  const rows = [];
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      if (outline && outline.id !== topic.id) continue;
      const note = store.getTopicNote(topic.id);
      if (!note) continue;
      const path = [subject.shortName || subject.name, topic.title].join(' · ');
      if (!outline) rows.push({subject, topic, path:subject.name, text:topic.title, index:0, cover:true});
      note.blocks.forEach((b,index) => {
        if (outline && !['h1','h2'].includes(b.type)) return;
        const cells = b.rows?.flat().map(c => plain(c?.html ?? c)).join(' ');
        const comments = outline ? '' : b.comments?.map(c => c.text).join(' ');
        const tree = b.nodes?.map(n => [n.name,n.dates,n.period].join(' ')).join(' ');
        const text = [b.label, b.title, plain(b.html), b.latex, b.caption, cells, comments, tree]
          .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (!text || (!outline && index === 0 && text === topic.title)) return;
        rows.push({subject, topic, path, text, index, type:b.type});
      });
    }
  }
  return rows.map(row => ({...row, key:noteWords(row.text)}));
}

function noteSnippet(text, start, length) {
  if (start < 0 || !length) return escapeHtml(text);
  const from = Math.max(0, start - 42);
  const end = start + length;
  return (from ? '…' : '') + escapeHtml(text.slice(from, start)) +
    '<mark>' + escapeHtml(text.slice(start, end)) + '</mark>' +
    escapeHtml(text.slice(end, end + 80)) + (end + 80 < text.length ? '…' : '');
}
function openNoteSearch(nav, scope = null, outline = null, jump = null) {
  const subjects = store.getSubjects();
  const rows = indexNotes(outline ? [scope] : subjects, outline);
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div class="study-heading"><h3>${outline ? 'План конспекта' : 'Поиск в конспектах'}</h3>
        <button class="btn btn-soft btn-sm" id="search-close">Готово</button></div>
      <input class="ege-input" id="note-query" type="search" aria-label="Поиск" placeholder="${outline ? 'Найти заголовок' : 'Тема, заголовок или текст'}">
      ${outline ? '' : `<select id="search-subject" class="ege-input" aria-label="Где искать">
        <option value="">Все предметы</option>
        ${subjects.map(s => `<option value="${escapeHtml(s.id)}" ${scope === s ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
      </select>`}
      <p class="study-muted" id="search-info" role="status"></p>
      <div class="study-list" id="note-matches"></div>`;
    const input = sheet.querySelector('#note-query');
    const filter = sheet.querySelector('#search-subject');
    const list = sheet.querySelector('#note-matches');
    const info = sheet.querySelector('#search-info');
    const refresh = () => {
      const term = noteWords(input.value);
      const hits = rows.filter(r => (!filter?.value || filter.value === r.subject.id) &&
        (term ? r.key.includes(term) : outline || r.cover));
      info.textContent = hits.length ? `Найдено · ${hits.length}` : term ? 'Совпадений нет'
        : outline ? 'Добавьте заголовок кнопкой «Раздел» на панели.' : 'Здесь пока нет конспектов.';
      list.replaceChildren();
      let offset = 0;
      const more = () => {
        const part = hits.slice(offset, offset + 50);
        for (const row of part) {
          const btn = document.createElement('button');
          btn.className = 'note-result' + (outline && row.type === 'h2' ? ' note-section' : '');
          btn.innerHTML = (outline ? '' : `<small>${escapeHtml(row.path)}</small>`) +
            `<span>${noteSnippet(row.text, row.key.indexOf(term), term.length)}</span>`;
          btn.onclick = () => {
            close();
            if (jump) return jump(row.index);
            store.setActiveTopic(row.subject.id, row.topic.id, true);
            nav.openSubject(row.subject.id, 'notes', {noteIndex:row.index});
          };
          list.append(btn);
        }
        offset += part.length;
        if (offset < hits.length) {
          const next = document.createElement('button');
          next.className = 'btn btn-soft-blue';
          next.textContent = 'Ещё результаты';
          next.onclick = () => { next.remove(); more(); };
          list.append(next);
        }
      };
      more();
      list.scrollTop = 0;
    };
    sheet.querySelector('#search-close').onclick = close;
    input.oninput = refresh;
    if (filter) filter.onchange = refresh;
    refresh();
    if (!outline) input.focus({preventScroll:true});
  });
}


// --- src\views\noteAssistant.js ---









const noteActions = {
  note:'Составить конспект', short:'Сократить', explain:'Объяснить простыми словами',
  organize:'Структурировать', table:'Превратить в таблицу', key:'Выделить главное',
  example:'Добавить пример', verify:'Найти возможные фактические ошибки и отметить сомнения',
  chain:'Построить причинно-следственную схему', timeline:'Составить ленту времени',
  chronology:'Построить хронологическое дерево', treeScan:'Перенести хронологическое дерево со снимка',
  continue:'Продолжить в том же стиле', cards:'Создать карточки', test:'Создать тест',
  ocr:'Распознать текст с изображения', scan:'Распознать таблицу с изображения'
};
function noteTaskPrompt(action,subject,topic,source,wishes,count) {
  const format = {
    chronology:'Верни объект с массивом blocks, содержащим одно дерево. Формат одного блока: '+chronologyPrompt,
    treeScan:'Перенеси имена, даты, рамки и стрелки с изображения без домыслов. Верни объект с массивом blocks. Формат одного блока: '+chronologyPrompt,
    table:'{"blocks":[{"type":"table","rows":[["Название","Признаки"],["А","Б"]]}]}. Все строки одной длины.',
    chain:'{"blocks":[{"type":"chain","rows":[["Причина"],["Следствие"],["Другое следствие"]],"levels":[0,1,1]}]}. Уровень означает глубину ветви.',
    timeline:'{"blocks":[{"type":"timeline","rows":[["Год","Событие"]]}]}. Без шапки, от ранних событий к поздним.',
    cards:'Ровно '+count+' разных карточек. {"cards":[{"front":"Вопрос","back":"Ответ"}]}',
    test:'Ровно '+count+' разных вопросов. {"title":"Заголовок","questions":[{"type":"single","prompt":"Вопрос","options":["А","Б","В","Г"],"correctIndex":0,"explanation":"Почему"}]}. Индексы с нуля.'
  };
  return [`ЕГЭ · ${subject.name} · ${topic.title}. ${noteActions[action]}.${source ? ' Используй исходный материал.' : ''}`,
    'Верни только валидный JSON на русском языке, без Markdown. Замени образцы содержанием.',
    format[action === 'scan' ? 'table' : action] ||
    '{"blocks":[{"type":"h2","html":"Раздел"},{"type":"p","html":"Текст"}]}. Для короткого ответа достаточно одного p. Допустимы также блоки formula с latex, spoiler с title и html, check с html. В p можно добавить highlight (amber, blue, rose, green) и label. Используй только простую разметку b, i, u. Экранируй обратные слеши LaTeX.',
    wishes && 'Пожелания: '+wishes,source && 'Исходный материал:\n'+source].filter(Boolean).join('\n');
}
function parseNoteAnswer(raw,action,count) {
  const json = raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');
  if (['cards','test'].includes(action)) return checkStudyResult(json,count,action === 'cards');
  let data;
  try { data = JSON.parse(json); } catch { throw Error('Нужен JSON из ответа ИИ. Скопируйте ответ полностью.'); }
  const list = Array.isArray(data) ? data : data?.blocks || [data];
  const required = {table:'table',scan:'table',timeline:'timeline',chain:'chain',chronology:'chronology',treeScan:'chronology'}[action];
  if (!Array.isArray(list) || !list.length || list.some(b => !b || (required ? b.type !== required :
    !['h1','h2','p','formula','check','spoiler','chain','timeline','table','columns','chronology'].includes(b.type))))
    throw Error('Проверьте типы блоков в ответе. Используйте формат из промпта.');
  const blocks = list.map(b => store.normalizeImportedBlock(b));
  if (blocks.some((b,i)=>!b && list[i].type==='chronology')) throw Error('Проверьте дерево. У первой записи parent равен null, у остальных укажите индекс более ранней записи с нуля.');
  if (blocks.some(b => !b || !blockText(b).trim())) throw Error('Проверьте текст и строки таблиц в ответе.');
  return blocks;
}
function openNoteAssistant({subject,topic,source='',image,apply,canReplace=false,empty=false}) {
  openModal((sheet,close) => {
    const get = s => sheet.querySelector(s);
    sheet.classList.add('notebook-dialog');
    const actions = Object.entries(noteActions).filter(([id]) => image ? ['ocr','scan','treeScan'].includes(id) :
      !['ocr','scan','treeScan'].includes(id) && (!empty || ['note','chronology'].includes(id)));
    sheet.innerHTML = `<div class="study-heading"><h3>Помощник ИИ</h3><button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      <select class="ege-input" aria-label="Действие ИИ">${actions.map(([id,label]) => `<option value="${id}" ${id==='short' && source ? 'selected':''}>${label}</option>`).join('')}</select>
      <label data-count hidden>Количество от 1 до 30<input class="ege-input" type="number" min="1" max="30" value="5"></label>
      ${image ? `<img class="assistant-image" src="${escapeHtml(image)}" alt="Исходный снимок"><p>Для внешнего чата приложите этот снимок к промпту. Для генерации здесь нужна модель с поддержкой изображений.</p>` :
      `<label>Исходный материал<textarea class="ege-input" data-source rows="4" placeholder="Можно оставить пустым и составить конспект по теме">${escapeHtml(source)}</textarea></label>`}
      <textarea class="ege-input" rows="2" data-wishes placeholder="Дополнительные пожелания"></textarea>
      <small>При генерации тема, материал${image ? ', снимок':''} и пожелания уйдут выбранной модели. Запрос может быть платным.</small>
      <div class="nb-row"><button class="btn btn-primary btn-sm" data-generate>✦ Сгенерировать</button>
      <button class="btn btn-soft-blue btn-sm" data-copy>Копировать промпт</button>
      <button class="btn btn-soft btn-sm" data-paste>Вставить ответ</button></div>
      <textarea class="ege-input" rows="5" readonly hidden data-prompt></textarea>
      <div data-manual hidden><textarea class="ege-input" data-answer rows="5" placeholder="Вставьте ответ ИИ в формате JSON"></textarea>
      <button class="btn btn-soft-blue btn-sm" data-parse>Посмотреть результат</button></div>
      <div role="status"></div><div class="nb-preview" hidden></div>
      <div data-save hidden><div class="nb-row"><button class="btn btn-primary btn-sm" data-insert></button>
      <button class="btn btn-soft btn-sm" data-replace>Заменить выделение</button></div></div>`;
    const select = get('select'), status = get('[role=status]'), answer = get('[data-answer]');
    const controller = new AbortController();
    const observer = new MutationObserver(() => {
      if (!sheet.isConnected) {controller.abort(); observer.disconnect();}
    });
    observer.observe(sheet.parentNode.parentNode,{childList:true});
    get('[data-cancel]').onclick = close;
    let result;
    const action = () => select.value;
    const study = () => ['test','cards'].includes(action());
    const count = () => Number(get('input').value);
    function reset() {
      result = null;
      get('[data-count]').hidden = !study();
      get('[data-save]').hidden = get('.nb-preview').hidden = get('[data-prompt]').hidden = true;
      status.textContent = '';
    }
    sheet.oninput = reset;
    reset();
    function promptText() {
      if (study() && (!Number.isInteger(count()) || count()<1 || count()>30)) throw Error('Введите количество от 1 до 30.');
      return noteTaskPrompt(action(),subject,topic,get('[data-source]')?.value.trim(),get('[data-wishes]').value.trim(),count());
    }
    get('[data-copy]').onclick = async () => {
      try {
        const text = promptText();
        const field = get('[data-prompt]');
        field.value = text;
        try { await navigator.clipboard.writeText(text); status.textContent='Промпт скопирован. Вставьте ответ ниже.'; }
        catch {field.hidden=false;field.select(); status.textContent='Скопируйте выделенный промпт вручную.';}
        get('[data-manual]').hidden=false;
      } catch(e) {status.textContent=e.message;}
    };
    get('[data-paste]').onclick = () => {get('[data-manual]').hidden=false;answer.focus();};
    function preview() {
      reset();
      try {
        result = parseNoteAnswer(answer.value,action(),count());
        const panel = get('.nb-preview');
        panel.textContent = (action()==='test' ? result.questions.map(q=>[q.prompt,...(q.options||[]),
          'Ответ: '+(q.options?.[q.correctIndex] ?? q.acceptedAnswers ?? q.rubric ?? ''),q.explanation].filter(Boolean).join('\n')) :
          action()==='cards' ? result.map(c=>c.front+' → '+c.back) : result.map(blockText)).join('\n\n');
        if (result.length===1 && result[0].type==='chronology') panel.innerHTML=renderChronology(result[0],'read');
        get('[data-insert]').textContent = study() ? 'Сохранить в теме' : empty ? 'Создать конспект' : 'Вставить ниже';
        get('[data-replace]').hidden = study() || !canReplace;
        panel.hidden=get('[data-save]').hidden=false;
        status.textContent='Проверьте результат перед сохранением.';
        get('[data-save]').scrollIntoView({block:'nearest'});
      } catch(e) {status.textContent=e.message;get('[data-manual]').hidden=false;}
    }
    get('[data-parse]').onclick = preview;
    get('[data-generate]').onclick = async () => {
      reset();
      const fields = sheet.querySelectorAll('input,textarea,select,button:not([data-cancel])');
      try {
        const prompt = promptText();
        fields.forEach(x=>x.disabled=true);
        status.textContent='Генерирую…';
        const raw = await requestStudyAI(prompt,controller.signal,image);
        if (!sheet.isConnected) return;
        answer.value=raw;
        preview();
      } catch(e) {status.textContent=e.message;}
      finally { fields.forEach(x=>x.disabled=false); }
    };
    function save(replace) {
      if (!result) return;
      try {
        if (action()==='cards') store.importFlashcardsFromAi(topic.id,result);
        else if (action()==='test') store.addCustomTestFromCode({id:result.id,title:result.title,subjectId:subject.id,
          topicId:topic.id,questions:normalizeQuestionList(result.questions,result)});
        else apply(result,replace);
        close();
        showToast(study() ? 'Сохранено в теме' : 'Конспект обновлён');
      } catch(e) {status.textContent=e.message;}
    }
    get('[data-insert]').onclick=()=>save(false);
    get('[data-replace]').onclick=()=>save(true);
  });
}


// --- src\views\noteImage.js ---

function editNoteImage(img,block,save,recognize) {
  if (!img?.naturalWidth) return showToast('Дождитесь загрузки изображения');
  openModal((sheet,close)=>{
    sheet.classList.add('notebook-dialog','image-dialog');
    sheet.innerHTML=`<div class="study-heading"><h3>Разметка снимка</h3><button class="btn btn-soft btn-sm" data-cancel>Отмена</button></div>
      <div class="nb-row"><select class="ege-input" style="width:auto" aria-label="Инструмент">
        <option value="pen">Перо</option><option value="arrow">Стрелка</option><option value="rect">Рамка</option>
        <option value="text">Подпись</option><option value="crop">Обрезать</option><option value="mask">Скрыть при повторении</option></select>
        <input type="color" value="#eb394b" aria-label="Цвет"><button class="btn btn-soft btn-sm" data-undo>↶ Отменить</button></div>
      <input class="ege-input" type="text" placeholder="Текст подписи" hidden>
      <small>Проведите по снимку. Для подписи коснитесь нужной точки. Рамки с пунктиром станут пропусками.</small>
      <canvas></canvas><div class="nb-row"><button class="btn btn-primary btn-sm" data-save>Сохранить</button>
      <button class="btn btn-soft-blue btn-sm" data-ocr>✦ Распознать оригинал</button>
      <button class="btn btn-soft btn-sm" data-clear>Убрать маски</button></div>`;
    const get=s=>sheet.querySelector(s), canvas=get('canvas'), tool=get('select'), label=get('[type=text]');
    const bitmap=document.createElement('canvas');
    const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight));
    bitmap.width=Math.max(1,Math.round(img.naturalWidth*scale));
    bitmap.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const base=bitmap.getContext('2d');
    base.fillStyle='#fff';base.fillRect(0,0,bitmap.width,bitmap.height);
    base.drawImage(img,0,0,bitmap.width,bitmap.height);
    let original;
    try {original=bitmap.toDataURL('image/jpeg',.88);}
    catch {close();return showToast('Загрузите изображение с устройства');}
    let masks=structuredClone(block.masks || []), stroke=null;
    const history=[];
    function remember(){
      if (history.length>=10) history.shift();
      history.push([base.getImageData(0,0,bitmap.width,bitmap.height),structuredClone(masks)]);
    }
    function draw(ctx,points) {
      const [x,y]=points[0], [u,v]=points.at(-1), w=u-x,h=v-y;
      const size=Math.max(2,bitmap.width/300);
      ctx.lineWidth=size; ctx.strokeStyle=ctx.fillStyle=get('[type=color]').value;
      ctx.lineCap=ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(x,y);
      switch(tool.value) {
        case 'pen': for(const p of points) ctx.lineTo(...p); break;
        case 'arrow': {
          const angle=Math.atan2(h,w);
          ctx.lineTo(u,v);
          for(const d of [-.5,.5]) {ctx.moveTo(u,v);ctx.lineTo(u-size*5*Math.cos(angle+d),v-size*5*Math.sin(angle+d));}
          break;
        }
        case 'text': ctx.font='bold '+Math.max(14,size*7)+'px sans-serif';ctx.fillText(label.value,x,y);return;
        default: ctx.rect(x,y,w,h);
      }
      ctx.stroke();
    }
    function paint(){
      canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(bitmap,0,0);
      if(stroke) draw(ctx,stroke);
      ctx.strokeStyle='#007aff';ctx.lineWidth=2;ctx.setLineDash([6,4]);
      for(const [x,y,w,h] of masks) ctx.strokeRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);
      get('[data-undo]').disabled=!history.length;
    }
    const point=e=>{
      const r=canvas.getBoundingClientRect();
      return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*canvas.width,
        Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*canvas.height];
    };
    canvas.onpointerdown=e=>{
      if(!e.isPrimary) return;
      if(tool.value==='text' && !label.value.trim()) return label.focus();
      canvas.setPointerCapture(e.pointerId);stroke=[point(e)];paint();
    };
    canvas.onpointermove=e=>{if(stroke && e.isPrimary){stroke.push(point(e));paint();}};
    canvas.onpointercancel=()=>{stroke=null;paint();};
    canvas.onpointerup=e=>{
      if(!stroke || !e.isPrimary) return;
      const points=stroke;stroke=null;
      points.push(point(e));
      const [x,y]=points[0], [u,v]=points.at(-1);
      const left=Math.round(Math.min(x,u)),top=Math.round(Math.min(y,v)),
        w=Math.round(Math.abs(x-u)),h=Math.round(Math.abs(y-v));
      if(['crop','mask'].includes(tool.value) && (w<4 || h<4)) return paint();
      remember();
      if(tool.value==='crop'){
        const data=base.getImageData(left,top,w,h);
        masks=masks.map(([a,b,c,d])=>{
          const x=a*bitmap.width-left,y=b*bitmap.height-top;
          return [Math.max(0,x)/w,Math.max(0,y)/h,(Math.min(w,x+c*bitmap.width)-Math.max(0,x))/w,
            (Math.min(h,y+d*bitmap.height)-Math.max(0,y))/h];
        }).filter(m=>m[2]>0 && m[3]>0);
        bitmap.width=w;bitmap.height=h;base.putImageData(data,0,0);
      } else if(tool.value==='mask') masks.push([left/canvas.width,top/canvas.height,w/canvas.width,h/canvas.height]);
      else draw(base,points);
      paint();
    };
    get('[data-undo]').onclick=()=>{
      const [data,old]=history.pop();masks=old;
      bitmap.width=data.width;bitmap.height=data.height;base.putImageData(data,0,0);paint();
    };
    tool.onchange=()=>{label.hidden=tool.value!=='text';};
    get('[data-clear]').onclick=()=>{remember();masks=[];paint();};
    get('[data-cancel]').onclick=close;
    get('[data-ocr]').onclick=()=>{close();recognize(original);};
    get('[data-save]').onclick=async e=>{
      const button=e.currentTarget;
      button.disabled=true;
      try{
        const blob=await new Promise(resolve=>bitmap.toBlob(resolve,'image/png'));
        const mediaId=await store.saveImageFromFile(blob);
        if(sheet.isConnected){save({mediaId,masks});close();}
      }catch(err){showToast(err.message);button.disabled=false;}
    };
    paint();
  });
}


// --- src\views\noteTools.js ---

const notebookTools = {
  h2:'Раздел',p:'Абзац',check:'Чек-лист',spoiler:'Спойлер',formula:'Формула',table:'Таблица',
  chronology:'Хронологическое дерево · династия',timeline:'Лента времени · даты',
  chain:'Схема · причины и следствия',compare:'Сравнение',columns:'Колонки',
  ul:'Список',ol:'Нумерация',symbol:'Символы',link:'Ссылка на тему',template:'Шаблоны',image:'Фото'
};
const notebookModes = {write:'Написание',read:'Чтение',review:'Повторение',brief:'Выжимка'};

function readNotebookSetting(key, fallback) {
  try {return JSON.parse(localStorage.getItem('focus.notes.'+key)) ?? fallback;} catch {return fallback;}
}
function writeNotebookSetting(key,value) {
  try {localStorage.setItem('focus.notes.'+key,JSON.stringify(value));return true;}
  catch {showToast('Не удалось сохранить на устройстве');return false;}
}
function notebookSettings() {
  const saved=readNotebookSetting('markers',{});
  return {
    markers:noteMarkers.map(([k,label,color])=>[k,String(saved[k]?.label||label),
      /^#[\da-f]{6}$/i.test(saved[k]?.color) ? saved[k].color : color]),
    pins:readNotebookSetting('pins',['timeline','chain']).filter(k=>Object.hasOwn(notebookTools,k))
  };
}
function notebookDialog(title,body,init) {
  openModal((sheet,close)=>{
    sheet.classList.add('notebook-dialog');
    sheet.innerHTML=`<div class="study-heading"><h3>${escapeHtml(title)}</h3><button class="btn btn-soft btn-sm" data-done>Закрыть</button></div>${body}`;
    sheet.querySelector('[data-done]').onclick=close;
    init(sheet,close);
  });
}
function editNotebookSettings(settings,refresh) {
  notebookDialog('Панель и маркеры',`<small>Закрепить на панели</small>
    <div class="nb-row">${Object.entries(notebookTools).map(([k,label])=>`<label class="nb-chip">
      <input type="checkbox" value="${k}" ${settings.pins.includes(k)?'checked':''}> ${label}</label>`).join('')}</div>
    <small>Цвет и назначение маркеров на этом устройстве</small>
    ${settings.markers.map(([k,label,color])=>`<div class="nb-row" data-marker="${k}"><input type="color" value="${color}" aria-label="Цвет">
      <input class="ege-input" style="flex:1" maxlength="36" value="${escapeHtml(label)}" aria-label="Название"></div>`).join('')}
    <button class="btn btn-primary" data-save>Применить</button>`,(sheet,close)=>{
      sheet.querySelector('[data-save]').onclick=()=>{
        const markers={};
        for(const row of sheet.querySelectorAll('[data-marker]')) markers[row.dataset.marker]={
          color:row.firstElementChild.value,label:row.lastElementChild.value.trim()};
        writeNotebookSetting('markers',markers);
        writeNotebookSetting('pins',[...sheet.querySelectorAll('input:checked')].map(x=>x.value));
        close();refresh();
      };
    });
}
function noteCollection(subject,topic,settings,go) {
  const list=[];
  const template=document.createElement('template');
  for(const t of subject.topics.filter(t=>t.id===topic.id || (topic.module && t.module===topic.module))) {
    store.getTopicNote(t.id)?.blocks.forEach((b,index)=>{
      const add=(key,title,context)=>list.push({t,index,key,title,context});
      for(const comment of b.comments || []) add('comments',comment.text,comment.quote);
      if(b.type==='chronology') for(const node of b.nodes) {
        if(node.dates) add('blue',node.dates,node.name);
      }
      const html=[b.html,...(b.rows||[]).flat().map(c=>c.html)].join(' ');
      if (html.includes('inline-marker-')) {
        template.innerHTML=html;
        const context=noteText(html);
        for(const [k] of settings.markers) {
          for(const span of template.content.querySelectorAll('.inline-marker-'+k)) {
            if(span.textContent.trim()) add(k,span.textContent,context);
          }
        }
      }
      if(b.type==='timeline') for(const [date,event] of b.rows) {
        if(noteText(date.html)) add('blue',noteText(date.html),noteText(event.html));
      }
    });
  }
  notebookDialog('Подборка по модулю',`<small>${escapeHtml(topic.module || topic.title)} · переход к исходному абзацу по нажатию</small>
    <select class="ege-input" aria-label="Категория"><option value="">Все выделения и заметки</option>
    ${[...settings.markers,['comments','На полях']].map(([k,label])=>`<option value="${k}">${escapeHtml(label)} · ${list.filter(r=>r.key===k).length}</option>`).join('')}</select>
    <div class="study-list"></div>`,(sheet,close)=>{
      const select=sheet.querySelector('select'),box=sheet.querySelector('.study-list');
      select.onchange=()=>{
        const matches=list.filter(r=>!select.value||r.key===select.value);
        if(select.value==='blue') matches.sort((a,b)=>timelineKey(a.title)-timelineKey(b.title));
        box.textContent=matches.length?'':'Выделите фрагмент маркером или оставьте заметку на полях.';
        for(const row of matches) {
          const btn=document.createElement('button');btn.className='note-result';
          btn.innerHTML=`<small>${escapeHtml(row.t.title)}</small><b>${escapeHtml(row.title)}</b><span>${escapeHtml(row.context)}</span>`;
          btn.onclick=()=>{close();go(row.t,row.index);};box.append(btn);
        }
      };
      select.onchange();
    });
}
function noteTemplates(blocks,insert) {
  const key='templates.'+store.mode;
  const templates=readNotebookSetting(key,[]);
  const preset=['Период правления','Внутренняя политика','Внешняя политика','Итоги'].flatMap(title=>
    [{type:'h2',html:title},{type:'p',html:''}]);
  notebookDialog('Шаблоны',`<button class="btn btn-soft-blue" data-template="-1">Правление исторической личности</button>
    ${templates.map((t,i)=>`<div class="nb-row"><button class="btn btn-soft" data-template="${i}">${escapeHtml(t.name)}</button>
    <button class="btn btn-soft btn-sm" data-remove="${i}">Удалить</button></div>`).join('')}
    <small>Сохранить структуру этого конспекта на устройстве. Заголовки разделов и шапки таблиц останутся, ответы и изображения будут исключены.</small>
    <input class="ege-input" maxlength="64" placeholder="Название шаблона"><button class="btn btn-primary" data-save>Сохранить шаблон</button>`,(sheet,close)=>{
    for(const button of sheet.querySelectorAll('[data-template]')) button.onclick=()=>{
      const rows=templates[button.dataset.template]?.blocks || preset;
      close();insert(structuredClone(rows).map(b=>({...b,id:uid('blk')})));
    };
    for(const button of sheet.querySelectorAll('[data-remove]')) button.onclick=()=>{
      templates.splice(+button.dataset.remove,1);writeNotebookSetting(key,templates);close();noteTemplates(blocks,insert);
    };
    sheet.querySelector('[data-save]').onclick=()=>{
      const name=sheet.querySelector('input').value.trim();
      if(!name) return showToast('Введите название');
      const structure=blocks.filter(b=>!['image','h1'].includes(b.type)).map(b=>{
        const {type,highlight,label,title,hasHeader,firstColAccent,list,indent}=b;
        return {type,highlight,label,title,hasHeader,firstColAccent,list,indent,
          nodes:b.nodes?.map(({parent})=>({parent,name:'Новая запись',dates:'',period:''})),
          html:type==='h2'?escapeHtml(noteText(b.html)):'',
          rows:b.rows?.map((row,r)=>row.map(c=>({html:hasHeader && !r?escapeHtml(noteText(c.html)):'',level:c.level})))};
      });
      if(!structure.length) return showToast('Добавьте разделы или абзацы');
      templates.push({name,blocks:structure});
      if(writeNotebookSetting(key,templates)){close();showToast('Шаблон сохранён');}
    };
  });
}
function createStudyBlock(type) {
  if(type==='compare') return noteGrid('table',[['Критерий','Понятие А','Понятие Б'],['Признаки','',''],['Пример','','']]);
  if(type==='columns') return noteGrid(type,[['','']]);
  if(type==='timeline') return noteGrid(type,[['',''],['','']]);
  if(type==='chain') return {...noteGrid(type,[[''],['']]),rows:[[{html:'',level:0}],[{html:'',level:1}]]};
  if(['ul','ol'].includes(type)) return {id:uid('blk'),type:'p',list:type,indent:0,html:''};
}
function renderStudyBlock(b,mode,hiddenColumn) {
  const write=mode==='write',timeline=b.type==='timeline',chain=b.type==='chain';
  const action=(key,label,i=0)=>`<button class="nb-chip" data-grid="${key}" data-row="${i}">${label}</button>`;
  return `<div class="note-block nb-grid nb-${b.type}" data-btype="${b.type}">
    <div class="nb-row"><b>${timeline?'Лента времени':chain?'Причины и следствия':'Колонки'}</b>
      ${write ? (timeline ? action('sort','По дате') : '') + (b.type==='columns' ?
      action('columns',b.rows[0].length===2?'+ Колонка':'− Колонка') : action('add','+ '+(timeline?'Событие':'Звено'),b.rows.length-1)) +
      `<button data-del-block="${b.id}" aria-label="Удалить блок">×</button>`:''}
      ${timeline && mode==='review' ? action('alternate',hiddenColumn===1?'Скрыть даты':'Скрыть события'):''}</div>
    ${b.rows.map((row,i)=>`<div class="nb-grid-row" style="--level:${row[0].level||0}">
      ${chain?`<span class="nb-arrow">${i?'↳':'●'}</span>`:''}
      ${row.map((cell,c)=>`<div class="cell-editable ${mode==='review' && timeline && c===(hiddenColumn??0)?'nb-conceal':''}"
        contenteditable="true" data-tbid="${b.id}" data-r="${i}" data-c="${c}" data-placeholder="${timeline?(c?'Событие':'Дата'):chain?(i?'Следствие':'Причина'):'Текст'}">${cell.html}</div>`).join('')}
      ${write && b.type!=='columns'?`<div class="nb-row">${chain?action('up','↑',i)+action('down','↓',i)+action('out','←',i)+action('in','→',i)+action('branch','+ Ветвь',i):''}
        ${action('delete','×',i)}</div>`:''}</div>`).join('')}</div>`;
}
function updateStudyBlock(b,action,i) {
  const rows=b.rows;
  const level=n=>rows[n]?.[0].level||0;
  if(action==='sort') rows.sort((a,b)=>timelineKey(noteText(a[0].html))-timelineKey(noteText(b[0].html)));
  if(action==='columns') {
    if(rows[0].length===2) rows[0].push({html:''});
    else if (!noteText(rows[0][2].html) || confirm('Удалить содержимое третьей колонки?')) rows[0].pop();
  }
  if(action==='add'||action==='branch') rows.splice(i+1,0,b.type==='timeline'?[{html:''},{html:''}]:
    [{html:'',level:Math.min(6,level(i)+Number(action==='branch'))}]);
  if(action==='delete' && rows.length>1) rows.splice(i,1);
  if(action==='up' && i>0) rows.splice(i-1,0,...rows.splice(i,1));
  if(action==='down' && i<rows.length-1) rows.splice(i+1,0,...rows.splice(i,1));
  if(action==='in'||action==='out') rows[i][0].level=level(i)+(action==='in'?1:-1);
  if(b.type==='chain') rows.forEach(([c],n)=>{c.level=n?Math.max(0,Math.min(6,level(n-1)+1,level(n))):0;});
}
function notebookScratch(mount,topic,insert) {
  const key='scratch.'+store.mode+'.'+topic.id;
  const panel=document.createElement('aside');
  panel.className='nb-scratch';
  panel.innerHTML=`<div class="study-heading"><b>Черновик</b><button class="nb-chip" data-close>Закрыть</button></div>
    <textarea class="ege-input" rows="6" placeholder="Сохраняется на этом устройстве"></textarea>
    <button class="btn btn-soft-blue btn-sm" data-add>Вставить в конспект</button>`;
  const text=panel.querySelector('textarea');
  text.value=readNotebookSetting(key,'');
  text.oninput=()=>writeNotebookSetting(key,text.value);
  panel.querySelector('[data-close]').onclick=()=>panel.remove();
  panel.querySelector('[data-add]').onclick=()=>{
    if(text.value.trim()) insert([{type:'p',id:uid('blk'),html:escapeHtml(text.value).replace(/\n/g,'<br>')}]);
  };
  mount.append(panel);text.focus();
}


// --- src\views\chronology.js ---




const treeButton=(action,label,index=0,title=label)=>
  `<button type="button" class="nb-chip" data-tree="${action}" data-node="${index}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">${label}</button>`;
function renderChronology(b,mode,hideNames=false) {
  const write=mode==='write',review=mode==='review';
  const {points,children,width}=layoutChronology(b.nodes);
  const pct=x=>(x*100/width)+'%';
  const periods=new Map();
  const wires=[],labels=[];
  for(const p of points) {
    const {name,dates,period}=b.nodes[p.i];
    const y=2*p.y+1;
    const left=pct(p.x), mid=pct(p.x+.5);
    const family=children[p.i];
    if(family.length) {
      const first=points[family[0]].x+.5, last=points[family.at(-1)].x+.5;
      wires.push(`<div class="ct-wire" aria-hidden="true" style="grid-row:${y+1}">
        <i class="ct-stem" style="left:${mid}"></i>
        <i class="ct-cross" style="left:${pct(first)};width:${pct(last-first)}"></i>
        ${family.map(j=>`<i class="ct-end" style="left:${pct(points[j].x+.5)}"></i>`).join('')}</div>`);
    }
    const group=period && periods.get(period);
    if(period) {
      if(!group) periods.set(period,new Map());
      const levels=periods.get(period);
      if(!levels.has(y)) levels.set(y,[]);
      levels.get(y).push(p.x);
    }
    const text=(s,hide,cls)=>`<span class="${cls}${review && hide?' nb-conceal':''}">${escapeHtml(s)}</span>`;
    labels.push(`<div class="ct-item" data-position="${p.i}" style="grid-row:${y};margin-left:${left};width:${pct(1)}">
      <div class="ct-label" ${write?`data-tree="edit" data-node="${p.i}" role="button" tabindex="0" title="Изменить запись и связи"`:''}>
        ${text(name||'Без названия',hideNames,'ct-name')}
        ${dates?text(dates,!hideNames,'ct-dates'):''}
        ${period && !group?`<span class="ct-period">${escapeHtml(period)}</span>`:''}
      </div>
      ${write?treeButton('add','+',p.i,'Добавить ветвь от «'+name+'»'):''}
    </div>`);
  }
  // Follow the outline of each period instead of enclosing unrelated names.
  const frames=[];
  for(const levels of periods.values()) {
    const bands=new Map();
    for(const [y,xs] of levels) {
      const row=[];
      for(const x of xs.sort((a,b)=>a-b)) {
        if(row.length && row.at(-1).right===x) row.at(-1).right=x+1;
        else row.push({left:x,right:x+1});
      }
      bands.set(y,row);
      for(const {left,right} of row) frames.push(`<div class="ct-frame" aria-hidden="true"
        style="grid-row:${y};margin-left:${pct(left)};width:${pct(right-left)}"></div>`);
    }
    for(const [y,row] of bands) for(const band of row) for(const prev of bands.get(y-2)||[]) {
      const left=Math.max(prev.left,band.left),right=Math.min(prev.right,band.right);
      if(right>left) frames.push(`<div class="ct-join" aria-hidden="true" style="grid-row:${y-1};margin-left:${pct(left)};width:${pct(right-left)}"></div>`);
    }
  }
  return `<div class="note-block ct-block" data-btype="chronology">
    <div class="nb-row ct-heading"><strong>${escapeHtml(b.title)}</strong>
      <button type="button" class="nb-chip" data-tree="fit" hidden>Вместить</button>
      ${write?treeButton('title','Название')+`<button data-del-block="${b.id}" aria-label="Удалить дерево">×</button>`:''}
      ${review?treeButton('switch',hideNames?'Скрыть даты':'Скрыть имена'):''}
    </div>
    ${write?'<small class="ct-help">Нажмите на запись, чтобы изменить её. Кнопка + продолжает линию или создаёт ещё одну ветвь.</small>':''}
    <div class="ct-scroll"><div class="ct-map" style="--columns:${width}">
      ${frames.join('')}${wires.join('')}${labels.join('')}
    </div></div>
  </div>`;
}
function watchChronologySize(viewport,fit) {
  const map=viewport.firstElementChild;
  const button=viewport.parentElement.querySelector('[data-tree=fit]');
  const width=Number(map.style.getPropertyValue('--columns'))*190;
  button.hidden=viewport.clientWidth>=width;
  button.textContent=fit?'100%':'Вместить';
  map.style.zoom=fit && viewport.clientWidth?Math.min(1,viewport.clientWidth/width):1;
}

function treeInput(key,label,value='',hint='',extra='') {
  return `<label>${label}<input class="ege-input" name="${key}" value="${escapeHtml(value)}"
    placeholder="${escapeHtml(hint)}" ${extra}></label>`;
}

function treeForm(title,body,save) {
  notebookDialog(title,`<form class="ct-form">${body}
    <div role="status"></div><button class="btn btn-primary" type="submit">Сохранить</button>
    </form>`,(sheet,close)=>{
    const form=sheet.querySelector('form');
    function submit(action) {
      try {
        save(action,Object.fromEntries(new FormData(form)));
        close();
      } catch(e) { form.querySelector('[role=status]').textContent=e.message; }
    }
    form.onsubmit=e=>{e.preventDefault();submit('save');};
    form.querySelectorAll('[data-tree]').forEach(btn=>btn.onclick=()=>submit(btn.dataset.tree));
    form.querySelector('input[name=name],input[name=title]')?.focus();
  });
}
function startChronology(insert) {
  treeForm('Хронологическое дерево',`
    <button type="button" class="btn btn-soft-blue" data-tree="example">Вставить пример с князьями · 1276–1613</button>
    <small>Или начните свою схему с первой записи.</small>
    ${treeInput('name','Имя или событие','','Даниил Александрович','required')}
    ${treeInput('dates','Дата или период','','1276–1303')}
    ${treeInput('title','Название схемы','','Хронологическое дерево')}`,
    (action,values)=>{
      const block=action==='example'?chronologyExample():normalizeChronology({
        title:values.title.trim(),nodes:[{name:values.name,dates:values.dates,parent:null}]
      });
      if(!block) throw Error('Введите имя или событие.');
      insert([block]);
    });
}
function openChronologyNode(b,action,i,done) {
  if(action==='title') {
    treeForm('Название схемы',treeInput('title','Название',b.title,'','required'),(_,values)=>{
      b.title=values.title.trim()||'Хронологическое дерево';done();
    });
    return;
  }
  const n=b.nodes[i],editing=action==='edit';
  const current=editing?n:{};
  const below=chronologyDescendants(b.nodes,i);
  const options=b.nodes.map((item,k)=>below.has(k)?'':`<option value="${k}" ${n.parent===k?'selected':''}>
    ${escapeHtml(item.name+' '+item.dates)}</option>`).join('');
  const siblings=b.nodes.map((item,k)=>item.parent===n.parent?k:-1).filter(k=>k>=0);
  const periods=[...new Set(b.nodes.map(item=>item.period).filter(Boolean))];
  const title=editing?'Изменить запись':action==='above'?'Вставить предшественника':'Продолжить ветвь';
  treeForm(title,`
    ${editing?'':`<small>${action==='above'?'Перед':'После'} «${escapeHtml(n.name)}»</small>`}
    ${treeInput('name','Имя или событие',current.name,'Название','required')}
    ${treeInput('dates','Дата или период',current.dates,'Например, 1389–1425')}
    ${editing && n.parent!==null?`<label>Стрелка от<select class="ege-input" name="parent">${options}</select></label>`:''}
    ${treeInput('period','Общая рамка',current.period,'Название периода','list="ct-periods"')}
    <datalist id="ct-periods">${periods.map(s=>`<option value="${escapeHtml(s)}"></option>`).join('')}</datalist>
    <small>Одинаковое название объединяет записи в одну рамку.</small>
    ${editing?`<div class="nb-row">
      ${treeButton('above','Вставить перед')}
      ${i!==siblings[0]?treeButton('left','← Влево'):''}
      ${i!==siblings.at(-1)?treeButton('right','Вправо →'):''}
      ${i!==0 || b.nodes.filter(item=>item.parent===0).length===1?treeButton('delete','Удалить запись'):''}
    </div>`:''}`,(op,values)=>{
      if(op==='above') {
        queueMicrotask(()=>openChronologyNode(b,'above',i,done));
        return;
      }
      if(values.parent!==undefined)values.parent=Number(values.parent);
      const change=editChronology(b.nodes,op==='save'?action:op,i,values);
      b.nodes=change.nodes;
      done(change.selected);
    });
}


// --- src\views\editor.js ---













const PARAGRAPH_HIGHLIGHTS = [
  { key: '', label: 'Обычный', badge: '', dot: '#D1D1D6' },
  { key: 'amber', label: 'Определение', badge: 'Определение', dot: '#F59E0B' },
  { key: 'blue', label: 'Правило / Формула', badge: 'Правило', dot: '#007AFF' },
  { key: 'rose', label: 'Важно / Ловушка', badge: 'Важно', dot: '#FF3B30' },
  { key: 'green', label: 'Пример / Аргумент', badge: 'Пример', dot: '#34C759' },
  { key: 'gray', label: 'Врезка', badge: 'Заметка', dot: '#8E8E93' }
];

const FORMULA_SNIPPETS = [
  { label: 'Дробь', tex: '\\frac{a}{b}' },
  { label: 'Корень', tex: '\\sqrt{x}' },
  { label: 'Степень', tex: 'x^{2}' },
  { label: 'Система', tex: '\\begin{cases} x + y = 1 \\\\ x - y = 0 \\end{cases}' },
  { label: 'Триг / π', tex: '\\pm\\frac{\\pi}{3} + 2\\pi k, \\; k \\in \\mathbb{Z}' },
  { label: 'Логарифм', tex: '\\log_{2}(x + 1) \\ge 3' }
];
function renderTopicNotesEditor(mount, subject, topic, nav, noteIndex) {
  let note = store.getTopicNote(topic.id);
  let activeBlockId = note?.blocks?.at(-1)?.id || null;
  let activeCellCoords = null;
  let editingFormulaId = null;

  const copyAiNotePrompt = () => {
    const promptText = buildAiNotePrompt(subject, topic);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('Промпт ИИ для конспекта скопирован');
      }).catch(() => openPromptReadonlyModal('Промпт ИИ для конспекта', promptText));
    } else {
      openPromptReadonlyModal('Промпт ИИ для конспекта', promptText);
    }
  };

  const openPasteAiNote = (appendDefault = false) => {
    openPasteAiNoteModal(subject, topic, appendDefault);
  };

  if (!note) {
    mount.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.pen}
        </div>
        <div style="font-size:17px; font-weight:650;">Чистый конспект по теме</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Тема «${escapeHtml(topic.title)}» пока пуста. Начните вручную (с таблицами, спойлерами, картинками и формулами) или сгенерируйте конспект по тексту учебника через ИИ.
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
          <button class="btn btn-primary btn-sm" id="btn-init-note">Начать конспект</button>
          <button class="btn btn-soft btn-sm" id="empty-note-search">Поиск в конспектах</button>
          <button class="btn btn-soft-blue btn-sm" id="empty-assistant">✦ Создать с ИИ</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-ai-note-prompt">Промпт для ИИ</button>
          <button class="btn btn-soft btn-sm" id="btn-ai-note-paste">+ Вставить код конспекта</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelector('#btn-init-note').onclick = () => {
      store.ensureTopicNote(topic.id, topic.title);
      renderTopicNotesEditor(mount, subject, topic, nav);
    };
    mount.querySelector('#empty-assistant').onclick = () => openNoteAssistant({subject,topic,empty:true,
      apply:result=>store.saveTopicNoteBlocks(topic.id,result,false)});
    mount.querySelector('#empty-note-search').onclick = () => openNoteSearch(nav);
    mount.querySelector('#btn-ai-note-prompt').onclick = copyAiNotePrompt;
    mount.querySelector('#btn-ai-note-paste').onclick = () => openPasteAiNote(false);
    return;
  }


  let blocks=structuredClone(note.blocks);
  const history=noteHistory(blocks);
  const folded=new Set(), revealed=new Set(), hiddenColumns=new Map();
  const fittedTrees=new Set();
  const treeSizes=new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(!target.isConnected) continue;
      const b=blocks[+target.closest('.nb-block').dataset.index];
      if(b) watchChronologySize(target,fittedTrees.has(b.id));
    }
  });
  let mode='write', settings=notebookSettings(), savedRange=null, dragIndex=-1;
  let outline=false, reference=null, slash=null;
  const get=s=>mount.querySelector(s);
  const active=()=>blocks.find(b=>b.id===activeBlockId);
  const index=()=>blocks.findIndex(b=>b.id===activeBlockId);
  const canvas=()=>get('#editor-canvas');
  const writing=()=>mode==='write';
  const fields='.cell-editable,.note-editable[data-field="html"]';
  const scratchPanel=()=>get('.nb-scratch');
  const button=(key,label,title=label)=>`<button type="button" class="tool-btn" data-tool="${key}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">${label}</button>`;
  const markers=()=>settings.markers.map(([k,label,color])=>button('mark-'+k,
    `<span class="callout-dot" style="background:${color}"></span>`,label)).join('');
  const formatting=()=>button('bold','<b>B</b>','Жирный')+button('italic','<i>I</i>','Курсив')+
    button('underline','<u>U</u>','Подчеркнуть')+button('erase','T×','Очистить форматирование')+markers();
  const selectionTools=()=>button('assistant','✦ ИИ')+button('gap','Пропуск')+button('comment','На поля')+formatting();

  function updateHistory() {
    for(const k of ['undo','redo']) {
      const btn=get('[data-tool="'+k+'"]');
      if(btn) btn.disabled=!history.can(k==='redo');
    }
  }
  function persistSilent(key) {
    history.record(blocks,key);
    store.saveTopicNoteBlocks(topic.id,blocks,true);
    updateHistory();
  }
  function commit(focus) {
    persistSilent();
    redraw(focus);
  }
  function undo(redo=false) {
    const next=history.step(redo);
    if(!next) return;
    blocks=next;
    if(!active()) activeBlockId=blocks[0]?.id;
    editingFormulaId=null;
    store.saveTopicNoteBlocks(topic.id,blocks,true);
    redraw(activeBlockId);
  }
  function insert(items) {
    syncActiveDomContent();
    const at=index();
    const replace=slash && slash===activeBlockId;
    if(replace) slash=null;
    if(active()?.type==='h2') folded.delete(activeBlockId);
    blocks.splice(at<0?blocks.length:at+Number(!replace),Number(replace),...items);
    activeBlockId=items[0].id;
    commit(activeBlockId);
  }
  async function insertImageFile(file) {
    if(!file?.type.startsWith('image/')) return;
    try {
      const mediaId=await store.saveImageFromFile(file);
      if(mount.isConnected && writing()) insert([{id:uid('imgb'),type:'image',mediaId,caption:''}]);
    } catch(e) {showToast(e.message);}
  }

  function toolbar() {
    if(!writing()) return '<div class="editor-toolbar" hidden></div>';
    return `<div class="editor-toolbar" role="group" aria-label="Инструменты конспекта">
      <div class="toolbar-row">
        ${button('insert','＋ Вставить','Вставить блок или команду /')}${button('undo','↶','Отменить')}${button('redo','↷','Повторить действие')}
        ${button('assistant','✦ ИИ')}${settings.pins.map(k=>button(k,notebookTools[k].split(' · ')[0],notebookTools[k])).join('')}
        <span class="tool-divider"></span>${formatting()}${button('gap','Пропуск')}${button('comment','На поля')}
      </div>
      <div class="toolbar-row">
        ${button('outline','План')}${button('search','Поиск')}${button('collection','Подборка')}
        <span class="tool-divider"></span>
        ${PARAGRAPH_HIGHLIGHTS.map(hl=>button('hl-'+hl.key,`<span class="callout-dot" style="background:${hl.dot}"></span><span class="toolbar-full-label">${hl.label.split(' / ')[0]}</span><span class="rail-label">${hl.label.split(' / ')[0]}</span>`,hl.label)).join('')}
        ${button('settings','⚙','Настроить панель и маркеры')}
      </div>
      <input type="file" id="note-img-input" accept="image/*" hidden>
    </div>`;
  }

  function sectionLayout() {
    let collapsed=false;
    const counters=[];
    return blocks.map((b,i)=>{
      const heading=['h1','h2'].includes(b.type);
      if(heading) collapsed=false;
      const hidden=collapsed || (mode==='brief' && !heading && !b.highlight && b.type!=='formula' &&
        !/inline-marker-|note-gap/.test(JSON.stringify(b)));
      if(b.type==='h2') collapsed=folded.has(b.id);
      const depth=b.indent||0;
      counters.length=b.list?depth+1:0;
      if(b.list) counters[depth]=b.list==='ol'?(counters[depth]||0)+1:0;
      const bullet=b.list==='ol'?counters[depth]+'.':'•';
      return {b,i,hidden,collapsed,bullet};
    });
  }

  function renderSection({b,i,hidden,collapsed,bullet}) {
    const view=b.type==='spoiler' && !writing()?{...b,open:revealed.has(b.id)}:b;
    const content=b.type==='chronology' ? renderChronology(b,mode,hiddenColumns.get(b.id)) :
      ['timeline','chain','columns'].includes(b.type) ? renderStudyBlock(b,mode,hiddenColumns.get(b.id)) :
      renderBlockHtml(view,editingFormulaId);
    return `<section class="nb-block${b.list?' nb-list':''}" data-index="${i}" ${hidden?'hidden':''} style="--indent:${b.indent||0}">
        ${writing()?`<button class="nb-handle" draggable="true" data-move title="Переместить блок" aria-label="Переместить блок">⠿</button>`:''}
        ${b.type==='h2'?`<button class="nb-fold" aria-expanded="${!collapsed}" data-fold title="Свернуть или раскрыть раздел">${collapsed?'▸':'▾'}</button>`:''}
        ${b.list?`<span class="nb-bullet">${bullet}</span>`:''}
        ${content}
        ${(b.comments||[]).map((c,n)=>`<aside class="nb-comment"><small>${escapeHtml(c.quote)}</small>${escapeHtml(c.text)}
          ${writing()?`<button data-comment="${n}" aria-label="Удалить заметку">×</button>`:''}</aside>`).join('')}
      </section>`;
  }

  const blockCount=()=>blocks.length+' блоков · / для вставки';

  function redraw(focusBlockId=null) {
    treeSizes.disconnect();
    const scroll=[...mount.querySelectorAll('.editor-toolbar,.toolbar-row')].map(x=>[x.scrollLeft,x.scrollTop]);
    const draft=scratchPanel();
    const ref=get('.nb-source');
    savedRange=null;slash=null;activeCellCoords=null;
    const side=writing() && store.sideNoteTools;
    mount.innerHTML=`<div class="nb-header">
      <div class="nb-modes">${Object.entries(notebookModes).map(([k,label])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${label}</button>`).join('')}</div>
      <div class="nb-row">${writing()?button('copy','Промпт ИИ')+button('paste','+ Код ИИ')+button('scratch','Черновик')+button('source','Источник'):
        button('outline','План')+button('collection','Подборка')+button('search','Поиск')}${button('print','PDF')}</div>
      </div>
      <div class="nb-work${outline?' with-outline':''}${reference?' with-source':''}">
        ${outline?'<aside class="nb-outline"></aside>':''}
        ${reference?'<div class="nb-source"></div>':''}
        <div class="editor-shell ${side?'editor-side':''} nb-${mode}" id="editor-paste-zone" style="${settings.markers.map(([k,,color])=>'--mark-'+k+':'+color).join(';')}">
          ${toolbar()}
          <div class="editor-blocks" id="editor-canvas">${sectionLayout().map(renderSection).join('')}</div>
          <div class="editor-footer">${writing()?`<span>${blockCount()}</span><button id="btn-clear-note">Очистить конспект темы</button>`:
            mode==='review'?'Нажмите на пропуск, чтобы открыть ответ.':''}</div>
        </div>
      </div>
      <div class="nb-float" hidden>${selectionTools()}</div><div class="nb-menu" hidden></div>`;
    if(draft && writing()) mount.append(draft);
    if(reference && get('.nb-source')) get('.nb-source').replaceWith(ref||reference);
    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelectorAll('.editor-toolbar,.toolbar-row').forEach((el,i)=>{if(scroll[i]) el.scrollTo(...scroll[i]);});
    updateHistory();
    decorate();
    bindEditorEvents(focusBlockId);
  }


  function decorate() {
    canvas().querySelectorAll('.ct-scroll').forEach(el=>treeSizes.observe(el));
    if(!writing()) {
      canvas().querySelectorAll('[contenteditable]').forEach(x=>x.contentEditable='false');
      canvas().querySelectorAll('[data-edit-formula]').forEach(x=>x.removeAttribute('data-edit-formula'));
      const walker=document.createTreeWalker(canvas(),NodeFilter.SHOW_TEXT);
      const links=[];
      while(walker.nextNode()) if(walker.currentNode.data.includes('[[')) links.push(walker.currentNode);
      for(const node of links) {
        const parts=node.data.split(/(\[\[[^\]]+\]\])/g);
        node.replaceWith(...parts.map(str=>{
          if(!str.startsWith('[[')) return str;
          const link=document.createElement('button');link.className='nb-link';
          link.dataset.topic=str.slice(2,-2);link.textContent=link.dataset.topic;return link;
        }));
      }
    }
    for(const wrap of canvas().children) {
      const b=blocks[+wrap.dataset.index];
      if(b.type==='image') {
        if(writing()) wrap.querySelector('figure').insertAdjacentHTML('beforeend',button('annotate','Разметка и распознавание'));
        if(mode==='review') for(const [x,y,w,h] of b.masks||[]) {
          const mask=document.createElement('button');
          mask.className='nb-mask';mask.textContent='?';mask.title='Открыть ответ';
          mask.style.cssText=`left:${100*x}%;top:${100*y}%;width:${100*w}%;height:${100*h}%`;
          wrap.querySelector('figure>div').append(mask);
        }
      }
      if(b.type==='table' && mode==='review') {
        const cells=wrap.querySelectorAll('.cell-editable');
        const bar=document.createElement('div');bar.className='nb-row';
        b.rows[0].forEach((cell,c)=>{
          const btn=document.createElement('button');btn.className='nb-chip';
          btn.textContent='Скрыть '+(b.hasHeader && noteText(cell.html) || 'столбец '+(c+1));
          btn.onclick=()=>{
            const hide=btn.getAttribute('aria-pressed')!=='true';
            btn.setAttribute('aria-pressed',String(hide));
            btn.textContent=(hide?'Показать ':'Скрыть ')+(b.hasHeader && noteText(cell.html) || 'столбец '+(c+1));
            for(const x of cells) if(+x.dataset.c===c && (!b.hasHeader||+x.dataset.r)) {
              x.classList.toggle('nb-conceal',hide);x.classList.remove('nb-shown');
            }
          };bar.append(btn);
        });
        wrap.querySelector('.adv-table-card').prepend(bar);
      }
    }
    if(mode==='review') for(const x of canvas().querySelectorAll('.note-gap,.nb-conceal')){
      x.tabIndex=0;
      x.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();x.click();}};
    }
    updateOutline();
  }
  function updateOutline() {
    const box=get('.nb-outline');
    if(!box) return;
    box.innerHTML=`<div class="study-heading"><b>План</b>${button('outline','×','Закрыть план')}</div>`+
      blocks.map((b,i)=>['h1','h2'].includes(b.type)?`<button data-jump="${i}">${escapeHtml(noteText(b.html)||'Без названия')}</button>`:'').join('');
    highlightHeading();
  }
  function highlightHeading(){
    const box=get('.nb-outline');
    if(!box) return;
    const items=[...box.querySelectorAll('[data-jump]')];
    const current=items.filter(x=>canvas().children[x.dataset.jump].getBoundingClientRect().top<200).at(-1)||items[0];
    for(const x of items) x.classList.toggle('current',x===current);
  }
  function go(t,i=0) {
    if(!t) return showToast('Тема не найдена в этом предмете');
    if(t.id===topic.id) return jumpToBlock(i);
    store.setActiveTopic(subject.id,t.id,true);
    nav.openSubject(subject.id,'notes',{noteIndex:i});
  }
  function jumpToBlock(i) {
    if(!blocks[i]) return;
    activeBlockId=blocks[i].id;
    const parent=blocks.slice(0,i).reverse().find(b=>['h1','h2'].includes(b.type));
    folded.delete(parent?.id);
    if(mode==='brief') mode='read';
    if(blocks[i].type==='spoiler' && mode!=='review') {
      if(writing()) blocks[i].open=true;
      else revealed.add(blocks[i].id);
    }
    redraw();
    requestAnimationFrame(()=>{
      if(!mount.isConnected) return;
      const el=canvas().children[i];
      if(!el)return;
      const offset=mount.closest('#view-root').querySelector('.ios-topbar').offsetHeight+
        (get('.editor-side')?0:get('.editor-toolbar').offsetHeight)+12;
      window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'});
      el.classList.add('note-hit');setTimeout(()=>el.classList.remove('note-hit'),1700);
    });
  }

  function rangeField(r) {
    const node=r?.commonAncestorContainer;
    const el=(node?.nodeType===1?node:node?.parentElement)?.closest(fields);
    return el && canvas().contains(el)?el:null;
  }
  function rememberSelection() {
    if(!mount.isConnected || !writing()) return;
    const sel=getSelection(), bar=get('.nb-float');
    const r=sel.rangeCount && sel.getRangeAt(0);
    if(!r || !rangeField(r)) {bar.hidden=true;return;}
    savedRange=r.cloneRange();
    bar.hidden=r.collapsed || !r.toString().trim();
    if(!bar.hidden) position(bar,r.getBoundingClientRect());
  }
  function position(el,rect) {
    const vp=window.visualViewport;
    const top=(vp?.offsetTop||0)+6;
    el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,rect.left))+'px';
    const bottom=top+(vp?.height||innerHeight)-12;
    const below=rect.bottom+6;
    const above=rect.top-el.offsetHeight-9;
    el.style.top=Math.max(top,Math.min(bottom-el.offsetHeight,above>=top?above:below))+'px';
  }
  function restoreRange(range=savedRange) {
    const field=rangeField(range);
    if(!field) return false;
    field.focus({preventScroll:true});
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    return true;
  }
  function format(key) {
    const r=savedRange,field=rangeField(r);
    if(!field || (r.collapsed && !['bold','italic','underline'].includes(key))) return showToast('Выделите текст в одном абзаце или ячейке');
    restoreRange(r);
    if(['bold','italic','underline'].includes(key)) document.execCommand(key);
    else {
      const wrapper=document.createElement('span');
      wrapper.className=key==='gap'?'note-gap':'inline-marker-'+key.slice(5);
      const fragment=r.extractContents();
      wrapper.append(fragment);
      const replacement=key==='erase'?document.createTextNode(wrapper.textContent):wrapper;
      // Split formatting ancestors so that erasing part of a mark really removes its style.
      if(key==='erase' || key.startsWith('mark-')) {
        const end=document.createRange();end.selectNodeContents(field);end.setStart(r.startContainer,r.startOffset);
        const tail=end.extractContents();
        field.append(replacement,tail);
      } else r.insertNode(replacement);
      r.setStartAfter(replacement);r.collapse(true);restoreRange(r);
    }
    syncActiveDomContent();persistSilent();get('.nb-float').hidden=true;
  }
  function assistant(image) {
    const range=!image && savedRange?.cloneRange();
    const selected=range && rangeField(range) && !range.collapsed;
    const target=selected?blocks[+rangeField(range).closest('.nb-block').dataset.index]:active();
    const source=image?'':selected?range.toString():blocks.map(blockText).filter(Boolean).join('\n\n');
    openNoteAssistant({subject,topic,image,source,canReplace:!!selected,apply(items,replace) {
      if(!mount.isConnected || !blocks.includes(target)) throw Error('Откройте конспект заново.');
      activeBlockId=target.id;
      if(replace) {
        const field=rangeField(range);
        if(!field) throw Error('Выделение изменилось. Вставьте результат ниже.');
        if(items.length===1 && items[0].type==='p') {
          range.deleteContents();range.insertNode(range.createContextualFragment(items[0].html));
          syncActiveDomContent();commit(target.id);return;
        }
        if(!['p','h2'].includes(target.type)) throw Error('Для нескольких блоков выберите «Вставить ниже».');
        const before=document.createRange(),after=document.createRange(),tmp=document.createElement('div');
        before.selectNodeContents(field);after.selectNodeContents(field);
        before.setEnd(range.startContainer,range.startOffset);after.setStart(range.endContainer,range.endOffset);
        const html=r=>{tmp.replaceChildren(r.cloneContents());return tmp.innerHTML;};
        const left=html(before),right=html(after);
        blocks.splice(index(),1,...(noteText(left)||target.comments?.length?[{...target,html:left}]:[]),...items,
          ...(noteText(right)?[{type:'p',id:uid('blk'),html:right}]:[]));
        activeBlockId=items[0].id;commit(activeBlockId);
      } else insert(items);
    }});
  }
  function chooseText(key) {
    const r=savedRange?.cloneRange();
    const symbols='→ ← ↔ ⇒ ⇔ ↑ ↓ ≠ ≈ ≥ ≤ ± × ÷ √ ∞ ∈ ∉ ⊂ ∩ ∪ Δ π α β γ ° ² ³ ½ №'.split(' ');
    const choices=key==='link'?subject.topics.map(t=>t.title):symbols;
    notebookDialog(key==='link'?'Ссылка на тему':'Символы',`<div class="nb-row">${choices.map((x,i)=>`<button class="nb-chip" data-pick="${i}">${escapeHtml(x)}</button>`).join('')}</div>`,(sheet,close)=>{
      sheet.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
        close();
        const value=choices[btn.dataset.pick],str=key==='link'?'[['+value+']]':value;
        if(!restoreRange(r)) return insert([{id:uid('blk'),type:'p',html:escapeHtml(str)}]);
        document.execCommand('insertText',false,str);syncActiveDomContent();persistSilent();
      });
    });
  }
  function addComment() {
    const b=active(),quote=savedRange?.toString()||blockText(b).slice(0,100);
    notebookDialog('Заметка на полях',`<small>${escapeHtml(quote)}</small><textarea rows="3" class="ege-input" placeholder="Что нужно уточнить?"></textarea>
      <button class="btn btn-primary" data-save>Добавить</button>`,(sheet,close)=>{
        sheet.querySelector('textarea').focus();
        sheet.querySelector('[data-save]').onclick=()=>{
          const text=sheet.querySelector('textarea').value.trim();if(!text) return;
          (b.comments??=[]).push({text,quote});close();commit();
        };
      });
  }


  function sourcePanel() {
    if(reference){reference=null;redraw();return;}
    const input=document.createElement('input');input.type='file';input.accept='image/*,application/pdf';
    input.onchange=()=>{
      const file=input.files[0];if(!file) return;
      reference=document.createElement('aside');reference.className='nb-source';
      const url=URL.createObjectURL(file);
      const media=document.createElement(file.type==='application/pdf'?'iframe':'img');
      media.src=url;media.title=file.name;
      reference.innerHTML=`<div class="study-heading"><b>Источник</b>${button('source','×','Убрать источник')}</div>`;
      reference.append(media);redraw();
      const observer=new MutationObserver(()=>{
        if(!reference?.isConnected || media.parentNode!==reference){URL.revokeObjectURL(url);observer.disconnect();}
      });
      observer.observe(document.getElementById('app'),{childList:true,subtree:true});
    };
    input.click();
  }
  function showInsert(query='') {
    const menu=get('.nb-menu');
    const choices=Object.entries(notebookTools).filter(([,label])=>label.toLowerCase().includes(query.toLowerCase()));
    menu.innerHTML=choices.map(([k,label])=>button(k,label)).join('');
    menu.hidden=!choices.length;
    if(menu.hidden)return;
    menu.firstElementChild.classList.add('current');
    const rect=slash && savedRange?.getBoundingClientRect() || get('[data-tool="insert"]').getBoundingClientRect();
    position(menu,rect);
  }
  function runTool(key) {
    get('.nb-menu').hidden=true;
    if(key==='chronology') return startChronology(insert);
    if(slash && Object.hasOwn(notebookTools,key)) {
      const field=rangeField(savedRange);
      if(field && field.textContent.startsWith('/')) {
        field.replaceChildren();active().html='';placeCaretAtEnd(field);savedRange=getSelection().getRangeAt(0).cloneRange();
      }
    } else slash=null;
    const b=active();
    switch(key) {
      case 'outline':
        if(innerWidth<960) return openNoteSearch(nav,subject,topic,jumpToBlock);
        outline=!outline;redraw();return;
      case 'search':return openNoteSearch(nav);
      case 'collection':return noteCollection(subject,topic,settings,go);
      case 'print':return printNote();
      case 'insert':return showInsert();
      case 'copy':return copyAiNotePrompt();
      case 'paste':return openPasteAiNote(true);
      case 'assistant':return assistant();
      case 'comment':return addComment();
      case 'undo':return undo();
      case 'redo':return undo(true);
      case 'settings':return editNotebookSettings(settings,()=>{settings=notebookSettings();redraw();});
      case 'image':return get('#note-img-input').click();
      case 'source':return sourcePanel();
      case 'scratch':return scratchPanel()?scratchPanel().remove():notebookScratch(mount,topic,insert);
      case 'template':return noteTemplates(blocks,insert);
      case 'symbol':case 'link':slash=null;return chooseText(key);
      case 'annotate':return editNoteImage(canvas().children[index()].querySelector('img'),b,
        data=>{Object.assign(b,data);commit();},assistant);
    }
    if(key.startsWith('hl-')) {
      if(!['p','check','h2'].includes(b?.type)) return showToast('Поставьте курсор в абзац');
      const hl=PARAGRAPH_HIGHLIGHTS.find(h=>h.key===key.slice(3));
      b.highlight=hl.key;b.label=hl.badge;commit(b.id);return;
    }
    if(!Object.hasOwn(notebookTools,key)) return format(key);
    if(['ol','ul'].includes(key) && b?.type==='p' && !slash) {
      b.list=b.list===key?'':key;b.indent=0;commit(b.id);return;
    }
    let item=createStudyBlock(key)||{type:key,id:uid('blk'),html:''};
    if(key==='table') item=createDefaultTableBlock();
    if(key==='spoiler') Object.assign(item,{title:'',open:true});
    if(key==='formula'){item.latex='';editingFormulaId=item.id;}
    insert([item]);
  }

  async function printNote() {
    const copy=canvas().cloneNode(true);
    copy.id='nb-print';copy.classList.add('nb-read');
    copy.style.cssText=get('.editor-shell').style.cssText;
    copy.querySelectorAll('button:not(.nb-link),.adv-table-bar,.nb-grid .nb-row .nb-chip,input,.formula-card [data-insert-tex]').forEach(x=>x.remove());
    copy.querySelectorAll('[contenteditable]').forEach(x=>x.contentEditable='false');
    const urls=[];
    try {
      for(const img of copy.querySelectorAll('img[data-media]')) {
        const blob=await store.getImage(img.dataset.media);
        if(!blob) throw Error('Одно из изображений недоступно.');
        img.src=URL.createObjectURL(blob);urls.push(img.src);
      }
      // Measure before print styles hide the live canvas.
      for(const chart of copy.querySelectorAll('.ct-map')) {
        const live=canvas().querySelector('[data-index="'+chart.closest('.nb-block').dataset.index+'"] .ct-map');
        if(live?.offsetWidth) {
          chart.style.width=live.offsetWidth+'px';
          chart.style.zoom=Math.min(1,670/live.offsetWidth,925/live.offsetHeight);
        }
      }
      document.body.append(copy);
      await Promise.all([...copy.querySelectorAll('img')].map(img=>img.decode()));
      window.print();
    } catch(e) {showToast(e.message);}
    finally {copy.remove();urls.forEach(url=>URL.revokeObjectURL(url));}
  }

  function moveDialog(i) {
    const end=sectionEnd(blocks,i);
    notebookDialog(blocks[i].type==='h2'?'Переместить раздел':'Переместить блок',
      `<div class="nb-row">${i?'<button class="btn btn-soft" data-step="-1">↑ Выше</button>':''}
      ${end<blocks.length?'<button class="btn btn-soft" data-step="1">↓ Ниже</button>':''}</div>
      <small>Или вставить перед блоком</small><div class="study-list">${blocks.map((b,j)=>j>=i && j<=end?'':`<button class="note-result" data-before="${j}">${j+1}. ${escapeHtml(blockText(b).slice(0,70)||notebookTools[b.type]||'Блок')}</button>`).join('')}
      <button class="note-result" data-before="${blocks.length}">В конец</button></div>`,(sheet,close)=>{
        sheet.querySelectorAll('[data-step],[data-before]').forEach(btn=>btn.onclick=()=>{
          let dest=+btn.dataset.before;
          if(btn.dataset.step==='1') dest=sectionEnd(blocks,end);
          if(btn.dataset.step==='-1') {
            dest=i-1;
            if(blocks[i].type==='h2') while(dest>0 && !['h2','h1'].includes(blocks[dest].type)) dest--;
          }
          close();if(moveNoteBlocks(blocks,i,dest)) commit();
        });
      });
  }
  function click(e) {
    const target=e.target;
    const modeBtn=target.closest('[data-mode]');
    if(modeBtn){
      mode=modeBtn.dataset.mode;revealed.clear();hiddenColumns.clear();editingFormulaId=null;
      if(!writing()) reference=null;
      redraw();return;
    }
    const wrap=target.closest('.nb-block'),i=Number(wrap?.dataset.index),b=blocks[i];
    if(b)activeBlockId=b.id;
    const tool=target.closest('[data-tool]');
    if(tool)return runTool(tool.dataset.tool);
    const jump=target.closest('[data-jump]');
    if(jump)return jumpToBlock(+jump.dataset.jump);
    if(!b)return;
    const fold=target.closest('[data-fold]');
    if(fold){if(folded.has(b.id)) folded.delete(b.id);else folded.add(b.id);redraw();return;}
    if(target.closest('[data-topic]')) return go(subject.topics.find(t=>t.title===target.closest('[data-topic]').dataset.topic));
    if(mode==='review'){
      const gap=target.closest('.note-gap,.nb-conceal');
      if(gap) {gap.classList.toggle('nb-shown');return;}
      if(target.matches('.nb-mask')) return target.remove();
    }
    if(target.closest('[data-toggle-spoiler]')){
      if(!writing()){if(revealed.has(b.id))revealed.delete(b.id);else revealed.add(b.id);}
      else {b.open=!b.open;persistSilent();}
      redraw();return;
    }
    const tree=target.closest('[data-tree]');
    if(tree && b.type==='chronology') {
      const action=tree.dataset.tree;
      if(action==='fit') {
        if(fittedTrees.has(b.id))fittedTrees.delete(b.id);
        else fittedTrees.add(b.id);
        watchChronologySize(wrap.querySelector('.ct-scroll'),fittedTrees.has(b.id));
        return;
      }
      if(action==='switch' && mode==='review') {
        hiddenColumns.set(b.id,!hiddenColumns.get(b.id));redraw();return;
      }
      if(writing())openChronologyNode(b,action,+tree.dataset.node,selected=>{
        commit();
        const node=canvas().children[i]?.querySelector('[data-position="'+selected+'"]');
        if(node) {
          node.scrollIntoView({block:'nearest',inline:'center'});
          node.classList.add('note-hit');
          setTimeout(()=>node.classList.remove('note-hit'),1200);
        }
      });
      return;
    }
    const grid=target.closest('[data-grid]');
    if(grid){
      const {grid:op,row}=grid.dataset;
      if(op==='alternate'){hiddenColumns.set(b.id,hiddenColumns.get(b.id)===1?0:1);redraw();return;}
      if(writing()){updateStudyBlock(b,op,+row);commit();}return;
    }
    if(!writing())return;
    if(target.closest('[data-move]'))return moveDialog(i);
    if(target.closest('[data-comment]')){b.comments.splice(+target.closest('[data-comment]').dataset.comment,1);commit();return;}
    if(target.closest('[data-del-block]')){
      if(blocks.length<=1)return showToast('Оставьте хотя бы один блок');
      blocks.splice(i,1);activeBlockId=blocks[Math.max(0,i-1)].id;commit();return;
    }
    if(target.closest('[data-toggle-check]')){b.checked=!b.checked;commit();}
  }

  // Keep the keyboard, toolbar and all unrelated blocks mounted while typing.
  function finishLineEdit(layout,from,field,{oldRow,atEnd=false}={}) {
    // Transfer focus before removing an empty row so the keyboard stays open.
    field.focus({preventScroll:true});
    oldRow?.remove();
    getSelection().collapse(field,atEnd?field.childNodes.length:0);
    rememberSelection();
    const rows=canvas().children;
    for(let i=from;i<layout.length;i++) {
      const {b,hidden,collapsed,bullet}=layout[i],row=rows[i];
      if(+row.dataset.index!==i) row.dataset.index=i;
      if(row.hidden!==hidden) row.hidden=hidden;
      if(b.type==='h2') {
        const fold=row.querySelector('[data-fold]');
        if(fold.getAttribute('aria-expanded')!==String(!collapsed)) {
          fold.setAttribute('aria-expanded',String(!collapsed));
          fold.textContent=collapsed?'▸':'▾';
        }
      }
      if(b.list) {
        const label=row.querySelector('.nb-bullet');
        if(label.textContent!==bullet) label.textContent=bullet;
      }
    }
    get('.editor-footer span').textContent=blockCount();
    slash=null;
    persistSilent();
    updateOutline();
    revealNoteLine(field,atEnd);
  }

  function insertParagraph(e) {
    const field=e.target.closest('.note-editable[data-field="html"]');
    if(!field || !e.cancelable || e.isComposing || e.defaultPrevented) return;
    const row=field.closest('.nb-block'),i=+row.dataset.index,b=blocks[i];
    if(b.type==='spoiler') return;
    const command=get('.nb-menu:not([hidden]) .current');
    if(command) {e.preventDefault();command.click();return;}
    const sel=getSelection(),r=sel.rangeCount && sel.getRangeAt(0);
    if(!r || rangeField(r)!==field) return;
    e.preventDefault();
    const exitList=(b.list||b.type==='check') && !field.textContent.trim();
    if(exitList) {
      b.list='';b.type='p';b.indent=0;
    } else {
      r.deleteContents();
      const tail=document.createRange();tail.selectNodeContents(field);tail.setStart(r.startContainer,r.startOffset);
      const temp=document.createElement('div');temp.append(tail.extractContents());
      b.html=field.innerHTML;
      const item={id:uid('blk'),type:b.type==='check'?'check':'p',html:temp.innerHTML,list:b.list,indent:b.indent};
      folded.delete(b.id);
      blocks.splice(i+1,0,item);
    }
    const layout=sectionLayout();
    row.insertAdjacentHTML('afterend',renderSection(layout[exitList?i:i+1]));
    const next=row.nextElementSibling.querySelector('.note-editable');
    finishLineEdit(layout,i,next,{oldRow:exitList?row:null});
  }

  function keydown(e) {
    if(!writing() || e.isComposing || e.target.closest('.nb-scratch')) return;
    if(e.target.matches('.ct-label') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();e.target.click();return;
    }
    if((e.ctrlKey||e.metaKey) && ['KeyZ','KeyY'].includes(e.code)){
      e.preventDefault();undo(e.shiftKey||e.code==='KeyY');return;
    }
    const menu=get('.nb-menu');
    if(!menu.hidden) {
      const current=menu.querySelector('.current');
      if(e.key==='Escape'){menu.hidden=true;slash=null;e.preventDefault();return;}
      if(['ArrowDown','ArrowUp','Enter'].includes(e.key)) {
        e.preventDefault();
        if(e.key==='Enter')return current.click();
        const next=e.key==='ArrowDown'?current.nextElementSibling||menu.firstElementChild:current.previousElementSibling||menu.lastElementChild;
        current.classList.remove('current');next.classList.add('current');next.scrollIntoView({block:'nearest'});return;
      }
    }
    if(e.key==='Enter' && !e.shiftKey) return insertParagraph(e);
    const field=e.target.closest('.note-editable[data-field="html"]'), b=active();
    if(!field || !b || b.type==='spoiler')return;
    if(e.key==='Tab' && b.list) {
      e.preventDefault();b.indent=Math.max(0,Math.min(5,(b.indent||0)+(e.shiftKey?-1:1)));commit(b.id);return;
    }
    if(e.key==='Backspace' && !field.textContent && index()>0) {
      e.preventDefault();
      const i=index(),row=field.closest('.nb-block'),prev=row.previousElementSibling;
      const previous=!prev.hidden && prev.querySelector('.note-block .note-editable[data-field="html"]');
      blocks.splice(i,1);
      if(!previous) {activeBlockId=blocks[i-1].id;commit(activeBlockId);return;}
      finishLineEdit(sectionLayout(),i,previous,{oldRow:row,atEnd:true});
    }
  }


  function bindEditorEvents(focusBlockId) {
    mount.onclick=click;mount.onkeydown=keydown;
    mount.onmousedown=e=>{if(e.target.closest('[data-tool]'))e.preventDefault();};
    mount.onpointerdown=e=>{
      if(!e.target.closest('.nb-menu,[data-tool="insert"]')){get('.nb-menu').hidden=true;slash=null;}
      if(e.target.closest('.nb-float')) e.preventDefault();
    };
    if(!writing())return;
    get('#note-img-input').onchange=e=>insertImageFile(e.target.files?.[0]);
    get('#btn-clear-note').onclick=()=>{
      if(confirm('Удалить весь конспект этой темы?'))store.clearTopicNote(topic.id);
    };
    const area=canvas();
    // Soft keyboards may send insertParagraph without an Enter keydown.
    area.onbeforeinput=e=>{
      if(e.inputType==='insertParagraph') insertParagraph(e);
    };
    area.onpaste=e=>{
      const image=[...e.clipboardData.items].find(x=>x.type.startsWith('image/'));
      if(image){e.preventDefault();insertImageFile(image.getAsFile());return;}
      if(e.target.closest('[contenteditable]')){
        e.preventDefault();
        const html=e.clipboardData.getData('text/html');
        if(html && e.target.closest(fields)) document.execCommand('insertHTML',false,cleanNoteHtml(html));
        else document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
      }
    };
    area.ondragstart=e=>{
      const handle=e.target.closest('[data-move]');
      if(!handle)return;
      dragIndex=+handle.closest('.nb-block').dataset.index;
      e.dataTransfer.setData('text/plain',String(dragIndex));
      e.dataTransfer.effectAllowed='move';
    };
    const clearDrop=()=>area.querySelectorAll('.drop-before,.drop-after').forEach(x=>x.classList.remove('drop-before','drop-after'));
    area.ondragover=e=>{
      if(dragIndex<0)return;
      e.preventDefault();clearDrop();
      const el=e.target.closest('.nb-block');
      if(el)el.classList.add(e.clientY<el.getBoundingClientRect().top+el.offsetHeight/2?'drop-before':'drop-after');
    };
    area.ondragend=()=>{clearDrop();dragIndex=-1;};
    area.ondrop=e=>{
      if(dragIndex<0)return;
      e.preventDefault();
      const el=e.target.closest('.nb-block');
      const dest=el?+el.dataset.index+Number(el.classList.contains('drop-after')):blocks.length;
      const from=dragIndex;area.ondragend();if(moveNoteBlocks(blocks,from,dest))commit();
    };
    area.addEventListener('focusin',e=>{
      const el=e.target.closest('[data-bid],[data-tbid],[data-formula-input]');
      if(!el)return;
      const d=el.dataset;activeBlockId=d.bid||d.tbid||d.formulaInput;
      activeCellCoords=el.matches('.cell-editable')?{blockId:d.tbid,r:+d.r,c:+d.c}:null;
    });
    // Keep focus on the same row while typing. Sort when leaving the timeline.
    area.addEventListener('focusout',e=>{
      const grid=e.target.closest('.nb-timeline');
      if(!grid || grid.contains(e.relatedTarget)) return;
      const b=blocks.find(item=>item.id===e.target.dataset.tbid);
      if(b?.type!=='timeline' || grid.querySelectorAll('.nb-grid-row').length!==b.rows.length)return;
      const old=b.rows.slice();
      updateStudyBlock(b,'sort');
      if(b.rows.every((row,i)=>row===old[i]))return;
      const nodes=grid.querySelectorAll('.nb-grid-row');
      b.rows.forEach((row,i)=>{
        const el=nodes[old.indexOf(row)];
        el.querySelectorAll('[data-r]').forEach(x=>x.dataset.r=i);
        el.querySelectorAll('[data-row]').forEach(x=>x.dataset.row=i);
        grid.append(el);
      });
      persistSilent();
    });
    area.oninput=e=>{
      const el=e.target;
      if(!el.matches('[contenteditable]'))return;
      activeBlockId=el.dataset.bid||el.dataset.tbid;
      const b=active();
      if(!b)return;
      if(el.matches('.cell-editable')) b.rows[+el.dataset.r][+el.dataset.c].html=el.innerHTML;
      else if(el.dataset.field==='html')b.html=el.innerHTML;
      else b[el.dataset.field]=el.textContent;
      persistSilent(b.id+':'+el.dataset.field+':'+el.dataset.r+':'+el.dataset.c);
      if(['h1','h2'].includes(b.type))updateOutline();
      if(b.type==='p' && /^\/[а-яёa-z]*$/i.test(el.textContent)) {
        rememberSelection();slash=b.id;showInsert(el.textContent.slice(1));
      }else {slash=null;get('.nb-menu').hidden=true;}
    };
    // Formula edit/done/input/snippets
    mount.querySelectorAll('[data-edit-formula]').forEach((el) => {
      el.addEventListener('click', () => {
        syncActiveDomContent();
        editingFormulaId = el.getAttribute('data-edit-formula');
        activeBlockId = editingFormulaId;
        redraw();
      });
    });

    mount.querySelectorAll('[data-close-formula]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        editingFormulaId = null;
        persistSilent();
        redraw();
      });
    });

    mount.querySelectorAll('[data-formula-input]').forEach((inp) => {
      const bid = inp.getAttribute('data-formula-input');
      inp.addEventListener('input', () => {
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.latex = inp.value;
          const prev = mount.querySelector(`[data-formula-preview="${bid}"]`);
          if (prev) prev.innerHTML = latexToMathML(blk.latex, true);
          persistSilent(bid);
        }
      });
    });

    mount.querySelectorAll('[data-insert-tex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.getAttribute('data-target-fid');
        const tex = btn.getAttribute('data-insert-tex');
        const inp = mount.querySelector(`[data-formula-input="${bid}"]`);
        const blk = blocks.find((b) => b.id === bid);
        if (inp && blk) {
          inp.value = inp.value ? `${inp.value} ${tex}` : tex;
          blk.latex = inp.value;
          const prev = mount.querySelector(`[data-formula-preview="${bid}"]`);
          if (prev) prev.innerHTML = latexToMathML(blk.latex, true);
          persistSilent();
          inp.focus();
        }
      });
    });

    mount.querySelectorAll('[data-tbl-action]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-tbid');
        const action = btn.getAttribute('data-tbl-action');
        const tbl = blocks.find((b) => b.id === bid);
        if (!tbl) return;

        const cols = tbl.rows[0]?.length || 2;
        if (action === 'add-row') {
          tbl.rows.push(Array.from({ length: cols }, () => ({ html: '', tint: '' })));
        } else if (action === 'del-row') {
          if (tbl.rows.length > 2) tbl.rows.pop();
        } else if (action === 'add-col') {
          tbl.rows.forEach((row, idx) =>
            row.push({ html: idx === 0 && tbl.hasHeader ? 'Столбец' : '', tint: '' })
          );
        } else if (action === 'del-col') {
          if (cols > 2) tbl.rows.forEach((row) => row.pop());
        } else if (action === 'toggle-header') {
          tbl.hasHeader = !tbl.hasHeader;
        } else if (action === 'toggle-firstcol') {
          tbl.firstColAccent = !tbl.firstColAccent;
        } else if (action.startsWith('tint:')) {
          const tint = action.split(':')[1];
          if (activeCellCoords && activeCellCoords.blockId === bid) {
            const { r, c } = activeCellCoords;
            if (tbl.rows[r]?.[c]) tbl.rows[r][c].tint = tint;
          } else {
            showToast('Поставьте курсор в ячейку таблицы, которую нужно окрасить');
            return;
          }
        }
        persistSilent();
        redraw();
      });
    });

    if (focusBlockId) {
      const targetEl =
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"][data-field="html"]`) ||
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"]`) ||
        mount.querySelector(`[data-formula-input="${focusBlockId}"]`) ||
        mount.querySelector(`.cell-editable[data-tbid="${focusBlockId}"]`);
      if (targetEl) {
        targetEl.focus();
        if (targetEl.isContentEditable) placeCaretAtEnd(targetEl);
      }
    }
  }

  function syncActiveDomContent() {
    if(!writing()) return;
    mount.querySelectorAll('.note-editable').forEach((ed) => {
      const bid = ed.getAttribute('data-bid');
      const field = ed.getAttribute('data-field') || 'html';
      const blk = blocks.find((b) => b.id === bid);
      if (!blk) return;
      if (field === 'title' || field === 'caption') blk[field] = ed.textContent;
      else blk.html = ed.innerHTML;
    });
    mount.querySelectorAll('.cell-editable').forEach((ce) => {
      const bid = ce.getAttribute('data-tbid');
      const r = Number(ce.getAttribute('data-r'));
      const c = Number(ce.getAttribute('data-c'));
      const tbl = blocks.find((b) => b.id === bid);
      if (tbl?.rows?.[r]?.[c]) tbl.rows[r][c].html = ce.innerHTML;
    });
  }


  const controller=new AbortController();
  const observer=new MutationObserver(()=>{
    if(!mount.isConnected){treeSizes.disconnect();controller.abort();observer.disconnect();}
  });
  observer.observe(document.getElementById('app'),{childList:true,subtree:true});
  document.addEventListener('selectionchange',rememberSelection,{signal:controller.signal});
  document.addEventListener('keydown',e=>{
    if(e.target===document.body && !document.querySelector('#active-modal-sheet'))keydown(e);
  },{signal:controller.signal});
  window.addEventListener('scroll',()=>{
    if(!mount.isConnected)return;
    get('.nb-float').hidden=true;
    highlightHeading();
  },{signal:controller.signal,passive:true});
  redraw();
  if(Number.isInteger(noteIndex)) jumpToBlock(noteIndex);
}

function renderBlockHtml(b, editingFormulaId) {
  if (b.type === 'table') return renderAdvancedTableHtml(b);
  if (b.type === 'spoiler') return renderSpoilerBlockHtml(b);
  if (b.type === 'formula') return renderFormulaBlockHtml(b, editingFormulaId === b.id);
  if (b.type === 'image') return renderImageBlockHtml(b);

  const hlClass = b.highlight ? `hl-${b.highlight}` : '';
  const placeholder =
    b.type === 'h1'
      ? 'Заголовок конспекта...'
      : b.type === 'h2'
        ? 'Подзаголовок раздела...'
        : b.type === 'check'
          ? 'Пункт для проверки...'
          : 'Введите текст конспекта...';

  if (b.type === 'check') {
    return `
      <div class="note-block ${hlClass}" data-btype="check">
        <div class="checklist-row ${b.checked ? 'is-checked' : ''}">
          <button type="button" class="checklist-circle ${b.checked ? 'checked' : ''}" data-toggle-check="${b.id}">
            <span style="width:12px;height:12px;display:inline-flex;">${b.checked ? ICONS.check : ''}</span>
          </button>
          <div class="note-editable" style="flex:1;" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="${placeholder}">${b.html || ''}</div>
          <button type="button" style="opacity:0.35; padding:3px;" data-del-block="${b.id}" title="Удалить блок">✕</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="note-block ${hlClass}" data-btype="${b.type || 'p'}">
      ${
        b.highlight && b.label
          ? `<div style="display:flex; align-items:center; justify-content:space-between;">
              <span class="callout-badge-label">${escapeHtml(b.label)}</span>
              <button type="button" style="opacity:0.35; font-size:12px;" data-del-block="${b.id}" title="Удалить блок">✕</button>
            </div>`
          : ''
      }
      <div style="display:flex; align-items:flex-start; gap:8px;">
        <div class="note-editable" style="flex:1;" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="${placeholder}">${b.html || ''}</div>
        ${
          !(b.highlight && b.label) && b.type !== 'h1'
            ? `<button type="button" style="opacity:0.28; font-size:12px; padding:4px;" data-del-block="${b.id}" title="Удалить блок">✕</button>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderSpoilerBlockHtml(b) {
  return `
    <div class="note-block spoiler-block ${b.open ? 'is-open' : ''}" data-btype="spoiler">
      <div class="spoiler-header">
        <button type="button" class="spoiler-toggle-btn" data-toggle-spoiler="${b.id}" title="${b.open ? 'Скрыть ответ' : 'Раскрыть ответ'}">
          <span style="display:inline-block; transform:rotate(${b.open ? '90deg' : '0deg'}); transition:transform 0.16s ease;">▸</span>
        </button>
        <div class="note-editable spoiler-title" contenteditable="true" data-bid="${b.id}" data-field="title" data-placeholder="Вопрос / термин под спойлером...">${escapeHtml(b.title || '')}</div>
        <button type="button" class="micro-tag" data-toggle-spoiler="${b.id}" style="cursor:pointer;">
          ${b.open ? 'Скрыть' : 'Показать'}
        </button>
        <button type="button" style="opacity:0.35; font-size:12px; padding:2px 4px;" data-del-block="${b.id}" title="Удалить спойлер">✕</button>
      </div>
      ${
        b.open
          ? `<div class="spoiler-body">
              <div class="note-editable" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="Скрытый ответ для самопроверки...">${b.html || ''}</div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderFormulaBlockHtml(b, isEditing) {
  return `
    <div class="note-block formula-card" data-btype="formula">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
        <span style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--ios-blue);">Формула</span>
        <div style="display:flex; align-items:center; gap:8px;">
          ${
            isEditing
              ? `<button type="button" class="micro-tag current-tag" data-close-formula="${b.id}">Готово</button>`
              : `<button type="button" class="micro-tag" data-edit-formula="${b.id}">Изменить LaTeX</button>`
          }
          <button type="button" style="opacity:0.35; font-size:12px;" data-del-block="${b.id}" title="Удалить формулу">✕</button>
        </div>
      </div>

      <div class="formula-render-area" data-formula-preview="${b.id}" ${!isEditing ? `data-edit-formula="${b.id}" style="cursor:pointer;"` : ''}>
        ${latexToMathML(b.latex || '', true)}
      </div>

      ${
        isEditing
          ? `
        <div style="margin-top:10px; padding-top:10px; border-top:1px solid var(--border-hairline);">
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;">
            ${FORMULA_SNIPPETS.map(
              (sn) => `
              <button type="button" class="tool-btn" style="height:26px; font-size:11.5px; background:#fff;"
                data-target-fid="${b.id}" data-insert-tex="${escapeHtml(sn.tex)}">+ ${escapeHtml(sn.label)}</button>
            `
            ).join('')}
          </div>
          <input class="ege-input" style="font-family:var(--font-mono); font-size:13.5px;"
            data-formula-input="${b.id}" value="${escapeHtml(b.latex || '')}"
            placeholder="Например: \\sin^2 x + \\cos^2 x = 1" />
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderImageBlockHtml(b) {
  const src = b.mediaId || b.src || '';
  return `
    <figure class="note-block image-card" data-btype="image" style="margin:0;">
      <div style="position:relative;">
        ${
          src
            ? `<img ${b.mediaId ? `data-media="${escapeHtml(b.mediaId)}"` : `src="${escapeHtml(src)}"`} alt="Иллюстрация конспекта" class="note-image" />`
            : `<div style="padding:24px; text-align:center; color:var(--text-tertiary);">Изображение не найдено в кэше</div>`
        }
        <button type="button" class="icon-btn" style="position:absolute; top:10px; right:10px; width:30px; height:30px; background:rgba(29,29,31,0.75); color:#fff;"
          data-del-block="${b.id}" title="Удалить изображение">✕</button>
      </div>
      <figcaption style="padding:8px 12px;">
        <div class="note-editable" style="font-size:13px; color:var(--text-secondary); min-height:20px; text-align:center;"
          contenteditable="true" data-bid="${b.id}" data-field="caption"
          data-placeholder="Добавить подпись к карте, графику или чертежу...">${escapeHtml(b.caption || '')}</div>
      </figcaption>
    </figure>
  `;
}

function renderAdvancedTableHtml(b) {
  const rows = b.rows || [];
  const headRow = b.hasHeader ? rows[0] : null;
  const bodyRows = b.hasHeader ? rows.slice(1) : rows;

  return `
    <div class="note-block" data-btype="table">
      <div class="adv-table-card">
        <div class="adv-table-bar">
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="add-row">+ Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="add-col">+ Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="del-row">− Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="del-col">− Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.hasHeader ? 'var(--ios-blue-soft)' : '#fff'}; color:${b.hasHeader ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-header">Шапка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.firstColAccent ? 'var(--ios-blue-soft)' : '#fff'}; color:${b.firstColAccent ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-firstcol">1-й столбец</button>
          </div>

          <div style="display:flex; align-items:center; gap:5px;">
            <span style="font-size:11px; color:var(--text-secondary);">Ячейка:</span>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#fff;border:1px solid #ccc;" data-tbid="${b.id}" data-tbl-action="tint:" title="Очистить цвет"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#A7F3D0;" data-tbid="${b.id}" data-tbl-action="tint:green" title="Зелёная ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#FDE68A;" data-tbid="${b.id}" data-tbl-action="tint:yellow" title="Жёлтая ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#FECDD3;" data-tbid="${b.id}" data-tbl-action="tint:rose" title="Розовая ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#BFDBFE;" data-tbid="${b.id}" data-tbl-action="tint:blue" title="Голубая ячейка"></button>
            <button type="button" style="margin-left:6px; color:var(--ios-red); font-size:12px;" data-del-block="${b.id}" title="Удалить таблицу">✕</button>
          </div>
        </div>

        <div class="adv-table-scroll">
          <table class="adv-table ${b.firstColAccent ? 'first-col-accent' : ''}">
            ${
              headRow
                ? `<thead>
                    <tr>
                      ${headRow
                        .map(
                          (cell, cIdx) => `
                        <th class="${cell.tint ? `td-tint-${cell.tint}` : ''}">
                          <div class="cell-editable" contenteditable="true" data-tbid="${b.id}" data-r="0" data-c="${cIdx}">${cell.html || ''}</div>
                        </th>
                      `
                        )
                        .join('')}
                    </tr>
                  </thead>`
                : ''
            }
            <tbody>
              ${bodyRows
                .map((row, rOffset) => {
                  const realR = b.hasHeader ? rOffset + 1 : rOffset;
                  return `
                    <tr>
                      ${row
                        .map(
                          (cell, cIdx) => `
                        <td class="${cell.tint ? `td-tint-${cell.tint}` : ''}">
                          <div class="cell-editable" contenteditable="true" data-tbid="${b.id}" data-r="${realR}" data-c="${cIdx}">${cell.html || ''}</div>
                        </td>
                      `
                        )
                        .join('')}
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function createDefaultTableBlock() {
  return {
    id: uid('tbl'),
    type: 'table',
    hasHeader: true,
    firstColAccent: true,
    rows: [
      [
        { html: 'Критерий / Понятие', tint: '' },
        { html: 'Характеристика 1', tint: '' },
        { html: 'Характеристика 2', tint: '' }
      ],
      [
        { html: 'Суть', tint: '' },
        { html: '', tint: '' },
        { html: '', tint: '' }
      ],
      [
        { html: 'Пример / Исключение', tint: '' },
        { html: '', tint: '' },
        { html: '', tint: '' }
      ]
    ]
  };
}

function buildAiNotePrompt(subject, topic) {
  return `Составь глубокий, структурированный конспект для подготовки к ЕГЭ по предмету «${subject.name}» на тему «${topic.title}».
Верни ТОЛЬКО валидный JSON-массив блоков конспекта (без лишнего текста) строго из следующих типов блоков:

[
  { "type": "h1", "html": "${topic.title}" },
  { "type": "p", "highlight": "amber", "label": "Определение", "html": "<b>Термин</b> — точное определение..." },
  { "type": "p", "highlight": "blue", "label": "Правило", "html": "Ключевая закономерность..." },
  { "type": "p", "highlight": "rose", "label": "Ловушка ЕГЭ", "html": "На чём чаще всего теряют баллы..." },
  { "type": "formula", "latex": "\\\\frac{a}{b} = c" },
  {
    "type": "table",
    "hasHeader": true,
    "firstColAccent": true,
    "rows": [
      [ { "html": "Критерий", "tint": "" }, { "html": "Тип 1", "tint": "" }, { "html": "Тип 2", "tint": "" } ],
      [ { "html": "Главный признак", "tint": "" }, { "html": "...", "tint": "blue" }, { "html": "...", "tint": "green" } ]
    ]
  },
  { "type": "timeline", "rows": [["Дата", "Событие"], ["Дата", "Событие"]] },
  { "type": "chain", "rows": [["Причина"], ["Следствие"], ["Вторая ветвь"]], "levels": [0, 1, 1] },
  { "type": "columns", "rows": [["Левая колонка", "Правая колонка"]] },
  { "type": "spoiler", "title": "Проверь себя: вопрос по теме?", "html": "Точный ответ под спойлером" },
  { "type": "check", "checked": false, "html": "Что обязательно выучить по теме" }
]

Допустимые highlight у абзаца "p": "" (обычный), "amber" (определение), "blue" (правило), "rose" (ловушка/важно), "green" (пример/аргумент), "gray" (врезка).
Допустимые tint у ячеек таблицы: "", "green", "yellow", "rose", "blue".
Для разветвлённой хронологии можно использовать ещё один тип блока. ${chronologyPrompt}
Используй только подходящие к теме блоки. В timeline пиши даты в хронологическом порядке без шапки. Для самопроверки оберни несколько ключевых слов в <span class='note-gap'>...</span>. Маркеры: ${notebookSettings().markers.map(([k,label])=>'inline-marker-'+k+' — '+label).join(', ')}.
ВАЖНО для валидности JSON: внутри полей "html" используй русские кавычки «...» или одинарные '...' в HTML-атрибутах (например <span class='inline-marker-yellow'>...</span>), не забывай запятые между объектами массива.
Исходный материал (если пусто — составь эталонный конспект по кодификатору ЕГЭ):
[ВСТАВЬ СЮДА ТЕКСТ ИЛИ ОСТАВЬ ПУСТЫМ]`;
}
function openPromptReadonlyModal(title, text) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:18px;">${escapeHtml(title)}</h3>
        <button class="btn btn-soft btn-sm" id="pr-close">Закрыть</button>
      </div>
      <textarea class="ege-input" rows="10" readonly style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(text)}</textarea>
    `;
    sheet.querySelector('#pr-close').onclick = close;
  });
}

function openPasteAiNoteModal(subject, topic, hasExisting) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:19px;">Вставить код конспекта (JSON)</h3>
        <button class="btn btn-soft btn-sm" id="pn-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 12px; font-size:13.5px; color:var(--text-secondary);">
        Вставьте JSON-массив блоков от ИИ для темы «${escapeHtml(topic.title)}». Мелкие ошибки ИИ (пропущенные запятые, кавычки в HTML, склеенные части ответа) исправляются автоматически.
      </p>
      <textarea class="ege-input" id="pn-area" rows="9" style="font-family:var(--font-mono); font-size:13px;"
        placeholder='[\n  { "type": "h1", "html": "..." },\n  { "type": "p", "highlight": "amber", "label": "Определение", "html": "..." }\n]'></textarea>

      ${
        hasExisting
          ? `<label style="display:flex; align-items:center; gap:8px; font-size:13.5px; margin-top:10px; cursor:pointer;">
              <input type="checkbox" id="pn-append" checked />
              <span>Добавить блоки в конец текущего конспекта (не заменять)</span>
            </label>`
          : ''
      }

      <div id="pn-error-box" style="display:none; margin-top:10px; padding:10px 12px; border-radius:12px; background:var(--ios-red-soft); color:var(--ios-red); font-size:13px; line-height:1.45;"></div>

      <button class="btn btn-primary" id="pn-save" style="width:100%; margin-top:14px;">Загрузить в конспект</button>
    `;

    sheet.querySelector('#pn-cancel').onclick = close;
    sheet.querySelector('#pn-save').onclick = () => {
      const raw = sheet.querySelector('#pn-area').value.trim();
      const errBox = sheet.querySelector('#pn-error-box');
      errBox.style.display = 'none';

      if (!raw) {
        showToast('Вставьте JSON конспекта');
        return;
      }

      const append = hasExisting ? Boolean(sheet.querySelector('#pn-append')?.checked) : false;

      try {
        const { data: parsed, repaired } = parseAiJsonLenient(raw);
        const blocksArr = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.blocks)
            ? parsed.blocks
            : parsed?.type
              ? [parsed]
              : null;

        if (!Array.isArray(blocksArr) || !blocksArr.length) {
          throw new Error('Ожидался непустой JSON-массив блоков [...]');
        }

        const count = store.importNoteBlocksFromAi(topic.id, blocksArr, append);
        close();
        showToast(
          repaired
            ? `Загружено блоков: ${count} (синтаксис JSON автоисправлен)`
            : `Импортировано блоков: ${count}`
        );
      } catch (err) {
        const salvaged = salvageObjectsFromBrokenArray(raw).filter(
          (o) => o && (o.type || o.html || o.rows || o.latex)
        );
        if (salvaged.length > 0) {
          errBox.style.display = 'block';
          errBox.innerHTML = `
            <div><b>В ответе ИИ есть повреждённый фрагмент:</b> ${escapeHtml(err.message)}</div>
            <button type="button" class="btn btn-sm" id="pn-salvage-btn"
              style="margin-top:8px; background:var(--ios-red); color:#fff; width:100%;">
              Восстановить и загрузить все целые блоки (${salvaged.length} шт.)
            </button>
          `;
          errBox.querySelector('#pn-salvage-btn').onclick = () => {
            const count = store.importNoteBlocksFromAi(topic.id, salvaged, append);
            close();
            showToast(`Восстановлено и загружено блоков: ${count}`);
          };
        } else {
          errBox.style.display = 'block';
          errBox.textContent = `Ошибка JSON: ${err.message}`;
          showToast('Не удалось распознать структуру JSON');
        }
      }
    };
  });
}

function placeCaretAtEnd(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}


// --- src\views\tests.js ---







const RUS_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З'];
function normalizeQuestionList(rawQuestions = [], testMeta = {}) {
  const seenIds = new Set();
  const topPassage = String(testMeta?.passage ?? testMeta?.sourceText ?? '').trim();
  const passagesMap = Array.isArray(testMeta?.passages) ? testMeta.passages : [];
  let lastPassageText = '';

  return rawQuestions.map((rawQ, idx) => {
    const q = structuredClone(rawQ || {});

    // 1. Гарантируем строго уникальный строковый ID у каждого вопроса (исключает склейку ответов между вопросами!)
    let qid = String(q.id ?? '').trim();
    if (!qid || seenIds.has(qid)) {
      qid = `q_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`;
    }
    seenIds.add(qid);
    q.id = qid;
    q._displayNumber = idx + 1;
    const points = Number(q.points);
    q.points = Number.isSafeInteger(points) && points > 0 && points <= 100 ? points : 1;

    if (!q.egeNumber && (q.taskNumber != null || q.number != null)) {
      q.egeNumber = String(q.taskNumber ?? q.number).trim();
    } else if (!q.egeNumber && testMeta?.targetEgeNumber) {
      q.egeNumber = String(testMeta.targetEgeNumber).trim();
    }

    // Привязка исходного текста / документа ФИПИ (passage)
    let pText = String(q.passage ?? q.sourceText ?? q.contextText ?? '').trim();
    if (!pText && q.passageId && passagesMap.length > 0) {
      const foundP = passagesMap.find((p) => String(p.id) === String(q.passageId));
      if (foundP?.text) pText = String(foundP.text).trim();
    }
    if (!pText && passagesMap.length > 0 && q.egeNumber) {
      const numVal = Number(q.egeNumber);
      const byNum = passagesMap.find(
        (p) => Array.isArray(p.forQuestions) && p.forQuestions.map(Number).includes(numVal)
      );
      if (byNum?.text) pText = String(byNum.text).trim();
    }
    if (!pText && topPassage && idx === 0) {
      pText = topPassage;
    }
    if (pText) {
      q.passage = pText;
      q._collapsePassage = pText === lastPassageText;
      lastPassageText = pText;
    }

    // 2. Нормализуем алиасы типа вопроса от ИИ
    const rawType = String(q.type || 'single').trim().toLowerCase();
    if (['multi', 'multiple_choice', 'checkbox', 'множественный'].includes(rawType)) {
      q.type = 'multiple';
    } else if (['single_choice', 'radio', 'одиночный'].includes(rawType)) {
      q.type = 'single';
    } else if (['short', 'input', 'string', 'number', 'краткий'].includes(rawType)) {
      q.type = 'text';
    } else if (['match', 'соответствие'].includes(rawType)) {
      q.type = 'matching';
    } else if (['order', 'ordering', 'хронология'].includes(rawType)) {
      q.type = 'sequence';
    } else if (['open', 'essay', 'detailed', 'развернутый'].includes(rawType)) {
      q.type = 'self_check';
    } else {
      q.type = rawType;
    }

    // 3. Нормализуем индексы и массивы ответов (защита от строковых/числовых форматов ИИ)
    const optCount = Array.isArray(q.options) ? q.options.length : 0;

    if (q.type === 'multiple') {
      const rawArr =
        q.correctIndices ??
        q.correctOptions ??
        q.correctAnswers ??
        (Array.isArray(q.correct) ? q.correct : []);
      let nums = (Array.isArray(rawArr) ? rawArr : []).map(Number).filter((n) => !Number.isNaN(n));
      if (optCount > 0 && nums.length > 0 && !nums.includes(0) && nums.some((n) => n === optCount)) {
        nums = nums.map((n) => n - 1);
      }
      q.correctIndices = [...new Set(nums.filter((n) => n >= 0 && (optCount === 0 || n < optCount)))];
    } else if (q.type === 'single') {
      let cIdx = Number(q.correctIndex ?? q.correctOption ?? q.correct);
      if (optCount > 0 && cIdx === optCount) cIdx = optCount - 1;
      q.correctIndex = cIdx;
    } else if (q.type === 'text') {
      if (Array.isArray(q.acceptedAnswers)) {
        q.acceptedAnswers = q.acceptedAnswers.map((a) => String(a));
      } else if (q.acceptedAnswers != null) {
        q.acceptedAnswers = [String(q.acceptedAnswers)];
      } else if (q.answer != null || q.correctAnswer != null) {
        q.acceptedAnswers = [String(q.answer ?? q.correctAnswer)];
      } else {
        q.acceptedAnswers = [];
      }
    } else if (q.type === 'matching') {
      let ord = q.correctOrder ?? q.answer ?? [];
      if (typeof ord === 'string' || typeof ord === 'number') {
        ord = String(ord).trim().split(/[\s,;]+/).filter(Boolean);
        if (ord.length === 1 && ord[0].length > 1) ord = ord[0].split('');
      }
      let arr = (Array.isArray(ord) ? ord : []).map((v) => String(v).trim());
      if (arr.includes('0')) {
        arr = arr.map((v) => String(Number(v) + 1));
      }
      q.correctOrder = arr;
      q.leftItems = Array.isArray(q.leftItems) ? q.leftItems : [];
      q.rightOptions = Array.isArray(q.rightOptions) ? q.rightOptions : [];
    } else if (q.type === 'sequence') {
      let seq = q.correctSequence ?? q.answer ?? [];
      if (typeof seq === 'string' || typeof seq === 'number') {
        const clean = String(seq).trim();
        seq = /[\s,;]/.test(clean) ? clean.split(/[\s,;]+/).filter(Boolean) : clean.split('');
      }
      q.correctSequence = (Array.isArray(seq) ? seq : []).map((v) => String(v).trim());
      q.items = Array.isArray(q.items) ? q.items : [];
    } else if (q.type === 'self_check') {
      if (!Array.isArray(q.rubric)) {
        q.rubric = q.rubric ? [String(q.rubric)] : [];
      }
    }

    return q;
  });
}

function stripLeadingNumber(text = '') {
  return String(text ?? '').replace(/^\s*\d+\s*(?:\.(?!\d)|\))\s*/, '');
}

function stripLeadingLetter(text = '') {
  return String(text ?? '').replace(/^\s*[А-ЯЁA-Z]\s*[.)]\s*/i, '');
}
function mistakeBankCard(subject, count) {
  if (!count) return '';
  return `
    <div class="card study-actions" data-mistake-bank style="margin-bottom:16px;justify-content:space-between;border-color:rgba(255,59,48,.22)">
      <div>
        <div style="font-weight:650;color:var(--ios-red)">Банк ошибок · ${escapeHtml(subject.shortName || subject.name)} · ${count} вопр.</div>
        <div class="study-muted">Для закрытия ошибки ответьте верно два раза подряд.</div>
      </div>
      <div class="study-actions">
        <button class="btn btn-sm" style="background:var(--ios-red);color:white" data-drill-mistakes>Отработать</button>
        <button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>
      </div>
    </div>`;
}
function bindClearMistakes(container, subject, onCleared) {
  container.querySelector('[data-clear-mistakes]')?.addEventListener('click', event => {
    event.stopPropagation();
    const scope = subject ? `по предмету «${subject.name}»` : 'по всем предметам';
    const count = store.state.mistakes.filter(m => !subject || m.subjectId === subject.id).length;
    if (!count || !confirm(`Очистить отработки ${scope}? Из банка ошибок исчезнут все вопросы в этом списке (${count}). Тесты и результаты сохранятся.`)) return;
    store.clearMistakes(subject ? subject.id : null, Boolean(onCleared));
    onCleared?.();
    showToast('Отработки очищены');
  });
}
function renderTopicTestsView(mount, subject, topic, options = {}) {
  // 1. Запуск «Сборного блица по закрытым темам»
  if (options.runBlitz) {
    const blitzScope = options.globalBlitz ? null : subject.id;
    const blitzTest = store.buildClosedTopicsBlitzTest(blitzScope, 7);
    if (blitzTest) {
      renderActiveTestRunner(mount, subject, topic, blitzTest, 'practice');
      return;
    } else {
      showToast('В закрытых темах пока нет тестов для сборки блица');
    }
  }

  // 2. Запуск отработки «Банка ошибок»
  if (options.runMistakes) {
    const subjMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
    if (subjMistakes.length > 0) {
      const mistakeTest = {
        id: `mistakes_${subject.id}`,
        subjectId: subject.id,
        topicId: null,
        isMistakeDrill: true,
        title: `Работа над ошибками · ${subject.shortName || subject.name}`,
        description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
        questions: subjMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
      };
      renderActiveTestRunner(mount, subject, topic, mistakeTest, 'practice');
      return;
    }
  }

  if (!topic) {
    mount.innerHTML = '<div class="empty-state">Добавьте тему в план, чтобы создавать тесты.</div>';
    return;
  }
  const tests = store.getTestsForModule(subject.id, topic.id);
  const topicsById = new Map(subject.topics.map(t => [t.id, t]));
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
  const canRunSubjectBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));

  mount.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
      <div>
        <div style="font-size:16px; font-weight:650;">Тесты модуля · ${escapeHtml(topic?.module || 'Основной план')}</div>
        <div style="font-size:13px; color:var(--text-secondary);">
          ${tests.length && tests[0].topicId !== topic.id ? 'В выбранной теме пока нет тестов. Ниже — тесты других тем модуля.' : 'Новые тесты добавляются в выбранную тему.'}
        </div>
      </div>

      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        ${
          canRunSubjectBlitz
            ? `<button class="btn btn-soft-blue btn-sm" id="btn-run-subj-blitz" title="Случайные вопросы по уже закрытым темам предмета">
                <span style="width:14px;height:14px;display:inline-flex;">${ICONS.refresh}</span>
                <span>Блиц пройденного</span>
              </button>`
            : ''
        }
        <button class="btn btn-soft btn-sm" id="btn-copy-ai-prompt" title="Скопировать готовый промпт для ИИ под эту тему">
          <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
          <span>Промпт ИИ</span>
        </button>
        <button class="btn btn-primary btn-sm" id="btn-paste-test-code">
          <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
          <span>+ Вставить код</span>
        </button>
      </div>
    </div>

    ${mistakeBankCard(subject, subjectMistakes.length)}

    ${
      tests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.code}
        </div>
        <div style="font-size:17px; font-weight:650;">В этом модуле пока нет тестов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Создайте тест для темы «${escapeHtml(topic?.title || '')}» или импортируйте готовый JSON.
        </p>
        <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; justify-content:center;">
          <button class="btn btn-soft-blue btn-sm" id="btn-empty-copy-ai">Скопировать промпт темы</button>
          <button class="btn btn-primary btn-sm" id="btn-empty-paste">+ Вставить код теста</button>
        </div>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${tests
          .map((t, i) => {
            const origin = topicsById.get(t.topicId);
            const heading = i && tests[i - 1].topicId === t.topicId ? '' : `
              <h2 class="test-topic-heading">
                ${origin.id === topic.id ? '<span class="micro-tag current-tag">Текущая тема</span>' : ''}
                ${escapeHtml(origin.title)}
              </h2>`;
            const best = store.getBestAttempt(t.id);
            const maxPts = (t.questions || []).reduce((s, q) => s + (Number(q.points) || 1), 0);
            return `
              ${heading}
              <div class="card">
                <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
                  <div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                      <span class="micro-tag" style="background:${t.source === 'code' ? 'var(--ios-indigo-soft)' : 'var(--ios-green-soft)'}; color:${t.source === 'code' ? 'var(--ios-indigo)' : 'var(--ios-green)'}; font-weight:600;">
                        ${t.source === 'code' ? 'Файл кода' : 'Вставлен кодом'}
                      </span>
                      ${(t.tags || []).map((tag) => `<span class="micro-tag">${escapeHtml(tag)}</span>`).join('')}
                      ${
                        t.estimatedMinutes
                          ? `<span class="micro-tag tabular">~${t.estimatedMinutes} мин</span>`
                          : ''
                      }
                    </div>
                    <h3 style="margin:0 0 4px; font-size:17.5px; font-weight:650;">${escapeHtml(t.title)}</h3>
                    <p style="margin:0; font-size:13.5px; color:var(--text-secondary);">
                      ${escapeHtml(t.description || '')}
                    </p>
                  </div>

                  ${
                    best
                      ? `<span class="pill-badge tabular" style="background:${best.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${best.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; flex-shrink:0;">
                          Лучший: ${best.pct}%
                        </span>`
                      : ''
                  }
                </div>

                <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                  <span style="font-size:13px; color:var(--text-secondary);" class="tabular">
                    Вопросов: <b>${(t.questions || []).length}</b> · Первичных баллов: <b>${maxPts}</b>
                  </span>

                  <div style="display:flex; align-items:center; gap:8px;">
                    ${
                      t.source === 'custom'
                        ? `<button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-test="${escapeHtml(t.id)}" title="Удалить тест">${ICONS.trash}</button>`
                        : ''
                    }
                    <button class="btn btn-soft btn-sm" data-run-test="${escapeHtml(t.id)}" data-mode="exam">Экзамен</button>
                    <button class="btn btn-primary btn-sm" data-run-test="${escapeHtml(t.id)}" data-mode="practice">Тренировка →</button>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `
    }
  `;

  addStudyButton(mount.querySelector('#btn-copy-ai-prompt'), 'Создать тест', () => ({
    context: topic.title,
    prompt: buildAiTestPrompt(subject,topic).split('Вот исходный материал')[0],
    save(data) {
      data.subjectId = subject.id;
      data.topicId = topic.id;
      delete data.fipiKind;
      data.questions = normalizeQuestionList(data.questions,data);
      store.addCustomTestFromCode(data);
      renderTopicTestsView(mount,subject,topic);
      showToast('Тест добавлен в тему');
    }
  }));
  const copyPromptHandler = () => {
    const promptText = buildAiTestPrompt(subject, topic);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('Промпт с ID этой темы скопирован для ИИ');
      });
    } else {
      openPromptPreviewModal(promptText);
    }
  };

  mount.querySelector('#btn-copy-ai-prompt')?.addEventListener('click', copyPromptHandler);
  mount.querySelector('#btn-empty-copy-ai')?.addEventListener('click', copyPromptHandler);

  const openPasteHandler = () => openPasteCodeTestModal(mount, subject, topic);
  mount.querySelector('#btn-paste-test-code')?.addEventListener('click', openPasteHandler);
  mount.querySelector('#btn-empty-paste')?.addEventListener('click', openPasteHandler);

  bindClearMistakes(mount, subject);
  mount.querySelector('[data-drill-mistakes]')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runMistakes: true });
  });

  mount.querySelector('#btn-run-subj-blitz')?.addEventListener('click', () => {
    renderTopicTestsView(mount, subject, topic, { runBlitz: true });
  });

  mount.querySelectorAll('[data-del-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.deleteCustomTest(btn.getAttribute('data-del-test'));
      renderTopicTestsView(mount, subject, topic);
      showToast('Тест удалён');
    });
  });

  mount.querySelectorAll('[data-run-test]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.getAttribute('data-run-test');
      const mode = btn.getAttribute('data-mode');
      const testObj = tests.find((x) => x.id === tid);
      if (testObj) {
        renderActiveTestRunner(mount, subject, topicsById.get(testObj.topicId), testObj, mode, {
          onExit: () => renderTopicTestsView(mount, subject, topic),
          onDrillMistakes: () => renderTopicTestsView(mount, subject, topic, { runMistakes: true })
        });
      }
    });
  });
}
function renderActiveTestRunner(mount, subject, topic, testObj, mode = 'practice', runnerOpts = {}) {
  const questions = normalizeQuestionList(testObj.questions || [], testObj);
  const exitCallback =
    typeof runnerOpts.onExit === 'function'
      ? runnerOpts.onExit
      : () => renderTopicTestsView(mount, subject, topic);
  const exitLabel = runnerOpts.exitLabel || 'Выйти к списку';
  const drillCallback =
    typeof runnerOpts.onDrillMistakes === 'function'
      ? runnerOpts.onDrillMistakes
      : () => renderTopicTestsView(mount, subject, topic, { runMistakes: true });
  const answers = Object.create(null);
  const checkedInPractice = Object.create(null);
  const revealedSelfCheck = Object.create(null);
  let isFinished = false;
  const startedAt = Date.now();

  const hasAnswer = (q) => {
    const ans = answers[q.id];
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'multiple') return Array.isArray(ans) && ans.length > 0;
    if (q.type === 'matching') return q.leftItems.every((_, i) => Boolean(ans[i]));
    if (q.type === 'self_check') return ans.score !== undefined;
    if (typeof ans === 'string') return Boolean(ans.trim());
    return true;
  };

  const renderNavigatorPillsHtml = () =>
    questions
      .map((q, idx) => {
        const isChk = mode === 'practice' && Boolean(checkedInPractice[q.id]);
        let cls = '';
        if (isChk) {
          const ev = evaluateQuestion(q, answers[q.id]);
          cls = ev.isCorrect ? 'checked-ok' : 'checked-err';
        } else if (hasAnswer(q)) {
          cls = 'answered';
        }
        return `<button type="button" class="q-nav-pill tabular ${cls}" data-jump-q="${escapeHtml(q.id)}">${idx + 1}</button>`;
      })
      .join('');

  // Точечное обновление ОДНОЙ карточки вопроса без перерисовки всей страницы и без скачка скролла!
  const refreshSingleQuestionCard = (qid) => {
    const qIdx = questions.findIndex((x) => x.id === qid);
    if (qIdx === -1) return;
    const cardEl = mount.querySelector(`[data-qcard-id="${CSS.escape(qid)}"]`);
    if (cardEl) {
      const temp = document.createElement('div');
      temp.innerHTML = renderQuestionBlock(questions[qIdx], qIdx).trim();
      const newCard = temp.firstElementChild;
      cardEl.replaceWith(newCard);
      bindEventsWithin(newCard);
    }
    const navStrip = mount.querySelector('#test-q-nav');
    if (navStrip) {
      navStrip.innerHTML = renderNavigatorPillsHtml();
      bindNavJumps(navStrip);
    }
  };

  const bindNavJumps = (rootEl) => {
    rootEl.querySelectorAll('[data-jump-q]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-jump-q');
        const target = mount.querySelector(`[data-qcard-id="${CSS.escape(qid)}"]`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };
    });
  };

  const bindEventsWithin = (scopeEl) => {
    scopeEl.querySelectorAll('[data-q-single]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-q-single');
        if (checkedInPractice[qid]) return;
        answers[qid] = Number(btn.getAttribute('data-opt-idx'));
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-q-multi]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-q-multi');
        if (checkedInPractice[qid]) return;
        const optIdx = Number(btn.getAttribute('data-opt-idx'));
        const prevArr = Array.isArray(answers[qid]) ? answers[qid] : [];
        const cur = new Set(prevArr.map(Number));
        if (cur.has(optIdx)) cur.delete(optIdx);
        else cur.add(optIdx);
        answers[qid] = [...cur].sort((a, b) => a - b);
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-q-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qid = inp.getAttribute('data-q-text');
        answers[qid] = inp.value;
        const navStrip = mount.querySelector('#test-q-nav');
        if (navStrip) {
          navStrip.innerHTML = renderNavigatorPillsHtml();
          bindNavJumps(navStrip);
        }
      });
    });

    scopeEl.querySelectorAll('[data-q-match]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const qid = sel.getAttribute('data-q-match');
        const lIdx = Number(sel.getAttribute('data-left-idx'));
        if (!Array.isArray(answers[qid])) answers[qid] = [];
        answers[qid][lIdx] = sel.value;
        const navStrip = mount.querySelector('#test-q-nav');
        if (navStrip) {
          navStrip.innerHTML = renderNavigatorPillsHtml();
          bindNavJumps(navStrip);
        }
      });
    });

    scopeEl.querySelectorAll('[data-q-selfdraft]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const qid = ta.getAttribute('data-q-selfdraft');
        answers[qid] = { ...(answers[qid] || {}), draft: ta.value };
      });
    });

    scopeEl.querySelectorAll('[data-reveal-rubric]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-reveal-rubric');
        revealedSelfCheck[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-self-score]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-self-score');
        const sc = Number(btn.getAttribute('data-score-val'));
        answers[qid] = { ...(answers[qid] || {}), score: sc };
        if (mode === 'practice') checkedInPractice[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-check-now]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-check-now');
        const qObj = questions.find((x) => x.id === qid);
        if (qObj && !hasAnswer(qObj)) {
          showToast('Сначала выберите или введите ответ');
          return;
        }
        checkedInPractice[qid] = true;
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-retry-question]').forEach((btn) => {
      btn.onclick = () => {
        const qid = btn.getAttribute('data-retry-question');
        delete checkedInPractice[qid];
        delete answers[qid];
        refreshSingleQuestionCard(qid);
      };
    });

    scopeEl.querySelectorAll('[data-attach-qimg]').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const qid = inp.getAttribute('data-attach-qimg');
        const targetQ = questions.find((x) => x.id === qid);
        if (!targetQ) return;
        try {
          const mediaId = await store.saveImageFromFile(file);
          targetQ.mediaId = mediaId;
          if (testObj.source === 'custom') {
            store.addCustomTestFromCode({ ...testObj, questions }, true);
          }
          refreshSingleQuestionCard(qid);
          showToast('Схема прикреплена к вопросу');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  };

  const drawFull = () => {
    if (isFinished) {
      renderResultsScreen();
      return;
    }

    mount.innerHTML = `
      <div class="card" style="margin-bottom:14px; padding:14px 18px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <div>
            <span class="micro-tag" style="background:${testObj.isReviewBlitz ? 'var(--ios-green-soft)' : mode === 'exam' ? 'var(--ios-amber-soft)' : 'var(--ios-blue-soft)'}; color:${testObj.isReviewBlitz ? 'var(--ios-green)' : mode === 'exam' ? 'var(--ios-amber)' : 'var(--ios-blue)'}; font-weight:600;">
              ${testObj.isReviewBlitz ? 'Интервальное повторение · Блиц' : mode === 'exam' ? 'Экзамен (ответы в конце)' : 'Тренировка (мгновенный разбор)'}
            </span>
            <h3 style="margin:6px 0 0; font-size:18px;">${escapeHtml(testObj.title)}</h3>
          </div>
          <div class="study-actions">
            <button class="btn btn-soft btn-sm" id="btn-exit-test">${escapeHtml(exitLabel)}</button>
            ${testObj.isMistakeDrill ? '<button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>' : ''}
          </div>
        </div>
        ${testObj.isMistakeDrill ? '<p class="study-muted">Два верных ответа подряд в разных попытках уберут вопрос из банка ошибок. При выходе незавершённая попытка не учитывается.</p>' : ''}

        ${
          questions.length > 1
            ? `<div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border-hairline);">
                <div style="font-size:11.5px; color:var(--text-secondary); font-weight:600; margin-bottom:6px;">Быстрый переход по вопросам:</div>
                <div class="q-nav-strip" id="test-q-nav">${renderNavigatorPillsHtml()}</div>
              </div>`
            : ''
        }
      </div>

      <div id="questions-list-wrap">
        ${questions.map((q, idx) => renderQuestionBlock(q, idx)).join('')}
      </div>

      <div style="margin-top:18px; display:flex; justify-content:flex-end;">
        <button class="btn btn-blue" id="btn-finish-test" style="width:100%; padding:14px;">
          Завершить тест и подсчитать баллы
        </button>
      </div>
    `;

    mount.querySelector('#btn-exit-test')?.addEventListener('click', exitCallback);
    if (testObj.isMistakeDrill) bindClearMistakes(mount, subject, exitCallback);

    bindNavJumps(mount);
    bindEventsWithin(mount);

    mount.querySelector('#btn-finish-test').onclick = () => {
      if (isFinished) return;
      const missing = questions.find(q => !hasAnswer(q) &&
        (testObj.isMistakeDrill || (q.type === 'self_check' && answers[q.id]?.draft?.trim())));
      if (missing) {
        showToast(missing.type === 'self_check' ? 'Оцените решение по критериям' : 'Ответьте на все вопросы отработки');
        mount.querySelectorAll('[data-qcard-id]')[questions.indexOf(missing)].scrollIntoView({block:'center'});
        return;
      }
      isFinished = true;
      saveAttemptAndMistakes();
      drawFull();
      mount.scrollIntoView({block:'start'});
    };
  };

  function renderQuestionBlock(q, idx) {
    const qNum = idx + 1;
    const isChecked = mode === 'practice' && Boolean(checkedInPractice[q.id]);
    const evalRes = isChecked ? evaluateQuestion(q, answers[q.id]) : null;
    const ptsLabel = `${q.points} б.`;
    const qImgSrc = q.mediaId || q.image || '';

    let bodyHtml = '';

    if (q.type === 'single') {
      bodyHtml = (q.options || [])
        .map((opt, oIdx) => {
          const isSel = answers[q.id] === oIdx;
          const isCorr = oIdx === Number(q.correctIndex);
          let cls = isSel ? 'selected' : '';
          if (isChecked) {
            if (isCorr) cls = 'correct';
            else if (isSel) cls = 'wrong';
          }
          const cleanOpt = stripLeadingNumber(opt);
          return `
            <button type="button" class="option-row ${cls}" data-q-single="${escapeHtml(q.id)}" data-opt-idx="${oIdx}">
              <span class="tabular" style="font-weight:700; color:${isSel || (isChecked && isCorr) ? 'var(--text-primary)' : 'var(--text-secondary)'}; min-width:20px;">${oIdx + 1}.</span>
              <span style="flex:1;">${renderRichTextWithMath(cleanOpt)}</span>
            </button>
          `;
        })
        .join('');
    } else if (q.type === 'multiple') {
      const selArr = Array.isArray(answers[q.id]) ? answers[q.id].map(Number) : [];
      const selSet = new Set(selArr);
      const corrSet = new Set((q.correctIndices || []).map(Number));

      bodyHtml = `
        <div style="font-size:12.5px; color:var(--text-secondary); margin-top:6px;">
          Можно выбрать несколько вариантов${selSet.size > 0 ? ` · <b style="color:var(--ios-blue);">Выбрано: ${selSet.size} (${[...selSet].map((i) => i + 1).join(', ')})</b>` : ''}
        </div>
        ${(q.options || [])
          .map((opt, oIdx) => {
            const isSel = selSet.has(oIdx);
            const isCorr = corrSet.has(oIdx);

            let cls = isSel ? 'selected' : '';
            let boxBorder = isSel ? 'var(--ios-blue)' : '#C7C7CC';
            let boxBg = isSel ? 'var(--ios-blue)' : '#FFFFFF';
            let statusTag = '';

            if (isChecked) {
              if (isSel && isCorr) {
                cls = 'correct';
                boxBorder = 'var(--ios-green)';
                boxBg = 'var(--ios-green)';
                statusTag = `<span class="micro-tag" style="background:var(--ios-green-soft); color:var(--ios-green); font-weight:600;">Верно</span>`;
              } else if (!isSel && isCorr) {
                cls = 'missed';
                boxBorder = 'var(--ios-green)';
                boxBg = '#FFFFFF';
                statusTag = `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber); font-weight:600;">Пропущено</span>`;
              } else if (isSel && !isCorr) {
                cls = 'wrong';
                boxBorder = 'var(--ios-red)';
                boxBg = 'var(--ios-red)';
                statusTag = `<span class="micro-tag" style="background:var(--ios-red-soft); color:var(--ios-red); font-weight:600;">Лишний</span>`;
              }
            }

            const cleanOpt = stripLeadingNumber(opt);

            return `
              <button type="button" class="option-row ${cls}" data-q-multi="${escapeHtml(q.id)}" data-opt-idx="${oIdx}">
                <span style="width:19px;height:19px;border-radius:5.5px;border:1.8px solid ${boxBorder};background:${boxBg};color:#fff;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">
                  ${
                    isSel
                      ? `<span style="width:11px;height:11px;display:inline-flex;">${ICONS.check}</span>`
                      : ''
                  }
                </span>
                <span class="tabular" style="font-weight:700; color:var(--text-secondary); min-width:18px;">${oIdx + 1}.</span>
                <span style="flex:1;">${renderRichTextWithMath(cleanOpt)}</span>
                ${statusTag}
              </button>
            `;
          })
          .join('')}
      `;
    } else if (q.type === 'text' || q.type === 'sequence') {
      const seqList =
        q.type === 'sequence'
          ? `<div style="background:var(--bg-subtle); border-radius:12px; padding:10px 14px; margin:10px 0; font-size:14px; display:flex; flex-direction:column; gap:6px;">
              ${(q.items || [])
                .map(
                  (it, iIdx) =>
                    `<div><b class="tabular">${iIdx + 1})</b> ${renderRichTextWithMath(stripLeadingNumber(it))}</div>`
                )
                .join('')}
            </div>`
          : '';
      bodyHtml = `
        ${seqList}
        <div style="margin-top:10px;">
          <input class="ege-input" data-q-text="${escapeHtml(q.id)}" value="${escapeHtml(answers[q.id] || '')}"
            ${isChecked ? 'disabled' : ''}
            placeholder="${escapeHtml(q.placeholder || (q.type === 'sequence' ? 'Цифры без пробелов, напр. 231' : 'Введите краткий ответ...'))}" />
        </div>
      `;
    } else if (q.type === 'matching') {
      const curArr = answers[q.id] || [];
      bodyHtml = `
        <div style="background:var(--bg-subtle); border-radius:12px; padding:10px 14px; margin:10px 0; font-size:13.5px; display:flex; flex-direction:column; gap:5px;">
          <div style="font-weight:600; color:var(--text-secondary); font-size:12px; text-transform:uppercase;">Варианты для подстановки:</div>
          ${(q.rightOptions || [])
            .map(
              (ro, rIdx) =>
                `<div><b class="tabular">${rIdx + 1})</b> ${renderRichTextWithMath(stripLeadingNumber(ro))}</div>`
            )
            .join('')}
        </div>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:10px;">
          ${(q.leftItems || [])
            .map((li, lIdx) => {
              const letter = RUS_LETTERS[lIdx] || String(lIdx + 1);
              return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 12px; border-radius:11px; border:1px solid var(--border-hairline);">
                  <span style="font-size:14px; flex:1;"><b>${letter})</b> ${renderRichTextWithMath(stripLeadingLetter(li))}</span>
                  <select class="ege-input" style="width:92px; padding:7px 10px;" data-q-match="${escapeHtml(q.id)}" data-left-idx="${lIdx}" ${isChecked ? 'disabled' : ''}>
                    <option value="">—</option>
                    ${(q.rightOptions || [])
                      .map((_, rIdx) => {
                        const num = String(rIdx + 1);
                        return `<option value="${num}" ${curArr[lIdx] === num ? 'selected' : ''}>№ ${num}</option>`;
                      })
                      .join('')}
                  </select>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.type === 'self_check') {
      const maxP = q.points ?? 2;
      const revealed = Boolean(revealedSelfCheck[q.id]) || isChecked;
      const curScore = answers[q.id]?.score;

      bodyHtml = `
        <div style="margin-top:10px;">
          <textarea class="ege-input" rows="3" data-q-selfdraft="${escapeHtml(q.id)}"
            placeholder="Набросайте тезисы ответа здесь или на бумаге перед открытием критериев...">${escapeHtml(answers[q.id]?.draft || '')}</textarea>
        </div>
        ${
          !revealed
            ? `<button type="button" class="btn btn-soft-blue btn-sm" style="margin-top:10px;" data-reveal-rubric="${escapeHtml(q.id)}">Показать решение и критерии</button>`
            : `
          <div class="explanation-box" style="background:#FFFDF5; border-left-color:var(--ios-amber);">
            <div style="font-weight:700; font-size:12.5px; text-transform:uppercase; color:#B45309; margin-bottom:6px;">Ключ и критерии самопроверки:</div>
            ${q.explanation && !isChecked ? renderRichTextWithMath(q.explanation) : ''}
            <div style="display:flex; flex-direction:column; gap:5px;">
              ${(q.rubric || []).map((r) => `<div>• ${renderRichTextWithMath(r)}</div>`).join('')}
            </div>
            <div style="margin-top:12px; font-weight:600; font-size:13px;">Оцените свой ответ по критериям:</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
              ${Array.from({ length: maxP + 1 }, (_, s) => s)
                .map(
                  (s) => `
                <button type="button" class="btn btn-sm ${curScore === s ? 'btn-primary' : 'btn-soft'}"
                  data-self-score="${escapeHtml(q.id)}" data-score-val="${s}">
                  ${s} из ${maxP} б.
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
        }
      `;
    }

    const cleanPrompt = stripLeadingNumber(q.prompt);

    return `
      <div class="question-card" data-qcard-id="${escapeHtml(q.id)}">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pill-badge tabular" style="background:var(--text-primary); color:#fff; padding:3px 10px; font-size:12px;">
              Вопрос № ${qNum}
            </span>
            <span class="tabular" style="font-size:12.5px; font-weight:600; color:var(--text-secondary);">
              из ${questions.length}
            </span>
            ${q.egeNumber ? `<span class="micro-tag current-tag">ЕГЭ № ${escapeHtml(q.egeNumber)}</span>` : ''}
            ${
              q._originTopicTitle
                ? `<span class="micro-tag">${escapeHtml(q._originSubjectName ? `${q._originSubjectName} · ` : '')}${escapeHtml(q._originTopicTitle)}</span>`
                : ''
            }
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            ${
              testObj.source === 'custom' && !qImgSrc
                ? `<label class="micro-tag" style="cursor:pointer;" title="Прикрепить карту или чертёж к вопросу">
                    + Схема
                    <input type="file" accept="image/*" data-attach-qimg="${escapeHtml(q.id)}" style="display:none;" />
                  </label>`
                : ''
            }
            <span class="micro-tag tabular">${ptsLabel}</span>
          </div>
        </div>

        ${
          q.passage
            ? q._collapsePassage
              ? `<details class="fipi-passage-box" style="margin-bottom:12px;">
                  <summary style="cursor:pointer; font-weight:600; font-size:13px; color:var(--ios-blue);">Показать исходный текст / источник к заданию</summary>
                  <div class="fipi-passage-body" style="margin-top:8px;">${renderRichTextWithMath(q.passage)}</div>
                </details>`
              : `<div class="fipi-passage-box" style="margin-bottom:12px;">
                  <div style="font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--ios-blue); margin-bottom:6px;">Исходный текст / источник ФИПИ</div>
                  <div class="fipi-passage-body">${renderRichTextWithMath(q.passage)}</div>
                </div>`
            : ''
        }

        ${
          qImgSrc
            ? `<div style="margin-bottom:12px;"><img ${q.mediaId ? `data-media="${escapeHtml(q.mediaId)}"` : `src="${escapeHtml(qImgSrc)}"`} alt="Иллюстрация к заданию" class="note-image" style="max-height:300px;" /></div>`
            : ''
        }

        <div style="font-size:16px; font-weight:600; line-height:1.5;">
          <span class="tabular" style="color:var(--ios-blue); margin-right:4px;">${qNum}.</span>${renderRichTextWithMath(cleanPrompt)}
        </div>

        ${
          q.hint && mode === 'practice' && !isChecked
            ? `<div style="font-size:12.5px; color:var(--text-secondary); margin-top:6px;">Подсказка: ${renderRichTextWithMath(q.hint)}</div>`
            : ''
        }

        ${bodyHtml}

        ${
          mode === 'practice' && !isChecked && q.type !== 'self_check'
            ? `<div style="margin-top:12px;">
                <button type="button" class="btn btn-soft-blue btn-sm" data-check-now="${escapeHtml(q.id)}">Проверить ответ</button>
              </div>`
            : ''
        }

        ${
          isChecked && evalRes
            ? `
          <div class="explanation-box" style="border-left-color:${evalRes.isCorrect ? 'var(--ios-green)' : evalRes.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'}; background:${evalRes.isCorrect ? '#F3FCF6' : evalRes.isPartial ? '#FFFDF5' : '#FFF5F5'};">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; flex-wrap:wrap;">
              <span style="font-weight:700; color:${evalRes.isCorrect ? '#15803D' : evalRes.isPartial ? '#B45309' : '#D70015'};">
                ${
                  evalRes.isCorrect
                    ? `Верно (+${evalRes.earned} из ${evalRes.maxPoints} б.)`
                    : evalRes.isPartial
                      ? `Частично верно (+${evalRes.earned} из ${evalRes.maxPoints} б.)`
                      : `Ошибка (0 из ${evalRes.maxPoints} б.)`
                }
              </span>
              <button type="button" class="micro-tag" style="background:#fff; cursor:pointer;" data-retry-question="${escapeHtml(q.id)}">
                Решить заново ↺
              </button>
            </div>
            ${q.explanation ? `<div>${renderRichTextWithMath(q.explanation)}</div>` : ''}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  let summary = null;

  function saveAttemptAndMistakes() {
    let earned = 0;
    let maxPoints = 0;
    const wrongQuestions = [];
    const perQuestion = [];
    const topicPerformance = new Map();

    for (const q of questions) {
      const res = evaluateQuestion(q, answers[q.id]);
      earned += res.earned;
      maxPoints += res.maxPoints;
      perQuestion.push({ q, res });

      if (testObj.isReviewBlitz && q._originSubjectId && q._originTopicId) {
        const tKey = `${q._originSubjectId}::${q._originTopicId}`;
        const prev = topicPerformance.get(tKey) || {
          allOk: true,
          subjId: q._originSubjectId,
          topId: q._originTopicId
        };
        if (!res.isCorrect) prev.allOk = false;
        topicPerformance.set(tKey, prev);
      }

      if (testObj.isMistakeDrill && q._mistakeKey) {
        store.resolveMistakeQuestion(q._mistakeKey, res.isCorrect);
      }
      if (!res.isCorrect) wrongQuestions.push(q);
    }

    let refreshedTopicsCount = 0;
    if (testObj.isReviewBlitz) {
      for (const info of topicPerformance.values()) {
        if (info.allOk) {
          store.markTopicReviewed(info.subjId, info.topId, true);
          refreshedTopicsCount++;
        }
      }
    }

    store.recordTestAttempt({
      testId: testObj.id,
      subjectId: subject.id,
      topicId: testObj.topicId ?? null,
      earned,
      maxPoints,
      wrongQuestions: testObj.isMistakeDrill ? [] : wrongQuestions
    });

    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    summary = {
      earned,
      maxPoints,
      pct: maxPoints ? Math.round((earned / maxPoints) * 100) : 0,
      perQuestion,
      elapsedSec,
      wrongCount: wrongQuestions.length,
      refreshedTopicsCount
    };
  }

  function renderResultsScreen() {
    const mins = Math.floor(summary.elapsedSec / 60);
    const secs = summary.elapsedSec % 60;
    const left = store.state.mistakes.filter(m => m.subjectId === subject.id).length;
    const correct = summary.perQuestion.filter(x => x.res.isCorrect).length;

    const isFipiVariant = testObj.fipiKind === 'full_mock' || testObj.fipiKind === 'block_mock';
    const subjMaxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
    const isFullScaleMatch = testObj.fipiKind === 'full_mock' || summary.maxPoints === subjMaxP;
    const projectedPrimary = isFullScaleMatch
      ? Math.min(subjMaxP, summary.earned)
      : summary.maxPoints > 0
        ? Math.round((summary.earned / summary.maxPoints) * subjMaxP)
        : 0;
    const secondaryScore = isFipiVariant
      ? convertPrimaryToSecondary(subject.id, projectedPrimary, subjMaxP)
      : null;

    mount.innerHTML = `
      <div class="card" id="test-result" style="text-align:center; padding:26px 20px; margin-bottom:16px;">
        <span class="pill-badge tabular" style="background:${summary.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${summary.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; font-size:13px;">
          Результат · ${mins}м ${secs}с
        </span>
        <div class="tabular" style="font-size:44px; font-weight:750; letter-spacing:-0.03em; margin:10px 0 4px;">
          ${summary.earned} / ${summary.maxPoints} б.
        </div>
        <div style="font-size:15px; color:var(--text-secondary);">
          ${summary.pct}% · Полностью верно ${correct} из ${questions.length}
        </div>
        ${
          secondaryScore !== null
            ? `<div style="margin:12px auto 4px; padding:10px 14px; border-radius:14px; background:${subject.softBg}; display:inline-flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center;">
                <span style="font-size:13px; font-weight:600; color:${subject.color};">
                  ${isFullScaleMatch ? 'Тестовый балл ЕГЭ (шкала ФИПИ):' : 'Прогноз на 100-балльную шкалу ФИПИ:'}
                </span>
                <span class="tabular" style="font-size:20px; font-weight:800; color:${subject.color};">${secondaryScore} / 100</span>
              </div>`
            : ''
        }
        ${
          summary.refreshedTopicsCount > 0
            ? `<div style="font-size:13px; color:var(--ios-blue); margin-top:6px;">
                Интервал повторения увеличен для ${summary.refreshedTopicsCount} закрытых тем
              </div>`
            : ''
        }
        ${
          testObj.isMistakeDrill
            ? `<p class="study-muted">Ошибок в попытке · ${summary.wrongCount}<br><span data-drill-status>Осталось на отработке · ${left}</span></p>`
            : summary.wrongCount > 0
            ? `<div data-drill-status style="font-size:13px; color:var(--ios-red); margin-top:6px;">
                На повторение в банк ошибок · ${summary.wrongCount}
              </div>`
            : `<div style="font-size:13px; color:var(--ios-green); margin-top:6px;">Идеально! Ошибок нет.</div>`
        }

        <div style="display:flex; gap:10px; justify-content:center; margin-top:18px; flex-wrap:wrap;">
          <button class="btn btn-soft" id="btn-back-tests">${escapeHtml(runnerOpts.backResultsLabel || 'К тестам')}</button>
          ${left ? `<button class="btn btn-soft-blue" id="repeat-drill">Отработать ошибки</button>
            <button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>` : ''}
          ${
            isFipiVariant
              ? `<button class="btn btn-primary" id="btn-log-mock-score">
                  Записать в график (${secondaryScore} / 100 б.)
                </button>`
              : ''
          }
          ${
            topic && topic.id === testObj.topicId && !topic.completed && !testObj.isReviewBlitz && !testObj.isMistakeDrill && summary.pct >= 80
              ? `<button class="btn btn-primary" id="btn-mark-topic-done" style="white-space:normal">Закрыть тему «${escapeHtml(topic.title)}» ✓</button>`
              : ''
          }
        </div>
      </div>

      <h3 style="font-size:17px; margin:18px 0 10px;">Подробный разбор ответов</h3>
      ${summary.perQuestion
        .map(
          ({ q, res }, idx) => `
        <div class="question-card" style="padding:16px 18px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-weight:700; font-size:14px;">Вопрос № ${idx + 1}${q.egeNumber ? ' · ЕГЭ № ' + escapeHtml(q.egeNumber) : ''}</span>
            <span class="pill-badge tabular" style="background:${res.isCorrect ? 'var(--ios-green-soft)' : res.isPartial ? 'var(--ios-amber-soft)' : 'var(--ios-red-soft)'}; color:${res.isCorrect ? 'var(--ios-green)' : res.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'};">
              ${res.earned} / ${res.maxPoints} б.
            </span>
          </div>
          <div style="font-size:15px; margin-bottom:8px;"><b>${idx + 1}.</b> ${renderRichTextWithMath(stripLeadingNumber(q.prompt))}</div>
          ${answerComparison(q, answers[q.id])}
          ${
            q.explanation
              ? `<div style="font-size:13.5px; color:var(--text-secondary); background:var(--bg-subtle); padding:10px 12px; border-radius:10px;">
                  <b>Разбор:</b> ${renderRichTextWithMath(q.explanation)}
                </div>`
              : ''
          }
        </div>
      `
        )
        .join('')}
      <div class="card study-heading tabular" id="points-total">
        <strong>Итого за тест</strong><strong>${summary.earned} из ${summary.maxPoints} б. · ${summary.pct}%</strong>
      </div>
    `;

    mount.querySelector('#btn-back-tests').onclick = exitCallback;
    mount.querySelector('#repeat-drill')?.addEventListener('click', drillCallback);
    bindClearMistakes(mount, subject, () => {
      mount.querySelector('#repeat-drill')?.remove();
      mount.querySelector('[data-clear-mistakes]')?.remove();
      const status = mount.querySelector('[data-drill-status]');
      if (status) status.textContent = 'Отработки очищены';
    });

    mount.querySelector('#btn-log-mock-score')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      if (btn.disabled) return;
      const lostNums = summary.perQuestion
        .filter(({ res }) => !res.isCorrect)
        .map(({ q }, i) => (q.egeNumber ? `№${q.egeNumber}` : `в.${i + 1}`));
      const autoNotes = lostNums.length
        ? `Потеряны баллы: ${lostNums.join(', ')}${!isFullScaleMatch ? ` (блочный вариант ${summary.earned}/${summary.maxPoints})` : ''}`
        : `Без единой ошибки (${summary.earned}/${summary.maxPoints})`;
      const entry = store.addMockExam({
        subjectId: subject.id,
        date: new Date().toISOString().slice(0, 10),
        source: testObj.title || 'Пробник ФИПИ',
        primaryScore: projectedPrimary,
        notes: autoNotes
      }, true);
      btn.disabled = true;
      btn.textContent = `В графике: ${entry.secondaryScore} б. ✓`;
      showToast(`Записано в статистику пробников: ${entry.secondaryScore} из 100`);
    });

    mount.querySelector('#btn-mark-topic-done')?.addEventListener('click', () => {
      store.toggleTopicCompleted(subject.id, topic.id);
      showToast('Тема закрыта и поставлена на интервальное повторение!');
    });
  }

  drawFull();
  mount.scrollIntoView({block:'start'});
}

function answerComparison(q, given) {
  let answer = given;
  let key;
  if (q.type === 'single' || q.type === 'multiple') {
    const choices = values => values.map(v => q.options[v]).join(' · ');
    answer = given == null ? '' : choices([given].flat());
    key = choices(q.type === 'single' ? [q.correctIndex] : q.correctIndices);
  } else if (q.type === 'self_check') {
    answer = given?.draft || (given?.score != null ? 'Самопроверка' : '');
    key = q.rubric?.join(' · ');
  } else if (q.type === 'sequence') {
    key = q.correctSequence?.join('');
  } else if (q.type === 'matching') {
    answer = given?.join(' ');
    key = q.correctOrder?.join(' ');
  } else {
    key = q.acceptedAnswers?.join(' / ') ?? q.answer;
  }
  return `<div class="study-muted answer-review">
    <div>Ваш ответ · ${renderRichTextWithMath(answer || 'Пропущено')}</div>
    <div>${q.type === 'self_check' ? 'Критерии' : 'Верный ответ'} · ${renderRichTextWithMath(key)}</div>
  </div>`;
}

function buildAiTestPrompt(subject, topic) {
  const tid = topic?.id || 'topic-01';
  const tTitle = topic?.title || 'Тема';
  return `Создай кодовый тест по предмету «${subject.name}» для темы «${tTitle}».
Верни ТОЛЬКО валидный JSON-объект (без комментариев и лишнего текста) строго следующей структуры (у каждого вопроса должен быть уникальный id: "q1", "q2", "q3"...; индексы correctIndex и correctIndices считаются с НУЛЯ):

{
  "id": "${tid}-${Math.floor(100 + Math.random() * 900)}",
  "subjectId": "${subject.id}",
  "topicId": "${tid}",
  "title": "Название теста",
  "description": "Краткое описание",
  "estimatedMinutes": 10,
  "tags": ["ЕГЭ", "Практика"],
  "questions": [
    {
      "id": "q1",
      "type": "single | multiple | text | matching | sequence | self_check",
      "points": 1,
      "prompt": "Текст задания (формулы пиши в LaTeX внутри $...$)",
      "options": ["Вариант 1", "Вариант 2"],
      "correctIndex": 0,
      "correctIndices": [0, 2],
      "acceptedAnswers": ["ответ"],
      "leftItems": ["А) ..."],
      "rightOptions": ["1) ..."],
      "correctOrder": ["1"],
      "items": ["1) ..."],
      "correctSequence": ["2", "1", "3"],
      "rubric": ["Критерий 1..."],
      "hint": "Краткая подсказка",
      "explanation": "Подробный разбор правильного ответа"
    }
  ]
}

Оставь у каждого вопроса только поля, нужные для его типа (single, multiple, text, matching, sequence или self_check).
Вот исходный материал / задания теста:
[ВСТАВЬ СЮДА ТЕКСТ ЗАДАНИЙ ИЛИ ОСТАВЬ ПУСТЫМ]`;
}
function openPromptPreviewModal(promptText, title = 'Промпт для ИИ') {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; gap:8px;">
        <h3 style="margin:0; font-size:18px;">${escapeHtml(title)}</h3>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-soft-blue btn-sm" id="pr-copy-btn">Копировать</button>
          <button class="btn btn-soft btn-sm" id="pr-close">Закрыть</button>
        </div>
      </div>
      <textarea class="ege-input" id="pr-readonly-area" rows="11" readonly style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(promptText)}</textarea>
    `;
    sheet.querySelector('#pr-close').onclick = close;
    sheet.querySelector('#pr-copy-btn').onclick = () => {
      const ta = sheet.querySelector('#pr-readonly-area');
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(promptText).then(() => showToast('Промпт скопирован'));
      } else {
        ta.select();
        document.execCommand('copy');
        showToast('Промпт скопирован');
      }
    };
  });
}

function openPasteCodeTestModal(mount, subject, topic) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
        <h3 style="margin:0; font-size:19px;">Вставить код теста</h3>
        <button class="btn btn-soft btn-sm" id="paste-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 12px; font-size:13.5px; color:var(--text-secondary);">
        Вставьте JSON или <code>export default { ... }</code> объект от ИИ. Тест привяжется к теме «${escapeHtml(topic?.title || '')}».
      </p>
      <textarea class="ege-input" id="paste-code-area" rows="10"
        style="font-family:var(--font-mono); font-size:13px;"
        placeholder='{\n  "title": "Тематический тест",\n  "questions": [ ... ]\n}'></textarea>

      <button class="btn btn-primary" id="paste-save-btn" style="width:100%; margin-top:14px;">Добавить тест в тему</button>
    `;

    sheet.querySelector('#paste-cancel').onclick = close;
    sheet.querySelector('#paste-save-btn').onclick = () => {
      const raw = sheet.querySelector('#paste-code-area').value.trim();
      if (!raw) {
        showToast('Вставьте код теста');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
        if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
          throw new Error('В объекте теста должен быть непустой массив questions');
        }
        parsed.subjectId = subject.id;
        parsed.topicId = topic.id;
        parsed.id = parsed.id || uid('ctest');
        parsed.title = parsed.title || `Тест · ${topic.title}`;
        parsed.questions = normalizeQuestionList(parsed.questions);

        store.addCustomTestFromCode(parsed);
        close();
        renderTopicTestsView(mount, subject, topic);
        showToast(`Тест «${parsed.title}» добавлен!`);
      } catch (err) {
        showToast(`Ошибка чтения кода: ${err.message}`);
      }
    };
  });
}

function isCompleteParsedQuestion(q) {
  if (!q || typeof q !== 'object' || !String(q.prompt ?? '').trim()) return false;
  const tp = String(q.type || '').trim().toLowerCase();
  if (['multiple', 'multi', 'multiple_choice', 'checkbox', 'множественный', 'single', 'single_choice', 'radio', 'одиночный'].includes(tp)) {
    return Array.isArray(q.options) && q.options.length > 0 && (
      q.correctIndex != null || q.correctOption != null || q.correct != null ||
      Array.isArray(q.correctIndices) || Array.isArray(q.correctOptions) || Array.isArray(q.correctAnswers)
    );
  }
  if (['matching', 'match', 'соответствие'].includes(tp)) {
    return Array.isArray(q.leftItems) && q.leftItems.length > 0 && Array.isArray(q.rightOptions) && q.rightOptions.length > 0 && q.correctOrder != null;
  }
  if (['sequence', 'order', 'ordering', 'хронология'].includes(tp)) {
    return Array.isArray(q.items) && q.items.length > 0 && (q.correctSequence != null || q.answer != null);
  }
  if (['self_check', 'open', 'essay', 'detailed', 'развернутый'].includes(tp)) {
    return Boolean(q.rubric || q.explanation);
  }
  if (['text', 'short', 'input', 'string', 'number', 'краткий'].includes(tp)) {
    return q.acceptedAnswers != null || q.answer != null || q.correctAnswer != null;
  }
  // Если тип ещё не указан (оборвалось до поля type) — это явно оборванный хвост
  return Boolean(
    q.type && (
      Array.isArray(q.options) || q.acceptedAnswers != null || q.answer != null ||
      q.correctOrder != null || q.correctSequence != null || q.rubric != null
    )
  );
}
function parseTestCodeInput(raw) {
  try {
    const { data, repaired } = parseAiJsonLenient(raw);
    const obj = Array.isArray(data) ? { questions: data } : data;
    if (repaired && obj && Array.isArray(obj.questions) && obj.questions.length > 1) {
      const last = obj.questions[obj.questions.length - 1];
      if (!isCompleteParsedQuestion(last)) {
        obj.questions = obj.questions.slice(0, -1);
        obj._salvagedPartial = true;
      }
    }
    return obj;
  } catch (err) {
    const salvaged = salvageObjectsFromBrokenArray(raw).filter(isCompleteParsedQuestion);
    if (salvaged.length > 0) {
      return { questions: salvaged, _salvagedPartial: true };
    }
    throw err;
  }
}


// --- src\views\home.js ---





const SUBJECT_PALETTE = [
  { color: '#5856D6', label: 'Индиго' },
  { color: '#007AFF', label: 'Синий' },
  { color: '#D97706', label: 'Янтарь' },
  { color: '#10B981', label: 'Изумруд' },
  { color: '#FF2D55', label: 'Малиновый' },
  { color: '#0D9488', label: 'Бирюза' },
  { color: '#1D1D1F', label: 'Графит' }
];

const SUBJECT_ICONS = ['pen', 'math', 'landmark', 'scale', 'book', 'spark'];
function renderHomeView(container, nav) {
  const state = store.state;
  const subjects = store.getSubjects();
  const now = new Date();
  const isDemo = store.mode === 'demo';

  let countdownHtml = '';
  if (state.profile.examDate) {
    const diff = Math.ceil((new Date(state.profile.examDate) - now) / (1000 * 60 * 60 * 24));
    if (diff > 0) {
      countdownHtml = `<span class="pill-badge" style="background: rgba(0,0,0,0.05); color: var(--text-secondary);">До ${escapeHtml(state.profile.examLabel || 'экзамена')} · <span class="tabular">${diff} дн.</span></span>`;
    }
  }

  const modeBadgeHtml = isDemo
    ? `<button class="pill-badge" id="btn-mode-pill" style="background:var(--ios-amber-soft); color:var(--ios-amber); cursor:pointer;" title="Переключить в настройках на чистый личный режим">
        Тестовый режим
      </button>`
    : '';

  const resumeSubject = store.getSubject(state.profile.studySubjectId);
  const resumeTopic = resumeSubject ? store.getActiveTopic(resumeSubject.id) : null;

  // Spaced Repetition & Global Blitz
  const dueReviews = store.getDueReviewTopics();
  const globalBlitzAvailable = Boolean(store.buildClosedTopicsBlitzTest(null, 1));

  // School preview
  const rawDayIdx = getTodayWeekdayIndex(now);
  const schoolDayIdx = rawDayIdx > 5 ? 0 : rawDayIdx;
  const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const dayLessons = store.getDaySchedule(schoolDayIdx);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  // Focus, Mistakes & Mocks metrics
  const focusToday = store.getTodayFocusMinutes();
  const focusGoal = state.profile.dailyGoalMinutes || 120;
  const focusPct = Math.min(100, Math.round((focusToday / focusGoal) * 100));
  const mistakesCount = (state.mistakes || []).length;
  const allMocks = store.getMockExams();
  const latestMock = allMocks.length ? allMocks[allMocks.length - 1] : null;
  const latestMockSubj = latestMock ? store.getSubject(latestMock.subjectId) : null;
  const totalFipiPacks = subjects.reduce((acc, s) => acc + store.getFipiTestsForSubject(s.id).length, 0);

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">${escapeHtml(formatRussianDate(now))}</div>
          <h1 class="large-title">${getGreeting(now)}</h1>
        </div>
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          ${modeBadgeHtml}
          ${countdownHtml}
          <button class="btn btn-soft btn-sm" id="btn-quick-focus" title="Запустить фокус-сессию">
            <span style="width:16px;height:16px;display:inline-flex;">${ICONS.timer}</span>
            <span>Фокус</span>
          </button>
        </div>
      </header>

      <div class="study-selector">
        <label for="today-subject">Сейчас изучаю</label>
        <select id="today-subject" class="ege-input" ${subjects.length ? '' : 'disabled'}>
          <option value="" disabled ${resumeSubject ? '' : 'selected'}>Выберите предмет</option>
          ${subjects.map(s => `<option value="${escapeHtml(s.id)}" ${s === resumeSubject ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
        </select>
      </div>
      ${
        resumeSubject && resumeTopic
          ? renderResumeCard(resumeSubject, resumeTopic)
          : renderCleanPersonalWelcomeCard(resumeSubject)
      }

      ${
        dueReviews.length > 0 || globalBlitzAvailable
          ? renderSpacedRepetitionSection(dueReviews, globalBlitzAvailable)
          : ''
      }

      <div class="section-header">
        <h2 class="section-title">Самостоятельное обучение</h2>
        <div class="study-actions">
          <button class="section-link" id="find-notes">Поиск в конспектах</button>
          <button class="section-link" id="btn-add-subject">+ Предмет</button>
        </div>
      </div>

      <div class="subjects-grid">
        ${subjects.map((subj) => renderSubjectCard(subj)).join('')}
      </div>

      <div class="section-header">
        <h2 class="section-title">Школа, фокус и пробники</h2>
        <button class="section-link" id="btn-goto-schedule">Расписание →</button>
      </div>

      <div class="split-grid">
        <!-- School Today Widget -->
        <div class="card" style="padding: 16px 18px;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:18px;height:18px;color:var(--ios-blue);display:inline-flex;">${ICONS.calendar}</span>
              <span style="font-weight:650; font-size:15.5px;">Школа · ${rawDayIdx > 5 ? 'На понедельник' : dayNames[schoolDayIdx]}</span>
            </div>
            <span class="micro-tag tabular">${dayLessons.length} ур.</span>
          </div>

          ${
            dayLessons.length === 0
              ? `<div style="padding:14px 0; color:var(--text-secondary); font-size:14px;">
                  Расписание на этот день пусто.
                  <button class="section-link" id="btn-empty-sched" style="display:block; margin-top:6px;">Заполнить расписание →</button>
                </div>`
              : `<div style="display:flex; flex-direction:column; gap:9px;">
                  ${dayLessons
                    .slice(0, 4)
                    .map((les) => {
                      const sMin = parseTimeMinutes(les.start);
                      const eMin = parseTimeMinutes(les.end);
                      const isLive = rawDayIdx <= 5 && nowMin >= sMin && nowMin <= eMin;
                      return `
                        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:7px 9px; border-radius:11px; background:${isLive ? 'rgba(0,122,255,0.07)' : 'var(--bg-subtle)'};">
                          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                            <span class="tabular" style="font-size:12.5px; font-weight:600; color:${isLive ? 'var(--ios-blue)' : 'var(--text-secondary)'}; width:40px; flex-shrink:0;">${escapeHtml(les.start)}</span>
                            <div style="min-width:0;">
                              <div style="font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                ${escapeHtml(les.title)}
                              </div>
                              ${
                                les.hw
                                  ? `<div style="font-size:12px; color:${les.hwDone ? 'var(--text-tertiary)' : 'var(--text-secondary)'}; text-decoration:${les.hwDone ? 'line-through' : 'none'}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">ДЗ: ${escapeHtml(les.hw)}</div>`
                                  : ''
                              }
                            </div>
                          </div>
                          <span class="micro-tag" style="background:#fff; flex-shrink:0;">каб. ${escapeHtml(les.room || '—')}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>

        <!-- Focus, Mistakes & Mocks Column -->
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div class="card" style="padding: 15px 18px;">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <span style="font-weight:650; font-size:15px;">Чистый фокус сегодня</span>
              <span class="tabular" style="font-size:13.5px; font-weight:600; color:var(--ios-blue);">${focusToday} / ${focusGoal} мин</span>
            </div>
            <div class="progress-track" style="height:7px; margin-bottom:10px;">
              <div class="progress-fill" style="width:${focusPct}%; background:var(--ios-blue);"></div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-soft btn-sm" style="flex:1;" data-start-pomo="25">25 мин</button>
              <button class="btn btn-soft btn-sm" style="flex:1;" data-start-pomo="50">50 мин</button>
            </div>
          </div>

          <div class="card card-interactive" id="card-mocks-jump" style="padding: 14px 18px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-size:15px; font-weight:650; margin-bottom:2px;">Пробники ФИПИ и нарешка №</div>
              <div style="font-size:13px; color:var(--text-secondary);">
                ${
                  latestMock
                    ? `${escapeHtml(latestMockSubj?.shortName || 'ЕГЭ')}: <b>${latestMock.secondaryScore}</b> б.${totalFipiPacks > 0 ? ` · В базе ФИПИ: ${totalFipiPacks}` : ' · Варианты по блокам'}`
                    : totalFipiPacks > 0
                      ? `Сгенерировано вариантов и пачек ФИПИ: <b>${totalFipiPacks}</b>`
                      : 'Собери вариант ФИПИ по блокам или пачку одного №'
                }
              </div>
            </div>
            <span class="pill-badge tabular" style="background:var(--ios-blue-soft); color:var(--ios-blue);">
              ${latestMock ? `${latestMock.secondaryScore} б.` : 'ФИПИ'}
            </span>
          </div>

          <div class="card card-interactive study-actions" id="card-mistakes-vault" style="padding: 14px 18px; justify-content:space-between;">
            <div>
              <div style="font-size:15px; font-weight:650; margin-bottom:2px;">Банк ошибок</div>
              <div style="font-size:13px; color:var(--text-secondary);">
                ${
                  mistakesCount > 0
                    ? `На отработке: <b>${mistakesCount}</b> вопр.`
                    : 'Все ошибки в тестах закрыты'
                }
              </div>
            </div>
            <span class="pill-badge tabular" style="background:${mistakesCount > 0 ? 'var(--ios-red-soft)' : 'var(--ios-green-soft)'}; color:${mistakesCount > 0 ? 'var(--ios-red)' : 'var(--ios-green)'};">
              ${mistakesCount}
            </span>
            ${mistakesCount ? '<button class="btn btn-soft btn-sm" data-clear-mistakes>Очистить отработки</button>' : ''}
          </div>
        </div>
      </div>
    </div>
  `;

  const picker = container.querySelector('#today-subject');
  picker.onchange = () => store.selectStudySubject(picker.value);
  container.querySelector('#find-notes').onclick = () => openNoteSearch(nav);
  const startToday = minutes => {
    if (resumeSubject) return nav.startFocusTimer(minutes, resumeSubject.id);
    if (!subjects.length) return openAddSubjectModal();
    picker.focus();
    showToast('Выберите предмет для фокус-сессии');
  };

  container.querySelector('#btn-mode-pill')?.addEventListener('click', () => {
    nav.navigate('settings');
  });

  container.querySelectorAll('[data-open-subject]').forEach((el) => {
    el.addEventListener('click', () => {
      const subjectId = el.getAttribute('data-open-subject');
      const tab = el.getAttribute('data-target-tab') || 'plan';
      const topicId = el.getAttribute('data-focus-topic');
      if (topicId) store.setActiveTopic(subjectId, topicId, true);
      nav.openSubject(subjectId, tab);
    });
  });

  container.querySelectorAll('[data-home-reviewed]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sid = btn.getAttribute('data-subj');
      const tid = btn.getAttribute('data-home-reviewed');
      const nextDays = store.markTopicReviewed(sid, tid);
      showToast(`Тема освежена! Следующий повтор через ${nextDays || 7} дн.`);
    });
  });

  container.querySelector('#btn-global-blitz')?.addEventListener('click', () => {
    const blitz = store.buildClosedTopicsBlitzTest(null, 7);
    if (!blitz) {
      showToast('В закрытых темах пока нет тестов');
      return;
    }
    nav.openSubject(blitz.subjectId, 'tests', { runBlitz: true, globalBlitz: true });
  });

  container.querySelector('#btn-goto-schedule')?.addEventListener('click', () => {
    nav.navigate('schedule');
  });
  container.querySelector('#btn-empty-sched')?.addEventListener('click', () => {
    nav.navigate('schedule');
  });

  container.querySelector('#card-mocks-jump')?.addEventListener('click', () => {
    nav.navigate('mocks');
  });

  container.querySelector('#btn-add-subject')?.addEventListener('click', () => {
    openAddSubjectModal();
  });

  container.querySelector('#btn-quick-focus')?.addEventListener('click', () => {
    startToday(25);
  });

  container.querySelectorAll('[data-start-pomo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.getAttribute('data-start-pomo'));
      startToday(mins);
    });
  });

  bindClearMistakes(container, null);
  container.querySelector('#card-mistakes-vault')?.addEventListener('click', () => {
    if (mistakesCount === 0) {
      showToast('Ошибок пока нет — реши любой тест во вкладке предмета');
      return;
    }
    const firstMistake = state.mistakes[0];
    nav.openSubject(firstMistake.subjectId, 'tests', { runMistakes: true });
  });
}

function renderSpacedRepetitionSection(dueReviews, globalBlitzAvailable) {
  return `
    <div class="card" style="margin-top:14px; padding:16px 18px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:${dueReviews.length ? '10px' : '0'};">
        <div style="display:flex; align-items:center; gap:9px;">
          <span style="width:18px;height:18px;color:var(--ios-amber);display:inline-flex;">${ICONS.refresh}</span>
          <div>
            <div style="font-size:15.5px; font-weight:650;">Чтобы не выветривалось</div>
            <div style="font-size:12.5px; color:var(--text-secondary);">
              ${
                dueReviews.length > 0
                  ? `Подошёл срок освежить ${dueReviews.length} закрыт${dueReviews.length === 1 ? 'ую тему' : 'ые темы'}`
                  : 'Все закрытые темы повторены вовремя — можно пробежать сборный блиц'
              }
            </div>
          </div>
        </div>

        ${
          globalBlitzAvailable
            ? `<button class="btn btn-soft-blue btn-sm" id="btn-global-blitz">
                <span>Сборный блиц →</span>
              </button>`
            : ''
        }
      </div>

      ${
        dueReviews.length > 0
          ? `<div style="display:flex; flex-direction:column; gap:8px;">
              ${dueReviews
                .slice(0, 3)
                .map(
                  ({ subject, topic, nextIntervalDays }) => `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 12px; border-radius:12px; background:var(--bg-subtle); flex-wrap:wrap;">
                  <div style="min-width:0; flex:1;">
                    <span style="font-size:11.5px; font-weight:650; color:${subject.color};">${escapeHtml(subject.shortName || subject.name)}</span>
                    <div style="font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(topic.title)}</div>
                  </div>
                  <div style="display:flex; gap:6px; flex-shrink:0;">
                    <button class="btn btn-soft btn-sm" style="background:#fff; padding:5px 10px;"
                      data-open-subject="${subject.id}" data-focus-topic="${topic.id}" data-target-tab="notes">
                      Конспект
                    </button>
                    <button class="btn btn-sm" style="background:var(--ios-amber-soft); color:var(--ios-amber); padding:5px 10px;"
                      data-subj="${subject.id}" data-home-reviewed="${topic.id}">
                      Освежил (+${nextIntervalDays}д)
                    </button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

function renderCleanPersonalWelcomeCard(subject) {
  return `
    <section class="resume-hero">
      <h2 class="resume-topic-title">${subject ? escapeHtml(subject.name) : 'С чего начнём?'}</h2>
      <p class="resume-meta">${subject
        ? 'Добавьте первую тему в план, чтобы начать занятие.'
        : 'Выберите предмет выше. Можно заглядывать в другие конспекты и возвращаться к своему занятию.'}</p>
      ${subject ? `<div class="resume-actions">
        <button class="btn btn-primary btn-sm" data-open-subject="${subject.id}" data-target-tab="plan">Открыть план</button>
      </div>` : ''}
    </section>
  `;
}

function renderResumeCard(subject, topic) {
  const hasNote = Boolean(store.getTopicNote(topic.id));
  const testsCount = store.getTestsForModule(subject.id, topic.id).length;
  const topicIndex = subject.topics.findIndex((t) => t.id === topic.id) + 1;

  return `
    <section class="resume-hero">
      <div class="resume-top">
        <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
          <span style="width:14px;height:14px;display:inline-flex;">${ICONS[subject.icon] || ICONS.book}</span>
          <span>${escapeHtml(subject.name)} · Шаг ${topicIndex} из ${subject.topics.length}</span>
        </span>
        <span style="font-size:12.5px; color:var(--text-secondary); font-weight:500;">Текущая тема в плане</span>
      </div>

      <div>
        <h2 class="resume-topic-title">${escapeHtml(topic.title)}</h2>
        <p class="resume-meta">${escapeHtml(topic.module)} · ${hasNote ? 'Конспект начат' : 'Конспект чист'} · Тестов в модуле: ${testsCount}</p>
      </div>

      <div class="resume-actions">
        <button class="btn btn-primary btn-sm" data-open-subject="${subject.id}" data-target-tab="notes">
          <span>Конспект темы</span>
        </button>
        <button class="btn btn-soft-blue btn-sm" data-open-subject="${subject.id}" data-target-tab="tests">
          <span>Тесты (${testsCount})</span>
        </button>
        <button class="btn btn-soft btn-sm" data-open-subject="${subject.id}" data-target-tab="plan">
          <span>План</span>
        </button>
      </div>
    </section>
  `;
}

function renderSubjectCard(subj) {
  const total = subj.topics.length;
  const done = subj.topics.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const activeTopic = store.getActiveTopic(subj.id);
  const dueCnt = store.getDueReviewTopics(subj.id).length;

  return `
    <article class="card card-interactive subject-card" data-open-subject="${subj.id}" data-target-tab="plan">
      <div>
        <div class="subject-card-head">
          <div class="subject-icon" style="background:${subj.softBg}; color:${subj.color};">
            ${ICONS[subj.icon] || ICONS.book}
          </div>
          <div style="display:flex; gap:5px; align-items:center;">
            ${dueCnt > 0 ? `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber);">Повтор: ${dueCnt}</span>` : ''}
            <span class="micro-tag tabular">${done}/${total} тем</span>
          </div>
        </div>
        <div style="margin-top:12px;">
          <h3 class="subject-name">${escapeHtml(subj.name)}</h3>
          <div class="subject-current-topic">
            ${
              activeTopic
                ? `<span style="color:${subj.color}; font-weight:600;">Сейчас:</span> ${escapeHtml(activeTopic.title)}`
                : 'Нажмите, чтобы составить план тем'
            }
          </div>
        </div>
      </div>

      <div class="progress-row">
        <div class="progress-labels tabular">
          <span>Пройдено ${pct}%</span>
          <span>Цель ${subj.targetScore}+</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%; background:${subj.color};"></div>
        </div>
      </div>
    </article>
  `;
}
function openAddSubjectModal() {
  let chosenColor = SUBJECT_PALETTE[0].color;
  let chosenIcon = 'book';

  openModal((sheet, close) => {
    const draw = () => {
      sheet.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
          <h3 style="margin:0; font-size:20px; font-weight:700;">Новый предмет</h3>
          <button class="btn btn-soft btn-sm" id="modal-cancel">Отмена</button>
        </div>

        <div class="form-group">
          <label class="form-label">Название предмета</label>
          <input class="ege-input" id="subj-name-in" placeholder="Например: Английский язык или Физика" autofocus />
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="form-group">
            <label class="form-label">Целевой балл (из 100)</label>
            <input class="ege-input" id="subj-goal-in" type="number" min="1" max="100" value="90" />
          </div>
          <div class="form-group">
            <label class="form-label">Макс. первичный балл</label>
            <input class="ege-input" id="subj-maxp-in" type="number" min="5" max="100" value="50" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Акцентный цвет</label>
          <div class="color-swatches">
            ${SUBJECT_PALETTE.map(
              (sw) => `
              <button type="button" class="color-swatch ${sw.color === chosenColor ? 'selected' : ''}"
                style="background:${sw.color};" data-pick-color="${sw.color}" title="${sw.label}"></button>
            `
            ).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Иконка</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${SUBJECT_ICONS.map(
              (ic) => `
              <button type="button" class="icon-btn" data-pick-icon="${ic}"
                style="width:40px;height:40px; border:${ic === chosenIcon ? '2px solid var(--text-primary)' : '1px solid var(--border-hairline)'};">
                <span style="width:19px;height:19px;display:inline-flex;">${ICONS[ic]}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <button class="btn btn-primary" id="modal-create-subj" style="width:100%; margin-top:8px;">Добавить предмет</button>
      `;

      sheet.querySelector('#modal-cancel').onclick = close;
      sheet.querySelectorAll('[data-pick-color]').forEach((b) => {
        b.onclick = () => {
          chosenColor = b.getAttribute('data-pick-color');
          draw();
        };
      });
      sheet.querySelectorAll('[data-pick-icon]').forEach((b) => {
        b.onclick = () => {
          chosenIcon = b.getAttribute('data-pick-icon');
          draw();
        };
      });
      sheet.querySelector('#modal-create-subj').onclick = () => {
        const name = sheet.querySelector('#subj-name-in').value.trim();
        const targetScore = sheet.querySelector('#subj-goal-in').value;
        const maxPrimary = sheet.querySelector('#subj-maxp-in').value;
        if (!name) {
          showToast('Введите название предмета');
          return;
        }
        store.addSubject({
          name,
          color: chosenColor,
          icon: chosenIcon,
          targetScore,
          maxPrimary
        });
        close();
        showToast(`Предмет «${name}» добавлен`);
      };
    };
    draw();
  });
}


// --- src\views\subject.js ---

function renderSubjectView(container, nav, viewState) {
  const { subjectId, subTab = 'plan', options = {} } = viewState;
  const subject = store.getSubject(subjectId);

  if (!subject) {
    nav.navigate('home');
    return;
  }

  const activeTopic = store.getActiveTopic(subject.id);
  const totalTopics = subject.topics.length;
  const doneTopics = subject.topics.filter((t) => t.completed).length;
  const activeIdx = activeTopic ? subject.topics.findIndex((t) => t.id === activeTopic.id) : -1;

  const noteExists = activeTopic ? Boolean(store.getTopicNote(activeTopic.id)) : false;
  const moduleTests = activeTopic ? store.getTestsForModule(subject.id, activeTopic.id) : [];
  const topicCards = activeTopic ? store.getFlashcards(activeTopic.id) : [];

  container.innerHTML = `
    <div class="ios-topbar">
      <div class="ios-topbar-inner">
        <button class="btn btn-soft btn-sm" id="btn-back-home" aria-label="Сегодня" style="padding:6px 11px;">
          <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
          <span>Сегодня</span>
        </button>

        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
          <span style="width:10px;height:10px;border-radius:50%;background:${subject.color};flex-shrink:0;"></span>
          <span style="font-weight:650; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            <span class="subject-long">${escapeHtml(subject.name)}</span><span class="subject-short">${escapeHtml(subject.shortName || subject.name)}</span>
          </span>
        </div>

        <div style="display:flex; align-items:center; gap:6px;">
          <button class="icon-btn" id="btn-subj-timer" title="Фокус по предмету">
            <span style="width:17px;height:17px;display:inline-flex;">${ICONS.timer}</span>
          </button>
          <button class="icon-btn" id="btn-add-topic" title="Добавить тему в план">
            <span style="width:18px;height:18px;display:inline-flex;">${ICONS.plus}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="page-container" style="padding-top:14px;">
      <div class="segmented-control" role="tablist">
        <button class="segment-btn ${subTab === 'plan' ? 'active' : ''}" data-subtab="plan">
          План <span class="tabular" style="opacity:0.65;">${doneTopics}/${totalTopics}</span>
        </button>
        <button class="segment-btn ${subTab === 'notes' ? 'active' : ''}" data-subtab="notes">
          Конспект ${noteExists ? '•' : ''}
        </button>
        <button class="segment-btn ${subTab === 'tests' ? 'active' : ''}" data-subtab="tests">
          Тесты <span class="tabular" style="opacity:0.65;">${moduleTests.length}</span>
        </button>
        <button class="segment-btn ${subTab === 'cards' ? 'active' : ''}" data-subtab="cards">
          Карточки <span class="tabular" style="opacity:0.65;">${topicCards.length}</span>
        </button>
      </div>

      ${
        activeTopic
          ? `
        <div class="topic-context-bar">
          <div class="topic-context-info">
            <div class="topic-context-label">
              <span style="width:7px;height:7px;border-radius:50%;background:${subject.color};display:inline-block;"></span>
              <span>${activeTopic.parentId ? 'Подтема' : 'Тема'} ${activeIdx + 1} из ${totalTopics}${activeTopic.completed ? ' · Закрыта' : ''}</span>
            </div>
            <div class="topic-context-name">${escapeHtml(activeTopic.title)}</div>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <button class="icon-btn" id="btn-prev-topic" ${activeIdx <= 0 ? 'disabled style="opacity:0.35;"' : ''} title="Предыдущая тема">
              <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
            </button>
            <button class="icon-btn" id="btn-next-topic" ${activeIdx >= totalTopics - 1 ? 'disabled style="opacity:0.35;"' : ''} title="Следующая тема">
              <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronRight}</span>
            </button>
          </div>
        </div>
      `
          : ''
      }

      <div id="subject-tab-mount"></div>
    </div>
  `;

  container.querySelector('#btn-back-home').onclick = () => nav.navigate('home');
  container.querySelector('#btn-subj-timer').onclick = () => nav.startFocusTimer(25, subject.id);
  container.querySelector('#btn-add-topic').onclick = () => openAddTopicModal(subject);

  container.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.onclick = () => {
      nav.openSubject(subject.id, btn.getAttribute('data-subtab'));
    };
  });

  container.querySelector('#btn-prev-topic')?.addEventListener('click', () => {
    if (activeIdx > 0) {
      store.setActiveTopic(subject.id, subject.topics[activeIdx - 1].id);
    }
  });

  container.querySelector('#btn-next-topic')?.addEventListener('click', () => {
    if (activeIdx < totalTopics - 1) {
      store.setActiveTopic(subject.id, subject.topics[activeIdx + 1].id);
    }
  });

  const mount = container.querySelector('#subject-tab-mount');

  // Позволяем запустить блиц даже если в предмете не выбрана открытая тема
  if (subTab === 'tests' && (options.runBlitz || options.runMistakes)) {
    viewState.options = {};
    renderTopicTestsView(mount, subject, activeTopic, options);
    return;
  }

  if (!activeTopic && subTab !== 'plan') {
    mount.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
        <div style="font-weight:650;">В плане предмета пока нет тем</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary);">Добавьте первую тему в план, чтобы вести по ней конспекты, тесты и карточки.</p>
        <button class="btn btn-primary btn-sm" id="btn-empty-create-topic" style="margin-top:6px;">+ Добавить первую тему</button>
        ${subTab === 'notes' ? '<button class="btn btn-soft-blue btn-sm" id="empty-search">Поиск в конспектах</button>' : ''}
      </div>
    `;
    mount.querySelector('#btn-empty-create-topic').onclick = () => openAddTopicModal(subject);
    mount.querySelector('#empty-search')?.addEventListener('click', () => openNoteSearch(nav));
    return;
  }

  if (subTab === 'plan') {
    renderPlanSubTab(mount, subject, activeTopic, nav);
  } else if (subTab === 'notes') {
    viewState.options = {};
    renderTopicNotesEditor(mount, subject, activeTopic, nav, options.noteIndex);
  } else if (subTab === 'tests') {
    renderTopicTestsView(mount, subject, activeTopic, options);
  } else if (subTab === 'cards') {
    renderFlashcardsSubTab(mount, subject, activeTopic);
  }
}

function renderPlanSubTab(mount, subject, activeTopic, nav) {
  const total = subject.topics.length;
  const done = subject.topics.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const canBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));
  const dueList = store.getDueReviewTopics(subject.id);

  const groups = [];
  for (let i = 0; i < subject.topics.length; i++) {
    const t = subject.topics[i];
    let g = groups.find((x) => x.module === t.module);
    if (!g) {
      g = { module: t.module, items: [] };
      groups.push(g);
    }
    g.items.push({ topic: t, index: i });
  }

  const activeIndex = activeTopic ? subject.topics.findIndex((t) => t.id === activeTopic.id) : -1;
  const hasOpenBeforeActive =
    activeIndex > 0 && subject.topics.slice(0, activeIndex).some((t) => !t.completed);

  mount.innerHTML = `
    <div class="card" style="margin-bottom:18px; padding:16px 18px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px; flex-wrap:wrap;">
        <div>
          <div style="font-size:15px; font-weight:650;">Маршрут изучения</div>
          <div style="font-size:13px; color:var(--text-secondary);">
            Тесты доступны из любой темы модуля. Конспекты и карточки у каждой темы свои.
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-soft-blue btn-sm" id="plan-ai">План ЕГЭ с ИИ</button>
          <button class="btn btn-soft btn-sm" id="plan-search">Поиск в конспектах</button>
          ${
            canBlitz
              ? `<button class="btn btn-soft-blue btn-sm" id="btn-plan-blitz">
                  <span style="width:14px;height:14px;display:inline-flex;">${ICONS.refresh}</span>
                  <span>Блиц по закрытым</span>
                </button>`
              : ''
          }
          <span class="pill-badge tabular" style="background:${subject.softBg}; color:${subject.color};">
            ${done} из ${total} (${pct}%)
          </span>
        </div>
      </div>
      <div class="progress-track" style="height:7px;">
        <div class="progress-fill" style="width:${pct}%; background:${subject.color};"></div>
      </div>

      ${
        dueList.length > 0
          ? `<div style="margin-top:11px; padding-top:10px; border-top:1px solid var(--border-hairline); font-size:13px; color:var(--ios-amber); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <span>Пора освежить по кривой памяти: <b>${dueList.length}</b> тем.</span>
              <span style="font-size:12px; color:var(--text-secondary);">Интервалы: 3 → 7 → 21 → 45 дн.</span>
            </div>`
          : ''
      }

      ${
        hasOpenBeforeActive
          ? `
        <div style="margin-top:11px; padding-top:10px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <span style="font-size:13px; color:var(--text-secondary);">Начал сразу с шага ${activeIndex + 1}? Закрой предыдущие темы в 1 тап:</span>
          <button class="btn btn-soft-blue btn-sm" id="btn-close-prev">Закрыть предыдущие</button>
        </div>
      `
          : ''
      }
    </div>

    ${
      groups.length === 0
        ? `<div class="empty-state">
            <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
            <div style="font-weight:650;">План предмета чист</div>
            <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:380px;">
              Составьте свой пошаговый план изучения по блокам или кодификатору.
            </p>
            <button class="btn btn-primary btn-sm" id="btn-empty-plan-add" style="margin-top:6px;">+ Добавить первую тему</button>
          </div>`
        : groups
            .map(
              (group, groupIndex) => `
          <div class="module-group">
            <div class="module-title-row">
              <div>
                <div class="module-title">${escapeHtml(group.module)}</div>
                <small class="study-muted tabular">${group.items.filter(x => x.topic.completed).length} из ${group.items.length}</small>
              </div>
              <div class="study-actions">
                <button class="btn btn-soft-blue btn-sm" data-module-add="${groupIndex}">+ Тема</button>

              </div>
            </div>
            <div class="plan-list">
              ${group.items
                .map(({ topic, index }) => {
                  const isCurrent = activeTopic?.id === topic.id;
                  const hasNote = Boolean(store.getTopicNote(topic.id));
                  const testCnt = store.getTestsForTopic(subject.id, topic.id).length;
                  const cardCnt = store.getFlashcards(topic.id).length;
                  const isEmptyWorkspace = !hasNote && testCnt === 0 && cardCnt === 0;
                  const dueReview = isTopicDueForReview(topic);

                  return `
                    <div class="plan-item ${topic.parentId ? 'plan-child' : ''} ${isCurrent ? 'is-selected' : ''} ${topic.completed ? 'is-completed' : ''}">
                      <button class="plan-check ${topic.completed ? 'completed' : isCurrent ? 'current' : ''}"
                        data-toggle-complete="${topic.id}"
                        title="${topic.completed ? 'Вернуть тему в работу' : 'Закрыть тему'}">
                        <span style="width:13px;height:13px;display:inline-flex;">
                          ${topic.completed ? ICONS.check : ''}
                        </span>
                      </button>

                      <div class="plan-body" data-select-topic="${topic.id}">
                        <div class="plan-topic-title">
                          <span class="tabular" style="color:var(--text-tertiary); font-size:13px; margin-right:5px;">${String(index + 1).padStart(2, '0')}</span>
                          ${escapeHtml(topic.title)}
                        </div>
                        <div class="plan-badges">
                          ${isCurrent ? `<span class="micro-tag current-tag">Сейчас здесь</span>` : ''}
                          ${dueReview ? `<span class="micro-tag" style="background:var(--ios-amber-soft); color:var(--ios-amber); font-weight:600;">Пора освежить</span>` : ''}
                          ${hasNote ? `<span class="micro-tag">Конспект</span>` : ''}
                          ${testCnt > 0 ? `<span class="micro-tag">Тесты: ${testCnt}</span>` : ''}
                          ${cardCnt > 0 ? `<span class="micro-tag">Карточки: ${cardCnt}</span>` : ''}
                          ${isEmptyWorkspace ? `<span class="micro-tag" style="opacity:0.65;">Чистый лист</span>` : ''}
                        </div>
                      </div>

                      <div class="study-actions plan-actions">
                        ${topic.parentId ? '' : `<button class="btn btn-soft btn-sm" data-subtopic="${index}">+ Подтема</button>`}
                        ${
                          dueReview
                            ? `<button class="btn btn-sm" style="background:var(--ios-amber-soft); color:var(--ios-amber);" data-mark-reviewed="${topic.id}" title="Отметить повторение темы">Освежил ✓</button>`
                            : ''
                        }
                        ${
                          isCurrent
                            ? `<button class="btn btn-soft-blue btn-sm" data-open-notes="${topic.id}">К теме →</button>`
                            : `<button class="btn btn-soft btn-sm" data-select-topic="${topic.id}">Выбрать</button>`
                        }
                        <button class="icon-btn" style="width:28px;height:28px;opacity:0.55;" data-delete-topic="${topic.id}" title="Удалить тему">
                          <span style="width:14px;height:14px;display:inline-flex;">${ICONS.trash}</span>
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
            )
            .join('')
    }
  `;

  mount.querySelector('#plan-search').onclick = () => openNoteSearch(nav, subject);
  mount.querySelector('#plan-ai').onclick = () => openStudyPlanModal(subject);
  mount.querySelectorAll('[data-module-add]').forEach(btn => {
    btn.onclick = () => openAddTopicModal(subject, groups[btn.dataset.moduleAdd].module);
  });
  mount.querySelectorAll('[data-subtopic]').forEach(btn => {
    const parent = subject.topics[btn.dataset.subtopic];
    btn.onclick = () => openAddTopicModal(subject, parent.module, parent);
  });
  mount.querySelector('#btn-empty-plan-add')?.addEventListener('click', () =>
    openAddTopicModal(subject)
  );

  mount.querySelector('#btn-plan-blitz')?.addEventListener('click', () => {
    nav.openSubject(subject.id, 'tests', { runBlitz: true });
  });

  mount.querySelector('#btn-close-prev')?.addEventListener('click', () => {
    store.closePreviousAndFocusTopic(subject.id, activeTopic.id);
    showToast('Все предыдущие темы плана закрыты');
  });

  mount.querySelectorAll('[data-mark-reviewed]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tid = btn.getAttribute('data-mark-reviewed');
      const nextDays = store.markTopicReviewed(subject.id, tid);
      showToast(`Отлично! Следующее повторение через ${nextDays || 7} дн.`);
    });
  });

  mount.querySelectorAll('[data-toggle-complete]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.toggleTopicCompleted(subject.id, btn.getAttribute('data-toggle-complete'));
    });
  });

  mount.querySelectorAll('[data-select-topic]').forEach((el) => {
    el.addEventListener('click', () => {
      const tid = el.getAttribute('data-select-topic');
      store.setActiveTopic(subject.id, tid);
      const picked = subject.topics.find((t) => t.id === tid);
      showToast(`Активная тема: ${picked?.title || ''}`);
    });
  });

  mount.querySelectorAll('[data-open-notes]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.openSubject(subject.id, 'notes');
    });
  });

  mount.querySelectorAll('[data-delete-topic]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.deleteTopic;
      const hasChildren = subject.topics.some(t => t.parentId === id);
      if (!confirm(`Убрать тему из плана?${hasChildren ? ' Подтемы останутся самостоятельными темами.' : ''}`)) return;
      store.deleteTopic(subject.id, id);
      showToast('Тема удалена из плана');
    });
  });
}

function openStudyPlanModal(subject) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <h3 style="margin:0;font-size:18px">План ЕГЭ · ${escapeHtml(subject.name)}</h3>
        <button class="btn btn-soft btn-sm" id="plan-close">Закрыть</button>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:16px;font-size:14px">
        <label style="display:flex;align-items:center;gap:8px">
          <input type="checkbox" id="plan-children" style="width:20px;height:20px">
          Добавить по 2–3 подтемы к каждой теме
        </label>
        <details><summary>Посмотреть промпт</summary>
          <textarea class="ege-input" aria-label="Промпт ИИ" readonly rows="6" id="plan-text"></textarea>
        </details>
        <button class="btn btn-soft-blue" id="plan-copy">Скопировать промпт</button>
        <label for="plan-response">Отправьте промпт в чат с ИИ и вставьте сюда ответ в формате JSON.</label>
        <textarea class="ege-input" id="plan-response" rows="5" placeholder="Ответ ИИ"></textarea>
        <div style="color:var(--text-secondary)" id="plan-info"></div>
        <div aria-live="polite" id="plan-preview" style="overflow-wrap:anywhere"></div>
        <button class="btn btn-primary" id="plan-submit">Проверить план</button>
      </div>`;
    const find = selector => sheet.querySelector(selector);
    const toggle = find('#plan-children');
    const prompt = find('#plan-text');
    const response = find('#plan-response');
    const preview = find('#plan-preview');
    const submit = find('#plan-submit');
    const preference = 'focus.planSubtopics';
    try { toggle.checked = localStorage.getItem(preference) === 'true'; } catch {}
    let modules;
    function resetPreview() {
      modules = null;
      preview.textContent = '';
      submit.textContent = 'Проверить план';
      submit.disabled = !response.value.trim();
    }
    function updatePrompt() {
      prompt.value = buildPlanPrompt(subject, toggle.checked);
      find('#plan-info').textContent = 'Существующие темы и прогресс сохранятся. Совпадения внутри модуля пропускаются.' +
        (toggle.checked ? '' : ' Подтемы из ответа не добавятся.');
      resetPreview();
    }
    updatePrompt();
    toggle.onchange = () => {
      try { localStorage.setItem(preference, String(toggle.checked)); } catch {}
      updatePrompt();
    };
    find('#plan-close').onclick = close;
    find('#plan-copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(prompt.value);
        showToast('Промпт плана скопирован');
      } catch {
        find('details').open = true;
        prompt.focus();
        prompt.select();
        showToast('Скопируйте выделенный промпт вручную');
      }
    };
    response.oninput = resetPreview;
    submit.onclick = () => {
      try {
        if (modules) {
          const added = store.importStudyPlan(subject.id, modules);
          close();
          showToast(added ? `Добавлено пунктов плана — ${added}` : 'Все пункты уже есть в плане');
          return;
        }
        modules = parseStudyPlan(response.value, subject.id, toggle.checked);
        preview.innerHTML = modules.map(m => `<details style="margin-bottom:8px">
          <summary><b>${escapeHtml(m.title)}</b> · тем — ${m.topics.length}</summary>
          <ol>${m.topics.map(t => `<li>${escapeHtml(t.title)}
            ${t.subtopics.length ? `<ul>${t.subtopics.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>` : ''}
          </li>`).join('')}</ol></details>`).join('');
        submit.textContent = 'Добавить в план';
      } catch (error) {
        resetPreview();
        preview.textContent = error.message;
      }
    };
  });
}

function renderFlashcardsSubTab(mount, subject, activeTopic) {
  let cards = store.getFlashcards(activeTopic.id);
  let idx = 0;
  let flipped = false;

  const makeCardsPrompt = () => `Создай набор карточек активного припоминания (термины, даты, формулы, исключения) по предмету «${subject.name}» на тему «${activeTopic.title}».
Верни ТОЛЬКО валидный JSON-массив строго такого формата (формулы можно писать в LaTeX внутри $...$):

[
  { "front": "Термин / Дата / Формула", "back": "Точный краткий ответ" }
]`;
  const copyCardsAiPrompt = () => {
    const prompt = makeCardsPrompt();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(prompt).then(() => showToast('Промпт ИИ для карточек скопирован'));
    } else {
      openPromptReadonlyModal('Промпт ИИ для карточек', prompt);
    }
  };

  const openPasteCardsModal = () => {
    openModal((sheet, close) => {
      sheet.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0; font-size:19px;">Вставить карточки кодом (JSON)</h3>
          <button class="btn btn-soft btn-sm" id="pfc-cancel">Отмена</button>
        </div>
        <textarea class="ege-input" id="pfc-area" rows="8" style="font-family:var(--font-mono); font-size:13px;"
          placeholder='[\n  { "front": "988 год", "back": "Крещение Руси" }\n]'></textarea>
        <button class="btn btn-primary" id="pfc-save" style="width:100%; margin-top:12px;">Импортировать в тему</button>
      `;
      sheet.querySelector('#pfc-cancel').onclick = close;
      sheet.querySelector('#pfc-save').onclick = () => {
        const raw = sheet.querySelector('#pfc-area').value.trim();
        try {
          const { data } = parseAiJsonLenient(raw);
          const arr = Array.isArray(data) ? data : data?.cards;
          const count = store.importFlashcardsFromAi(activeTopic.id, arr);
          close();
          draw();
          showToast(`Добавлено карточек: ${count}`);
        } catch (err) {
          const salvaged = salvageObjectsFromBrokenArray(raw);
          if (salvaged.length > 0) {
            const count = store.importFlashcardsFromAi(activeTopic.id, salvaged);
            close();
            draw();
            showToast(`Восстановлено и добавлено карточек: ${count}`);
          } else {
            showToast(`Ошибка JSON: ${err.message}`);
          }
        }
      };
    });
  };

  const draw = () => {
    cards = store.getFlashcards(activeTopic.id);
    if (idx >= cards.length) idx = Math.max(0, cards.length - 1);

    mount.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
        <div>
          <div style="font-size:16px; font-weight:650;">Карточки темы</div>
          <div style="font-size:13px; color:var(--text-secondary);">Поддерживаются мат. формулы через <code>$...$</code> и пачечный импорт от ИИ</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="btn-fc-ai-prompt">Промпт ИИ</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-fc-ai-paste">+ Код ИИ</button>
          <button class="btn btn-primary btn-sm" id="btn-new-card">+ Вручную</button>
        </div>
      </div>

      ${
        cards.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.layers}</div>
          <div style="font-weight:650;">По этой теме пока нет карточек</div>
          <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:410px;">
            Тема «${escapeHtml(activeTopic.title)}» пуста. Сгенерируйте колоду карточек через ИИ или добавьте вручную.
          </p>
          <div style="display:flex; gap:8px; margin-top:6px;">
            <button class="btn btn-soft-blue btn-sm" id="btn-empty-fc-prompt">Промпт ИИ</button>
            <button class="btn btn-primary btn-sm" id="btn-empty-fc-paste">+ Вставить код карточек</button>
          </div>
        </div>
      `
          : `
        <div class="flashcard-stage" id="flashcard-box">
          <span class="micro-tag" style="margin-bottom:12px;">
            ${flipped ? 'Ответ / Оборот' : 'Вопрос / Термин'} · ${idx + 1} из ${cards.length}
          </span>
          <div style="font-size:${flipped ? '18px' : '22px'}; font-weight:${flipped ? '550' : '700'}; line-height:1.45; max-width:520px;">
            ${renderRichTextWithMath(flipped ? cards[idx].back : cards[idx].front)}
          </div>
          <div style="font-size:12.5px; color:var(--text-tertiary); margin-top:18px;">
            Нажмите на карточку, чтобы перевернуть
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:14px; gap:10px;">
          <button class="btn btn-soft btn-sm" id="fc-prev" ${idx === 0 ? 'disabled style="opacity:0.4;"' : ''}>← Назад</button>
          <button class="btn btn-soft btn-sm" id="fc-del" style="color:var(--ios-red);">Удалить</button>
          <button class="btn btn-soft btn-sm" id="fc-next" ${idx >= cards.length - 1 ? 'disabled style="opacity:0.4;"' : ''}>Дальше →</button>
        </div>
      `
      }
    `;

    const openCardModal = () => {
      openModal((sheet, close) => {
        sheet.innerHTML = `
          <h3 style="margin:0 0 14px; font-size:19px;">Новая карточка темы</h3>
          <div class="form-group">
            <label class="form-label">Лицевая сторона (можно формулу в $...$)</label>
            <input class="ege-input" id="fc-front-in" placeholder="Например: Полюдье или $\\sin 2x$" />
          </div>
          <div class="form-group">
            <label class="form-label">Оборот (определение, правило, ответ)</label>
            <textarea class="ege-input" id="fc-back-in" rows="3" placeholder="Краткий точный ответ..."></textarea>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-soft" id="fc-cancel" style="flex:1;">Отмена</button>
            <button class="btn btn-primary" id="fc-save" style="flex:1;">Сохранить</button>
          </div>
        `;
        sheet.querySelector('#fc-cancel').onclick = close;
        sheet.querySelector('#fc-save').onclick = () => {
          const f = sheet.querySelector('#fc-front-in').value.trim();
          const b = sheet.querySelector('#fc-back-in').value.trim();
          if (!f || !b) {
            showToast('Заполните обе стороны карточки');
            return;
          }
          store.addFlashcard(activeTopic.id, f, b);
          close();
          draw();
        };
      });
    };

    mount.querySelector('#btn-new-card')?.addEventListener('click', openCardModal);
    addStudyButton(mount.querySelector('#btn-fc-ai-prompt'), 'Создать карточки', () => ({
      cards: true, prompt: makeCardsPrompt(), context: activeTopic.title,
      save(list) {
        const added = store.importFlashcardsFromAi(activeTopic.id,list);
        draw();
        showToast('Добавлено карточек — ' + added);
      }
    }));
    mount.querySelector('#btn-fc-ai-prompt')?.addEventListener('click', copyCardsAiPrompt);
    mount.querySelector('#btn-empty-fc-prompt')?.addEventListener('click', copyCardsAiPrompt);
    mount.querySelector('#btn-fc-ai-paste')?.addEventListener('click', openPasteCardsModal);
    mount.querySelector('#btn-empty-fc-paste')?.addEventListener('click', openPasteCardsModal);

    mount.querySelector('#flashcard-box')?.addEventListener('click', () => {
      flipped = !flipped;
      draw();
    });
    mount.querySelector('#fc-prev')?.addEventListener('click', () => {
      if (idx > 0) {
        idx--;
        flipped = false;
        draw();
      }
    });
    mount.querySelector('#fc-next')?.addEventListener('click', () => {
      if (idx < cards.length - 1) {
        idx++;
        flipped = false;
        draw();
      }
    });
    mount.querySelector('#fc-del')?.addEventListener('click', () => {
      store.deleteFlashcard(activeTopic.id, cards[idx].id);
      flipped = false;
      draw();
    });
  };

  draw();
}

function openAddTopicModal(subject, selectedModule, parent) {
  const existingModules = [...new Set(subject.topics.map(t => t.module))];
  const defaultModule = selectedModule || existingModules.at(-1) || 'Блок 1 · Основной';

  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <h3 style="margin:0; font-size:19px;">${parent ? 'Добавить подтему' : 'Добавить тему в план'}</h3>
        <button class="btn btn-soft btn-sm" id="top-cancel">Отмена</button>
      </div>

      <div class="form-group">
        <label class="form-label">Блок / Модуль</label>
        <input class="ege-input" id="top-mod-in" value="${escapeHtml(defaultModule)}" list="existing-mods" ${parent ? 'readonly' : ''} />
        ${parent ? `<p class="study-muted">Тема · ${escapeHtml(parent.title)}</p>` : ''}
        <datalist id="existing-mods">
          ${existingModules.map((m) => `<option value="${escapeHtml(m)}"></option>`).join('')}
        </datalist>
      </div>

      <div class="form-group">
        <label class="form-label">Название ${parent ? 'подтемы' : 'темы'}</label>
        <input class="ege-input" id="top-title-in" placeholder="Например: Задание 12 — личные окончания глаголов" autofocus />
      </div>

      <label style="display:flex; align-items:center; gap:9px; font-size:14px; margin-bottom:16px; cursor:pointer;">
        <input type="checkbox" id="top-make-active" checked />
        <span>Сразу сделать текущей активной темой</span>
      </label>

      <button class="btn btn-primary" id="top-save" style="width:100%;">Добавить в маршрут</button>
    `;

    sheet.querySelector('#top-cancel').onclick = close;
    sheet.querySelector('#top-save').onclick = () => {
      const title = sheet.querySelector('#top-title-in').value.trim();
      const module = sheet.querySelector('#top-mod-in').value.trim();
      const makeActive = sheet.querySelector('#top-make-active').checked;
      if (!title) {
        showToast('Введите название темы');
        return;
      }
      store.addTopic(subject.id, { title, module, makeActive, parentId:parent?.id });
      close();
      showToast(parent ? 'Подтема добавлена' : 'Тема добавлена в план');
    };
  });
}


// --- src\views\mocks.js ---







let selectedMockSubjectId = null;
let activeMocksSubTab = 'variants'; // 'variants' | 'drills' | 'stats'

// Состояние конструктора по каждому предмету (сохраняется на время сессии)
const builderStateBySubject = Object.create(null);

function getSubjectBuilderState(subject, blueprint) {
  if (!builderStateBySubject[subject.id]) {
    builderStateBySubject[subject.id] = {
      variantFullMode: true,
      selectedBlockIds: blueprint.blocks.map((b) => b.id),
      partScope: 'all', // 'all' | 'part1' | 'part2'
      variantDifficulty: 'standard',
      variantWishes: '',

      drillTaskNum: blueprint.tasks[0]?.num || 1,
      drillSubBlockIds: [], // пустой массив = все блоки/подтемы этого номера
      drillCount: 10,
      drillDifficulty: 'standard',
      drillWishes: '',
      drillListFilterNum: 'all'
    };
  }
  const st = builderStateBySubject[subject.id];
  const validBlockIds = new Set(blueprint.blocks.map((b) => b.id));
  st.selectedBlockIds = st.selectedBlockIds.filter((id) => validBlockIds.has(id));
  if (st.variantFullMode || st.selectedBlockIds.length === 0) {
    if (st.variantFullMode) st.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    else if (blueprint.blocks[0]) st.selectedBlockIds = [blueprint.blocks[0].id];
  }
  if (!blueprint.tasks.some((t) => t.num === Number(st.drillTaskNum))) {
    st.drillTaskNum = blueprint.tasks[0]?.num || 1;
  }
  return st;
}

const QUESTION_TYPE_LABELS = {
  text: 'Краткий ответ (бланк № 1)',
  multiple: 'Множественный выбор',
  matching: 'Соответствие',
  sequence: 'Последовательность',
  single: 'Выбор 1 ответа',
  self_check: 'Развёрнутый ответ (Часть 2)'
};
function renderMocksView(container) {
  const subjects = store.getSubjects();
  if (!subjects.length) {
    container.innerHTML = `<div class="page-container"><div class="empty-state"><p>Сначала добавьте хотя бы один предмет.</p></div></div>`;
    return;
  }

  if (!selectedMockSubjectId || !subjects.some((s) => s.id === selectedMockSubjectId)) {
    const withContent = subjects.find(
      (s) => store.getFipiTestsForSubject(s.id).length > 0 || store.getMockExams(s.id).length > 0
    );
    selectedMockSubjectId = withContent?.id || store.state.profile.lastSubjectId || subjects[0].id;
    if (!subjects.some((s) => s.id === selectedMockSubjectId)) {
      selectedMockSubjectId = subjects[0].id;
    }
  }

  const activeSubject = store.getSubject(selectedMockSubjectId);
  const blueprint = getFipiBlueprintForSubject(activeSubject);
  const bState = getSubjectBuilderState(activeSubject, blueprint);

  const variantTests = store.getFipiTestsForSubject(activeSubject.id, 'variants');
  const drillTests = store.getFipiTestsForSubject(activeSubject.id, 'number_drill');
  const mocks = store.getMockExams(activeSubject.id);
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === activeSubject.id);

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header" style="display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <div>
          <div class="eyebrow-date">КИМ ФИПИ · БЛОКИ · ШКАЛА 100 БАЛЛОВ</div>
          <h1 class="large-title">Пробники ЕГЭ</h1>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="btn-show-scale">Шкала 100 б.</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-header-paste-fipi">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить код</span>
          </button>
          <button class="btn btn-primary btn-sm" id="btn-add-mock">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.plus}</span>
            <span>Записать балл</span>
          </button>
        </div>
      </header>

      <!-- Subject Segmented Switcher -->
      <div class="segmented-control" style="margin-bottom:12px;">
        ${subjects
          .map((s) => {
            const totalItems =
              store.getFipiTestsForSubject(s.id).length + store.getMockExams(s.id).length;
            return `
              <button class="segment-btn ${s.id === activeSubject.id ? 'active' : ''}" data-mock-subj="${escapeHtml(s.id)}">
                <span style="width:8px;height:8px;border-radius:50%;background:${s.color};"></span>
                <span>${escapeHtml(s.shortName || s.name)}</span>
                <span class="tabular" style="opacity:0.6;">${totalItems}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <!-- Mode Sub-Tabs -->
      <div class="segmented-control" style="margin-bottom:16px;">
        <button class="segment-btn ${activeMocksSubTab === 'variants' ? 'active' : ''}" data-mocks-subtab="variants">
          <span>Варианты ФИПИ</span>
          <span class="tabular" style="opacity:0.65;">${variantTests.length}</span>
        </button>
        <button class="segment-btn ${activeMocksSubTab === 'drills' ? 'active' : ''}" data-mocks-subtab="drills">
          <span>По номеру ЕГЭ</span>
          <span class="tabular" style="opacity:0.65;">${drillTests.length}</span>
        </button>
        <button class="segment-btn ${activeMocksSubTab === 'stats' ? 'active' : ''}" data-mocks-subtab="stats">
          <span>График 100 б.</span>
          <span class="tabular" style="opacity:0.65;">${mocks.length}</span>
        </button>
      </div>

      ${mistakeBankCard(activeSubject, subjectMistakes.length)}

      <div id="mocks-body-mount"></div>
    </div>
  `;

  container.querySelectorAll('[data-mock-subj]').forEach((btn) => {
    btn.onclick = () => {
      selectedMockSubjectId = btn.getAttribute('data-mock-subj');
      renderMocksView(container);
    };
  });

  container.querySelectorAll('[data-mocks-subtab]').forEach((btn) => {
    btn.onclick = () => {
      activeMocksSubTab = btn.getAttribute('data-mocks-subtab');
      renderMocksView(container);
    };
  });

  container.querySelector('#btn-add-mock').onclick = () => openAddMockModal(activeSubject);
  container.querySelector('#btn-show-scale').onclick = () => openScaleTableModal(activeSubject);
  container.querySelector('#btn-header-paste-fipi').onclick = () => {
    const defaultKind =
      activeMocksSubTab === 'drills'
        ? 'number_drill'
        : bState.variantFullMode && bState.partScope === 'all'
          ? 'full_mock'
          : 'block_mock';
    openPasteFipiCodeModal(container, activeSubject, blueprint, bState, defaultKind);
  };

  const bodyMount = container.querySelector('#mocks-body-mount');

  const launchMistakesInMocks = () => {
    const freshMistakes = (store.state.mistakes || []).filter(
      (m) => m.subjectId === activeSubject.id
    );
    if (!freshMistakes.length) {
      showToast('Все ошибки по этому предмету закрыты!');
      renderMocksView(container);
      return;
    }
    const mistakeTest = {
      id: `mistakes_${activeSubject.id}`,
      subjectId: activeSubject.id,
      isMistakeDrill: true,
      title: `Работа над ошибками · ${activeSubject.shortName || activeSubject.name}`,
      description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
      questions: freshMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
    };
    container.querySelector('[data-mistake-bank]')?.remove();
    renderActiveTestRunner(bodyMount, activeSubject, null, mistakeTest, 'practice', {
      exitLabel: 'К пробникам',
      backResultsLabel: 'К пробникам',
      onExit: () => renderMocksView(container),
      onDrillMistakes: () => launchMistakesInMocks()
    });
  };

  bindClearMistakes(container, activeSubject);
  container.querySelector('[data-drill-mistakes]')?.addEventListener('click', launchMistakesInMocks);

  if (activeMocksSubTab === 'variants') {
    renderFipiVariantsSection(bodyMount, container, activeSubject, blueprint, bState, variantTests, launchMistakesInMocks);
  } else if (activeMocksSubTab === 'drills') {
    renderFipiSingleNumberSection(bodyMount, container, activeSubject, blueprint, bState, drillTests, launchMistakesInMocks);
  } else {
    renderMockStatsSection(bodyMount, container, activeSubject, mocks);
  }
}

function copyPromptWithFallback(promptText, toastLabel, modalTitle) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(promptText).then(
      () => showToast(toastLabel),
      () => openPromptPreviewModal(promptText, modalTitle)
    );
  } else {
    openPromptPreviewModal(promptText, modalTitle);
  }
}

function renderFipiVariantsSection(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  variantTests,
  launchMistakesFn
) {
  const isFullBlocks = bState.selectedBlockIds.length >= blueprint.blocks.length;
  const resolvedTasks = resolveVariantTasks(blueprint, bState.selectedBlockIds, bState.partScope);
  const resolvedPrimary = resolvedTasks.reduce((s, t) => s + (t.points || 1), 0);
  const taskNumsPreview =
    resolvedTasks.length > 0
      ? resolvedTasks.length === blueprint.totalTasks
        ? `Все задания № 1–${blueprint.totalTasks}`
        : `Задания ЕГЭ: ${formatNumberRanges(resolvedTasks.map((t) => t.num))}`
      : 'Нет заданий в выбранной части — переключите охват частей или добавьте блок';

  mount.innerHTML = `
    <div class="card fipi-builder-card" style="margin-bottom:18px; padding:18px 20px;">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
              <span>${escapeHtml(blueprint.examName)} · ФИПИ</span>
            </span>
            <span class="micro-tag tabular">КИМ: ${blueprint.totalTasks} зад. · ${blueprint.maxPrimary} перв. б.</span>
          </div>
          <h2 style="margin:8px 0 3px; font-size:18.5px; font-weight:700; letter-spacing:-0.018em;">
            Конструктор пробника ЕГЭ
          </h2>
          <div style="font-size:13px; color:var(--text-secondary);">
            Выберите блоки ФИПИ и нажмите «Создать пробник». Перед сохранением можно проверить задания и ответы.
          </div>
        </div>
      </div>

      <!-- Full vs By Blocks Switch -->
      <div class="fipi-mode-pills" style="margin-bottom:14px;">
        <button type="button" class="fipi-choice-pill ${bState.variantFullMode ? 'active' : ''}" id="btn-mode-full-kim">
          <span style="font-weight:700;">Полноценный вариант (все блоки ФИПИ)</span>
          <small>Вся структура реального экзамена</small>
        </button>
        <button type="button" class="fipi-choice-pill ${!bState.variantFullMode ? 'active' : ''}" id="btn-mode-custom-blocks">
          <span style="font-weight:700;">По конкретным блокам ФИПИ</span>
          <small>Выбери 1 или несколько разделов кодификатора</small>
        </button>
      </div>

      <!-- Blocks Selector -->
      <div style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
          <span class="form-label" style="margin:0;">
            ${bState.variantFullMode ? 'Включены все блоки кодификатора ФИПИ:' : `Выбери блоки ФИПИ (${bState.selectedBlockIds.length} из ${blueprint.blocks.length}):`}
          </span>
          ${
            !bState.variantFullMode
              ? `<div style="display:flex; gap:8px;">
                  <button type="button" class="section-link" style="font-size:12.5px;" id="btn-blocks-all">Выбрать все</button>
                  <button type="button" class="section-link" style="font-size:12.5px; color:var(--text-secondary);" id="btn-blocks-first">Оставить 1-й</button>
                </div>`
              : ''
          }
        </div>

        <div class="fipi-blocks-grid">
          ${blueprint.blocks
            .map((blk) => {
              const checked = bState.selectedBlockIds.includes(blk.id);
              const numsBadge = Array.isArray(blk.taskNumbers) && blueprint.blockSelectionStyle === 'structural'
                ? `№ ${formatNumberRanges(blk.taskNumbers)}`
                : Array.isArray(blk.part1Tasks)
                  ? `Ч.1: № ${formatNumberRanges(blk.part1Tasks)} + Ч.2`
                  : '';
              return `
                <button type="button" class="fipi-block-tile ${checked ? 'selected' : ''}" data-toggle-fipi-block="${escapeHtml(blk.id)}">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; width:100%;">
                    <span class="micro-tag" style="background:${checked ? subject.softBg : 'var(--bg-subtle)'}; color:${checked ? subject.color : 'var(--text-secondary)'}; font-weight:650;">
                      ${escapeHtml(blk.code)}${numsBadge ? ` · ${escapeHtml(numsBadge)}` : ''}
                    </span>
                    <span class="fipi-tile-check ${checked ? 'on' : ''}">${checked ? ICONS.check : ''}</span>
                  </div>
                  <div class="fipi-block-title">${escapeHtml(blk.title)}</div>
                  <div class="fipi-block-sub">${escapeHtml(blk.subtitle || '')}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Part Scope & Difficulty -->
      <div class="fipi-controls-row" style="margin-bottom:12px;">
        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">Части КИМ</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.partScope === 'all' ? 'active' : ''}" data-part-scope="all">Ч.1 + Ч.2 (весь)</button>
            <button type="button" class="fipi-chip ${bState.partScope === 'part1' ? 'active' : ''}" data-part-scope="part1">Только Часть 1</button>
            <button type="button" class="fipi-chip ${bState.partScope === 'part2' ? 'active' : ''}" data-part-scope="part2">Только Часть 2</button>
          </div>
        </div>

        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">Сложность ФИПИ</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'basic' ? 'active' : ''}" data-var-diff="basic">База ФИПИ</button>
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'standard' ? 'active' : ''}" data-var-diff="standard">Реальный ЕГЭ</button>
            <button type="button" class="fipi-chip ${bState.variantDifficulty === 'hard' ? 'active' : ''}" data-var-diff="hard">С ловушками / Гробы</button>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <input class="ege-input" id="inp-variant-wishes" value="${escapeHtml(bState.variantWishes)}"
          style="font-size:14px; padding:10px 13px;"
          placeholder="Доп. уточнение для ИИ (необязательно): напр. сложный текст про науку, кредиты с таблицей..." />
      </div>

      <!-- Summary & Prompt Actions -->
      <div class="fipi-summary-bar">
        <div>
          <div style="font-size:14px; font-weight:650;" class="tabular">
            ${isFullBlocks && bState.partScope === 'all' ? 'Полноценный пробник ФИПИ' : 'Сборка по блокам ФИПИ'} ·
            <span style="color:${subject.color};">${resolvedTasks.length} зад. · ${resolvedPrimary} перв. б.</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${escapeHtml(taskNumsPreview)}
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-preview-var-prompt" title="Открыть и посмотреть текст промпта">
            Текст промпта
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-copy-var-prompt" ${resolvedTasks.length === 0 ? 'disabled style="opacity:0.45;"' : ''}>
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
            <span>Скопировать промпт ФИПИ</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-paste-var-json">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить вариант</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Saved Interactive Variants List -->
    <div class="section-header" style="margin-top:8px;">
      <h2 class="section-title">Мои пробники ФИПИ (${variantTests.length})</h2>
    </div>

    ${
      variantTests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.spark}</div>
        <div style="font-size:17px; font-weight:650;">Пока нет интерактивных вариантов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:460px;">
          Нажмите «Создать пробник» или вставьте готовый вариант через JSON.
        </p>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${variantTests
          .map((t) => renderFipiTestCard(t, subject))
          .join('')}
      </div>
    `
    }
  `;

  mount.querySelector('#inp-variant-wishes')?.addEventListener('input', (e) => {
    bState.variantWishes = e.target.value;
  });

  mount.querySelector('#btn-mode-full-kim').onclick = () => {
    bState.variantFullMode = true;
    bState.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    renderMocksView(rootContainer);
  };

  mount.querySelector('#btn-mode-custom-blocks').onclick = () => {
    bState.variantFullMode = false;
    if (bState.selectedBlockIds.length >= blueprint.blocks.length && blueprint.blocks.length > 1) {
      bState.selectedBlockIds = [blueprint.blocks[0].id];
    }
    renderMocksView(rootContainer);
  };

  mount.querySelector('#btn-blocks-all')?.addEventListener('click', () => {
    bState.selectedBlockIds = blueprint.blocks.map((b) => b.id);
    bState.variantFullMode = true;
    renderMocksView(rootContainer);
  });

  mount.querySelector('#btn-blocks-first')?.addEventListener('click', () => {
    bState.variantFullMode = false;
    bState.selectedBlockIds = [blueprint.blocks[0].id];
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-toggle-fipi-block]').forEach((tile) => {
    tile.onclick = () => {
      const bid = tile.getAttribute('data-toggle-fipi-block');
      if (bState.variantFullMode) {
        // Клик по конкретному блоку в режиме «Все блоки» сразу фокусирует этот блок для сборки по блокам
        bState.variantFullMode = false;
        bState.selectedBlockIds = [bid];
      } else {
        const cur = new Set(bState.selectedBlockIds);
        if (cur.has(bid)) {
          if (cur.size === 1) {
            showToast('Должен быть выбран хотя бы один блок ФИПИ');
            return;
          }
          cur.delete(bid);
        } else {
          cur.add(bid);
        }
        bState.selectedBlockIds = blueprint.blocks
          .map((b) => b.id)
          .filter((id) => cur.has(id));
        if (bState.selectedBlockIds.length === blueprint.blocks.length) {
          bState.variantFullMode = true;
        }
      }
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-part-scope]').forEach((btn) => {
    btn.onclick = () => {
      bState.partScope = btn.getAttribute('data-part-scope');
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-var-diff]').forEach((btn) => {
    btn.onclick = () => {
      bState.variantDifficulty = btn.getAttribute('data-var-diff');
      renderMocksView(rootContainer);
    };
  });

  addStudyButton(mount.querySelector('#btn-copy-var-prompt'), 'Создать пробник', () => ({
    context: subject.name, prompt: makeVariantPrompt(), tasks: resolvedTasks,
    save: data => saveStudyMock(data, subject, isFullBlocks && bState.partScope === 'all' ? 'full_mock' : 'block_mock',
      rootContainer, blueprint.blocks.filter(b=>bState.selectedBlockIds.includes(b.id)))
  }));
  const makeVariantPrompt = () =>
    buildFipiVariantPrompt(subject, {
      selectedBlockIds: bState.selectedBlockIds,
      partScope: bState.partScope,
      difficulty: bState.variantDifficulty,
      customWishes: bState.variantWishes
    });

  mount.querySelector('#btn-copy-var-prompt').onclick = () => {
    if (!resolvedTasks.length) return;
    copyPromptWithFallback(
      makeVariantPrompt(),
      isFullBlocks && bState.partScope === 'all'
        ? 'Промпт полноценного варианта ФИПИ скопирован!'
        : 'Промпт пробника по выбранным блокам ФИПИ скопирован!',
      'Промпт варианта ЕГЭ ФИПИ'
    );
  };

  mount.querySelector('#btn-preview-var-prompt').onclick = () => {
    openPromptPreviewModal(makeVariantPrompt(), 'Промпт варианта ЕГЭ ФИПИ');
  };

  mount.querySelector('#btn-paste-var-json').onclick = () => {
    const kind = isFullBlocks && bState.partScope === 'all' ? 'full_mock' : 'block_mock';
    openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, kind);
  };

  bindFipiTestCardEvents(mount, rootContainer, subject, blueprint, bState, variantTests, launchMistakesFn);
}

function renderFipiSingleNumberSection(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  drillTests,
  launchMistakesFn
) {
  const activeTask =
    blueprint.tasks.find((t) => t.num === Number(bState.drillTaskNum)) || blueprint.tasks[0];
  const taskBlocks = getBlocksForTaskNumber(blueprint, activeTask.num);
  const validSubIds = new Set(taskBlocks.map((b) => b.id));
  bState.drillSubBlockIds = (bState.drillSubBlockIds || []).filter((id) => validSubIds.has(id));
  const allSubSelected =
    bState.drillSubBlockIds.length === 0 || bState.drillSubBlockIds.length === taskBlocks.length;

  const presetCounts = [5, 10, 15, 20, 30];

  // Группируем существующие пачки по номеру для удобного фильтра
  const distinctDrillNums = [
    ...new Set(
      drillTests
        .map((t) => t.targetEgeNumber || t.questions?.[0]?.egeNumber)
        .filter(Boolean)
        .map(String)
    )
  ].sort((a, b) => Number(a) - Number(b));

  if (!distinctDrillNums.includes(String(bState.drillListFilterNum))) {
    bState.drillListFilterNum = 'all';
  }
  const visibleDrills =
    bState.drillListFilterNum === 'all'
      ? drillTests
      : drillTests.filter(
          (t) =>
            String(t.targetEgeNumber || t.questions?.[0]?.egeNumber || '') ===
            String(bState.drillListFilterNum)
        );
  const removable = visibleDrills.filter(t => t.source === 'custom');

  mount.innerHTML = `
    <div class="card fipi-builder-card" style="margin-bottom:18px; padding:18px 20px;">
      <div style="margin-bottom:12px;">
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          <span class="pill-badge" style="background:${subject.softBg}; color:${subject.color};">
            <span>Тренажёр одного номера · ${escapeHtml(blueprint.examName)}</span>
          </span>
          <span class="micro-tag">Банк ФИПИ по блокам</span>
        </div>
        <h2 style="margin:8px 0 3px; font-size:18.5px; font-weight:700; letter-spacing:-0.018em;">
          Сгенерировать пачку заданий одного номера ЕГЭ
        </h2>
        <div style="font-size:13px; color:var(--text-secondary);">
          Выбери конкретный номер КИМ, отфильтруй нужные блоки/подтемы ФИПИ и сгенерируй сразу 10–30 разных заданий для нарешки до автоматизма.
        </div>
      </div>

      <!-- Task Number Grid -->
      <div style="margin-bottom:12px;">
        <label class="form-label" style="display:block; margin-bottom:7px;">
          1. Номер задания КИМ ЕГЭ (синим — Часть 1, янтарным — Часть 2):
        </label>
        <div class="fipi-num-grid">
          ${blueprint.tasks
            .map((t) => {
              const isSel = t.num === activeTask.num;
              const isPart2 = t.part === 2;
              return `
                <button type="button"
                  class="fipi-num-btn tabular ${isSel ? 'active' : ''} ${isPart2 ? 'part2' : ''}"
                  data-pick-task-num="${t.num}"
                  title="№ ${t.num}: ${escapeHtml(t.title)} (${t.points} б.)">
                  ${t.num}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Selected Task Specification Highlight -->
      <div style="background:var(--bg-subtle); border-radius:14px; padding:12px 14px; margin-bottom:14px; border:1px solid var(--border-hairline);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span class="pill-badge tabular" style="background:${activeTask.part === 2 ? 'var(--ios-amber-soft)' : 'var(--ios-blue-soft)'}; color:${activeTask.part === 2 ? 'var(--ios-amber)' : 'var(--ios-blue)'};">
              Задание № ${activeTask.num} · ${activeTask.part === 2 ? 'Часть 2' : 'Часть 1'}
            </span>
            <span class="micro-tag">${escapeHtml(QUESTION_TYPE_LABELS[activeTask.type] || activeTask.type)}</span>
          </div>
          <span class="micro-tag tabular" style="background:#fff; font-weight:650;">
            По ФИПИ: ${activeTask.points} перв. б.
          </span>
        </div>
        <div style="font-size:15.5px; font-weight:650; margin-top:7px;">
          ${escapeHtml(activeTask.title)}
        </div>
        ${
          activeTask.fipiNote
            ? `<div style="font-size:12.5px; color:var(--text-secondary); margin-top:4px; line-height:1.4;">${escapeHtml(activeTask.fipiNote)}</div>`
            : ''
        }
      </div>

      <!-- Blocks / Subtopics Filter for this Task Number -->
      ${
        taskBlocks.length > 0
          ? `
        <div style="margin-bottom:14px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; flex-wrap:wrap;">
            <label class="form-label" style="margin:0;">
              2. Блоки и подтемы ФИПИ внутри № ${activeTask.num}:
            </label>
            ${
              !allSubSelected
                ? `<button type="button" class="section-link" style="font-size:12.5px;" id="btn-reset-drill-subblocks">Сбросить (все блоки)</button>`
                : `<span style="font-size:12px; color:var(--text-secondary);">Охвачены все блоки ФИПИ</span>`
            }
          </div>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${allSubSelected ? 'active' : ''}" id="btn-drill-all-sub">
              Все блоки ФИПИ (${taskBlocks.length})
            </button>
            ${taskBlocks
              .map((sb) => {
                const isPicked = !allSubSelected && bState.drillSubBlockIds.includes(sb.id);
                return `
                  <button type="button" class="fipi-chip ${isPicked ? 'active' : ''}" data-toggle-drill-sub="${escapeHtml(sb.id)}">
                    ${escapeHtml(sb.title)}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
          : ''
      }

      <!-- Count & Difficulty -->
      <div class="fipi-controls-row" style="margin-bottom:12px;">
        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">3. Сколько заданий сгенерировать</label>
          <div class="fipi-inline-chips" style="align-items:center;">
            ${presetCounts
              .map(
                (cnt) => `
              <button type="button" class="fipi-chip tabular ${Number(bState.drillCount) === cnt ? 'active' : ''}" data-drill-cnt="${cnt}">
                ${cnt} шт.
              </button>
            `
              )
              .join('')}
            <input type="number" min="2" max="50" id="inp-drill-custom-cnt" class="ege-input tabular"
              value="${Number(bState.drillCount) || 10}"
              style="width:74px; padding:6px 10px; font-size:13.5px; height:33px;"
              title="Своё количество заданий (2–50)" />
          </div>
        </div>

        <div>
          <label class="form-label" style="display:block; margin-bottom:6px;">4. Уровень сложности</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'basic' ? 'active' : ''}" data-drill-diff="basic">База ФИПИ</button>
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'standard' ? 'active' : ''}" data-drill-diff="standard">Реальный ЕГЭ</button>
            <button type="button" class="fipi-chip ${bState.drillDifficulty === 'hard' ? 'active' : ''}" data-drill-diff="hard">Гробы и ловушки</button>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:14px;">
        <input class="ege-input" id="inp-drill-wishes" value="${escapeHtml(bState.drillWishes)}"
          style="font-size:14px; padding:10px 13px;"
          placeholder="Точечный запрос (необязательно): напр. только -ПЛАВ-/-ПЛОВ- и омонимы, только аннуитетные платежи..." />
      </div>

      <div class="fipi-summary-bar">
        <div>
          <div style="font-size:14px; font-weight:650;" class="tabular">
            Пачка ЕГЭ № ${activeTask.num} ·
            <span style="color:${subject.color};">${bState.drillCount} заданий · ${bState.drillCount * activeTask.points} перв. б.</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-secondary); margin-top:2px;">
            ${
              allSubSelected
                ? 'Все блоки и прототипы ФИПИ этого номера'
                : `Выбрано блоков/подтем: ${bState.drillSubBlockIds.length} из ${taskBlocks.length}`
            }
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-preview-drill-prompt">
            Текст промпта
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-copy-drill-prompt">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.copy}</span>
            <span>Промпт на ${bState.drillCount} зад. № ${activeTask.num}</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-paste-drill-json">
            <span style="width:15px;height:15px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Вставить пачку</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Saved Number Drills -->
    <div class="section-header" style="margin-top:8px;">
      <h2 class="section-title">Пачки нарешки по номерам (${drillTests.length})</h2>
      ${removable.length ? `<button class="btn btn-soft btn-sm" id="clear-number-drills">Очистить пачки (${removable.length})</button>` : ''}
    </div>

    ${
      distinctDrillNums.length > 1
        ? `<div class="fipi-inline-chips" style="margin-bottom:12px;">
            <button type="button" class="fipi-chip ${bState.drillListFilterNum === 'all' ? 'active' : ''}" data-filter-drill-num="all">
              Все номера (${drillTests.length})
            </button>
            ${distinctDrillNums
              .map(
                (n) => `
              <button type="button" class="fipi-chip tabular ${String(bState.drillListFilterNum) === n ? 'active' : ''}" data-filter-drill-num="${escapeHtml(n)}">
                ЕГЭ № ${escapeHtml(n)}
              </button>
            `
              )
              .join('')}
          </div>`
        : ''
    }

    ${
      visibleDrills.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">${ICONS.layers}</div>
        <div style="font-size:17px; font-weight:650;">Нет пачек по отдельным номерам</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Выберите номер ЕГЭ и нажмите «Создать задания».
        </p>
      </div>
    `
        : `
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${visibleDrills.map((t) => renderFipiTestCard(t, subject)).join('')}
      </div>
    `
    }
  `;

  mount.querySelectorAll('[data-pick-task-num]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillTaskNum = Number(btn.getAttribute('data-pick-task-num'));
      bState.drillSubBlockIds = [];
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#btn-drill-all-sub')?.addEventListener('click', () => {
    bState.drillSubBlockIds = [];
    renderMocksView(rootContainer);
  });

  mount.querySelector('#btn-reset-drill-subblocks')?.addEventListener('click', () => {
    bState.drillSubBlockIds = [];
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-toggle-drill-sub]').forEach((btn) => {
    btn.onclick = () => {
      const sid = btn.getAttribute('data-toggle-drill-sub');
      const cur = new Set(bState.drillSubBlockIds);
      if (cur.has(sid)) cur.delete(sid);
      else cur.add(sid);
      bState.drillSubBlockIds =
        cur.size >= taskBlocks.length ? [] : [...cur];
      renderMocksView(rootContainer);
    };
  });

  mount.querySelectorAll('[data-drill-cnt]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillCount = Number(btn.getAttribute('data-drill-cnt'));
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#inp-drill-custom-cnt')?.addEventListener('change', (e) => {
    const val = Math.max(2, Math.min(50, Number(e.target.value) || 10));
    bState.drillCount = val;
    renderMocksView(rootContainer);
  });

  mount.querySelectorAll('[data-drill-diff]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillDifficulty = btn.getAttribute('data-drill-diff');
      renderMocksView(rootContainer);
    };
  });

  mount.querySelector('#inp-drill-wishes')?.addEventListener('input', (e) => {
    bState.drillWishes = e.target.value;
  });

  mount.querySelector('#clear-number-drills')?.addEventListener('click', () => {
    const scope = visibleDrills === drillTests ? 'по всем номерам' : `по № ${bState.drillListFilterNum}`;
    if (!confirm(`Удалить сохранённые пачки ${scope} по предмету «${subject.name}» (${removable.length})? Банк ошибок и результаты сохранятся.`)) return;
    store.clearNumberDrills(subject.id, new Set(removable.map(t => t.id)));
    showToast('Пачки удалены');
  });

  mount.querySelectorAll('[data-filter-drill-num]').forEach((btn) => {
    btn.onclick = () => {
      bState.drillListFilterNum = btn.getAttribute('data-filter-drill-num');
      renderMocksView(rootContainer);
    };
  });

  addStudyButton(mount.querySelector('#btn-copy-drill-prompt'), 'Создать задания', () => ({
    context: subject.name + ' · № ' + activeTask.num, prompt: makeDrillPrompt(),
    tasks: Array.from({length:bState.drillCount},()=>activeTask),
    save: data => saveStudyMock(data,subject,'number_drill',rootContainer,
      getBlocksForTaskNumber(blueprint,activeTask.num).filter(b=>!bState.drillSubBlockIds.length ||
        bState.drillSubBlockIds.includes(b.id)),activeTask.num)
  }));
  const makeDrillPrompt = () =>
    buildFipiSingleNumberPrompt(subject, {
      taskNumber: activeTask.num,
      selectedSubBlockIds: bState.drillSubBlockIds,
      count: bState.drillCount,
      difficulty: bState.drillDifficulty,
      customWishes: bState.drillWishes
    });

  mount.querySelector('#btn-copy-drill-prompt').onclick = () => {
    copyPromptWithFallback(
      makeDrillPrompt(),
      `Промпт на ${bState.drillCount} заданий № ${activeTask.num} ФИПИ скопирован!`,
      `Промпт ФИПИ · Задание № ${activeTask.num}`
    );
  };

  mount.querySelector('#btn-preview-drill-prompt').onclick = () => {
    openPromptPreviewModal(makeDrillPrompt(), `Промпт ФИПИ · Задание № ${activeTask.num}`);
  };

  mount.querySelector('#btn-paste-drill-json').onclick = () => {
    openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, 'number_drill');
  };

  bindFipiTestCardEvents(mount, rootContainer, subject, blueprint, bState, visibleDrills, launchMistakesFn);
}

function renderFipiTestCard(t, subject) {
  const best = store.getBestAttempt(t.id);
  const qCount = (t.questions || []).length;
  const maxPts = (t.questions || []).reduce((s, q) => s + (Number(q.points) || 1), 0);
  const kind = t.fipiKind || 'block_mock';

  const kindBadge =
    kind === 'full_mock'
      ? { label: 'Полный КИМ ФИПИ', bg: 'var(--ios-indigo-soft)', color: 'var(--ios-indigo)' }
      : kind === 'number_drill'
        ? {
            label: `Нарешка · ЕГЭ № ${t.targetEgeNumber || t.questions?.[0]?.egeNumber || '?'}`,
            bg: 'var(--ios-blue-soft)',
            color: 'var(--ios-blue)'
          }
        : { label: 'Пробник по блокам ФИПИ', bg: 'var(--ios-green-soft)', color: 'var(--ios-green)' };

  const subjMaxP = getMaxPrimaryForSubject(subject.id, subject.maxPrimary);
  const bestSecondary =
    best && (kind === 'full_mock' || maxPts === subjMaxP)
      ? convertPrimaryToSecondary(subject.id, best.earned, subjMaxP)
      : null;

  const blocksList = Array.isArray(t.fipiBlocks) ? t.fipiBlocks.slice(0, 4) : [];
  const extraBlocksCnt = Array.isArray(t.fipiBlocks) ? Math.max(0, t.fipiBlocks.length - 4) : 0;

  return `
    <div class="card">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px;">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="micro-tag" style="background:${kindBadge.bg}; color:${kindBadge.color}; font-weight:650;">
              ${escapeHtml(kindBadge.label)}
            </span>
            ${blocksList
              .map((blk) => `<span class="micro-tag">${escapeHtml(String(blk).replace(/^.*?·\s*/, ''))}</span>`)
              .join('')}
            ${extraBlocksCnt > 0 ? `<span class="micro-tag">+${extraBlocksCnt} бл.</span>` : ''}
            ${
              t.estimatedMinutes
                ? `<span class="micro-tag tabular">~${t.estimatedMinutes} мин</span>`
                : ''
            }
          </div>
          <h3 style="margin:0 0 4px; font-size:17px; font-weight:650;">${escapeHtml(t.title)}</h3>
          ${
            t.description
              ? `<p style="margin:0; font-size:13.5px; color:var(--text-secondary);">${escapeHtml(t.description)}</p>`
              : ''
          }
        </div>

        ${
          best
            ? `<span class="pill-badge tabular" style="background:${best.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${best.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; flex-shrink:0;">
                ${bestSecondary !== null ? `${bestSecondary} / 100 б.` : `Лучший: ${best.pct}%`}
              </span>`
            : ''
        }
      </div>

      <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border-hairline); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <span style="font-size:13px; color:var(--text-secondary);" class="tabular">
          Заданий: <b>${qCount}</b> · Первичных баллов: <b>${maxPts}</b>
        </span>

        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
          ${
            t.source === 'custom'
              ? `
                <button class="btn btn-soft btn-sm" data-append-fipi="${escapeHtml(t.id)}" title="Доклеить в этот вариант/пачку ещё задания от ИИ (например Часть 2)">
                  + Дополнить
                </button>
                <button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-fipi="${escapeHtml(t.id)}" title="Удалить">
                  ${ICONS.trash}
                </button>
              `
              : ''
          }
          <button class="btn btn-soft btn-sm" data-run-fipi="${escapeHtml(t.id)}" data-mode="exam">Экзамен</button>
          <button class="btn btn-primary btn-sm" data-run-fipi="${escapeHtml(t.id)}" data-mode="practice">Тренировка →</button>
        </div>
      </div>
    </div>
  `;
}

function bindFipiTestCardEvents(
  mount,
  rootContainer,
  subject,
  blueprint,
  bState,
  testsList,
  launchMistakesFn
) {
  mount.querySelectorAll('[data-del-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-del-fipi');
      store.deleteCustomTest(id);
      showToast('Удалено');
    };
  });

  mount.querySelectorAll('[data-append-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-append-fipi');
      const targetTest = testsList.find((x) => x.id === id);
      if (targetTest) {
        openAppendQuestionsModal(rootContainer, subject, targetTest);
      }
    };
  });

  mount.querySelectorAll('[data-run-fipi]').forEach((btn) => {
    btn.onclick = () => {
      const tid = btn.getAttribute('data-run-fipi');
      const mode = btn.getAttribute('data-mode') || 'practice';
      const testObj = testsList.find((x) => x.id === tid);
      if (!testObj) return;
      rootContainer.querySelector('[data-mistake-bank]')?.remove();
      renderActiveTestRunner(mount, subject, null, testObj, mode, {
        exitLabel: 'К списку ФИПИ',
        backResultsLabel: 'К списку ФИПИ',
        onExit: () => renderMocksView(rootContainer),
        onDrillMistakes: () => launchMistakesFn()
      });
    };
  });
}

function saveStudyMock(data,subject,kind,container,blocks,num) {
  Object.assign(data,{subjectId:subject.id,topicId:'__fipi__',fipiKind:kind,
    fipiBlocks:blocks.map(b=>b.title),targetEgeNumber:num ? String(num) : undefined});
  data.questions = normalizeQuestionList(data.questions,data);
  store.addCustomTestFromCode(data);
  activeMocksSubTab = num ? 'drills' : 'variants';
  renderMocksView(container);
  showToast('Добавлено заданий — ' + data.questions.length);
}

function openPasteFipiCodeModal(rootContainer, subject, blueprint, bState, defaultKind = 'full_mock') {
  openModal((sheet, close) => {
    let chosenKind = defaultKind;

    const draw = () => {
      sheet.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <h3 style="margin:0; font-size:19px;">Вставить JSON от ИИ · ${escapeHtml(subject.shortName || subject.name)}</h3>
          <button class="btn btn-soft btn-sm" id="fipi-paste-cancel">Отмена</button>
        </div>

        <div class="form-group" style="margin-bottom:10px;">
          <label class="form-label">Раздел сохранения (определится автоматически из JSON или выбери):</label>
          <div class="fipi-inline-chips">
            <button type="button" class="fipi-chip ${chosenKind === 'full_mock' ? 'active' : ''}" data-pkind="full_mock">Полный КИМ ФИПИ</button>
            <button type="button" class="fipi-chip ${chosenKind === 'block_mock' ? 'active' : ''}" data-pkind="block_mock">Пробник по блокам</button>
            <button type="button" class="fipi-chip ${chosenKind === 'number_drill' ? 'active' : ''}" data-pkind="number_drill">Пачка одного № ЕГЭ</button>
          </div>
        </div>

        <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">
          Вставь JSON-ответ ИИ (даже если длинный ответ ИИ оборвался в конце — парсер восстановит все готовые задания, а остаток можно доклеить кнопкой «+ Дополнить»).
        </p>

        <textarea class="ege-input" id="fipi-paste-area" rows="10"
          style="font-family:var(--font-mono); font-size:12.5px;"
          placeholder='{\n  "fipiKind": "${chosenKind}",\n  "title": "Пробник ЕГЭ ФИПИ",\n  "questions": [ ... ]\n}'></textarea>

        <button class="btn btn-primary" id="fipi-paste-save" style="width:100%; margin-top:12px;">
          Сохранить в «Пробники ЕГЭ»
        </button>
      `;

      sheet.querySelector('#fipi-paste-cancel').onclick = close;
      sheet.querySelectorAll('[data-pkind]').forEach((b) => {
        b.onclick = () => {
          const prevText = sheet.querySelector('#fipi-paste-area')?.value || '';
          chosenKind = b.getAttribute('data-pkind');
          draw();
          sheet.querySelector('#fipi-paste-area').value = prevText;
        };
      });

      sheet.querySelector('#fipi-paste-save').onclick = () => {
        const raw = sheet.querySelector('#fipi-paste-area').value.trim();
        if (!raw) {
          showToast('Вставьте JSON-код от ИИ');
          return;
        }
        try {
          const parsed = parseTestCodeInput(raw);
          if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
            throw new Error('Не найден массив заданий questions');
          }

          const validKinds = ['full_mock', 'block_mock', 'number_drill'];
          const resolvedKind = validKinds.includes(parsed.fipiKind) ? parsed.fipiKind : chosenKind;

          parsed.id = parsed.id || uid('fipi');
          parsed.subjectId = subject.id;
          parsed.topicId = '__fipi__';
          parsed.fipiKind = resolvedKind;

          if (resolvedKind === 'number_drill' && !parsed.targetEgeNumber) {
            const firstNum = parsed.questions.find((q) => q.egeNumber || q.taskNumber || q.number);
            parsed.targetEgeNumber = String(
              firstNum?.egeNumber ?? firstNum?.taskNumber ?? firstNum?.number ?? bState.drillTaskNum
            );
          }

          if (!Array.isArray(parsed.fipiBlocks) || parsed.fipiBlocks.length === 0) {
            if (resolvedKind === 'number_drill') {
              const avail = getBlocksForTaskNumber(blueprint, Number(parsed.targetEgeNumber));
              parsed.fipiBlocks =
                bState.drillSubBlockIds.length > 0
                  ? avail.filter((x) => bState.drillSubBlockIds.includes(x.id)).map((x) => x.title)
                  : avail.map((x) => x.title);
            } else {
              parsed.fipiBlocks = blueprint.blocks
                .filter((x) => bState.selectedBlockIds.includes(x.id))
                .map((x) => x.title);
            }
          }

          parsed.title =
            parsed.title ||
            (resolvedKind === 'number_drill'
              ? `Отработка ЕГЭ № ${parsed.targetEgeNumber} · ${subject.shortName || subject.name}`
              : resolvedKind === 'full_mock'
                ? `Пробник ЕГЭ ФИПИ · ${subject.name}`
                : `Блочный пробник ФИПИ · ${subject.shortName || subject.name}`);

          parsed.questions = normalizeQuestionList(parsed.questions, parsed);

          activeMocksSubTab = resolvedKind === 'number_drill' ? 'drills' : 'variants';
          close();
          store.addCustomTestFromCode(parsed);
          showToast(
            parsed._salvagedPartial
              ? `Восстановлено ${parsed.questions.length} зад. из обрезанного ответа ИИ!`
              : `Добавлено: «${parsed.title}» (${parsed.questions.length} зад.)`
          );
        } catch (err) {
          showToast(`Ошибка чтения JSON: ${err.message}`);
        }
      };
    };

    draw();
  });
}

function openAppendQuestionsModal(rootContainer, subject, targetTest) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:18.5px;">Дополнить заданиями</h3>
        <button class="btn btn-soft btn-sm" id="app-q-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 10px; font-size:13px; color:var(--text-secondary);">
        Вставь объект теста или массив <code>questions</code> от ИИ — новые задания добавятся в конец «<b>${escapeHtml(targetTest.title)}</b>» (сейчас: ${(targetTest.questions || []).length} зад.).
      </p>
      <textarea class="ege-input" id="app-q-area" rows="9"
        style="font-family:var(--font-mono); font-size:12.5px;"
        placeholder='[ { "egeNumber": "13", "type": "self_check", ... } ]'></textarea>
      <button class="btn btn-primary" id="app-q-save" style="width:100%; margin-top:12px;">
        Добавить задания в конец
      </button>
    `;

    sheet.querySelector('#app-q-cancel').onclick = close;
    sheet.querySelector('#app-q-save').onclick = () => {
      const raw = sheet.querySelector('#app-q-area').value.trim();
      if (!raw) {
        showToast('Вставьте код с заданиями');
        return;
      }
      try {
        const parsed = parseTestCodeInput(raw);
        const rawList = Array.isArray(parsed) ? parsed : parsed?.questions;
        if (!Array.isArray(rawList) || rawList.length === 0) {
          throw new Error('Не найдено ни одного задания');
        }
        const combined = normalizeQuestionList(
          [...(targetTest.questions || []), ...rawList],
          targetTest
        );
        const extraNormalized = combined.slice((targetTest.questions || []).length);
        close();
        store.appendQuestionsToCustomTest(targetTest.id, extraNormalized);
        showToast(`Добавлено ещё ${extraNormalized.length} зад. (всего ${combined.length})`);
      } catch (err) {
        showToast(`Ошибка JSON: ${err.message}`);
      }
    };
  });
}

function renderMockStatsSection(mount, rootContainer, activeSubject, mocks) {
  const latest = mocks.length ? mocks[mocks.length - 1] : null;
  const prev = mocks.length >= 2 ? mocks[mocks.length - 2] : null;
  const best = mocks.length
    ? mocks.reduce((b, cur) => (cur.secondaryScore > b.secondaryScore ? cur : b), mocks[0])
    : null;
  const delta = latest && prev ? latest.secondaryScore - prev.secondaryScore : null;
  const target = activeSubject.targetScore || 90;
  const gapToGoal = latest ? Math.max(0, target - latest.secondaryScore) : null;

  mount.innerHTML = `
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
          Решили интерактивный пробник ФИПИ во вкладке <b>«Варианты ФИПИ»</b> или бумажный вариант из школы / СтатГрада? Сохраните его результат — приложение переведёт первичный балл в 100-балльную шкалу и построит кривую прогресса.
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
              <button class="icon-btn" style="width:28px;height:28px;opacity:0.5;" data-del-mock="${escapeHtml(m.id)}" title="Удалить запись">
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
  `;

  mount.querySelectorAll('[data-del-mock]').forEach((btn) => {
    btn.onclick = () => {
      store.deleteMockExam(btn.getAttribute('data-del-mock'));
      showToast('Пробник удалён');
    };
  });
}

function formatNumberRanges(nums = []) {
  const sorted = [...new Set(nums.map(Number).filter((n) => !Number.isNaN(n)))].sort(
    (a, b) => a - b
  );
  if (!sorted.length) return '';
  const ranges = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? `${start}` : `${start}–${end}`);
      start = end = sorted[i];
    }
  }
  ranges.push(start === end ? `${start}` : `${start}–${end}`);
  return ranges.join(', ');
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
        <h3 style="margin:0; font-size:19px;">Записать результат · ${escapeHtml(subject.shortName || subject.name)}</h3>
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
        <input class="ege-input" id="mk-source" placeholder="Например: ФИПИ, СтатГрад, Ященко Вар. 9" />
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

      activeMocksSubTab = 'stats';
      close();
      const entry = store.addMockExam({
        subjectId: subject.id,
        date,
        source,
        primaryScore,
        notes
      });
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


// --- src\views\schedule.js ---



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
function renderScheduleView(container) {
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
          ${examLessons > 0 ? `<span class="micro-tag current-tag tabular">Профиль ЕГЭ: ${examLessons}</span>` : ''}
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
                          ? `<span class="micro-tag current-tag">Для ЕГЭ</span>`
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
      selectedDay = Number(btn.getAttribute('data-day-idx'));
      renderScheduleView(container);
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
          <span>Связан с моими экзаменами (метка «Для ЕГЭ»)</span>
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


// --- src\views\settings.js ---





function mountStudyModels(root) {
  const select = root.querySelector('select');
  const hint = root.querySelector('[role=status]');
  const refresh = root.querySelector('button');
  let version = 0;
  async function loadModels() {
    const current = ++version;
    select.disabled = refresh.disabled = true;
    select.replaceChildren(new Option('Загрузка…', ''));
    hint.textContent = '';
    try {
      const {models, groups, defaultModel, warning} = await requestStudyModels();
      if (current !== version) return;
      const saved = getStudyModel();
      const selected = saved.model || defaultModel;
      const selectedSlot = saved.model ? saved.slot : 1;
      const matches = [];
      select.replaceChildren();
      // Servers deployed before slot support return only the flat list.
      for (const group of groups || [{models}]) {
        const parent = group.slot ? document.createElement('optgroup') : select;
        if (group.slot) {
          parent.label = 'Ключ ' + group.slot;
          select.append(parent);
        }
        for (const id of group.models) {
          const value = group.slot ? group.slot + '|' + id : id;
          const label = group.slot ? id + ' · ключ ' + group.slot : id;
          parent.append(new Option(label, value));
          if (id === selected && (!selectedSlot || selectedSlot === group.slot || (!groups && !saved.slot))) {
            matches.push(value);
          }
        }
      }
      if (matches.length !== 1) {
        const placeholder = new Option(models.length ? 'Выберите модель' : 'Нет доступных моделей', '');
        placeholder.disabled = true;
        select.prepend(placeholder);
        select.value = '';
        hint.textContent = matches.length > 1 ? 'Модель есть у обоих ключей. Выберите нужный ключ.' :
          warning || 'Прежняя модель недоступна. Выберите другую.';
      } else {
        select.value = matches[0];
        hint.textContent = warning || (select.options.length === 1 ? 'Пока подключена одна модель.' : '');
      }
      select.disabled = !models.length || (select.options.length === 1 && !!select.value);
    } catch (error) {
      if (current !== version) return;
      select.replaceChildren(new Option(getStudyModel().model || 'Список недоступен', ''));
      hint.textContent = error.message;
    } finally {
      if (current === version) refresh.disabled = false;
    }
  }
  select.onchange = () => {
    try {
      setStudyModel(select.value);
      hint.textContent = 'Выбор сохранён на этом устройстве.';
    } catch {
      showToast('Браузер заблокировал сохранение настройки');
      loadModels();
    }
  };
  refresh.onclick = loadModels;
  return loadModels;
}
function renderSettingsView(container) {
  const subjects = store.getSubjects();
  const profile = store.state.profile;
  const isDemo = store.mode === 'demo';

  container.innerHTML = `
    <div class="page-container">
      <header class="large-header">
        <div class="eyebrow-date">РЕЖИМ · ХРАНИЛИЩЕ · ДАННЫЕ</div>
        <h1 class="large-title">Настройки</h1>
      </header>

      <!-- Workspace Mode Toggle (Demo vs Personal Clean Mode) -->
      <div class="card" style="margin-bottom:22px; padding:18px 20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:16px;">
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:17px; font-weight:700;">Тестовый режим (с демо-контентом)</span>
              <span class="pill-badge" style="background:${isDemo ? 'var(--ios-amber-soft)' : 'var(--ios-green-soft)'}; color:${isDemo ? 'var(--ios-amber)' : 'var(--ios-green)'};">
                ${isDemo ? 'Ознакомление' : 'Личный режим активен'}
              </span>
            </div>
            <p style="margin:5px 0 0; font-size:13.5px; color:var(--text-secondary); line-height:1.45;">
              ${
                isDemo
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
        <p style="font-size:13.5px;color:var(--text-secondary);margin:8px 0 12px;">Для тестов, карточек, пробников и заданий на этом устройстве.</p>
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
                  Тем в плане: ${s.topics.length} · Цель: ${s.targetScore}+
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

      <!-- Goals & Exam Countdown -->
      <div class="section-header">
        <h2 class="section-title">Цели и фокус</h2>
      </div>

      <div class="card" style="margin-bottom:22px;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div class="form-group" style="margin:0;">
            <label class="form-label">Дата экзамена (отсчёт)</label>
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
          <b>Установка на iPhone:</b> откройте приложение в Safari → нажмите <b>«Поделиться»</b> → <b>«На экран „Домой“»</b>. Экспорт JSON включает все планы, конспекты, вставленные тесты, пробники и прикреплённые изображения из IndexedDB.
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; padding-top:6px; border-top:1px solid var(--border-hairline);">
          <button class="btn btn-soft-blue btn-sm" id="btn-export-json">Экспорт полного бэкапа (.json)</button>
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            <span>Импорт бэкапа</span>
            <input type="file" id="inp-import-json" accept="application/json" style="display:none;" />
          </label>
          <button class="btn btn-soft btn-sm" style="color:var(--ios-red); margin-left:auto;" id="btn-reset-mode">
            ${isDemo ? 'Сбросить демо-данные' : 'Очистить личный режим'}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#toggle-side-note-tools').onchange = event => {
    try { store.setSideNoteTools(event.target.checked); }
    catch {
      event.target.checked = store.sideNoteTools;
      showToast('Браузер заблокировал сохранение настройки');
    }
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
    if (!confirm('Сбросить текущий режим? Личные изменения синхронизируются с другими устройствами.')) return;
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


// --- src\app.js ---









class FocusStudyApp {
  constructor() {
    this.root = document.getElementById('app');
    this.islandRoot = document.getElementById('focus-island-root');

    this.route = {
      tab: 'home', // 'home' | 'subject' | 'mocks' | 'schedule' | 'settings'
      subjectId: 'russian',
      subTab: 'plan',
      options: {}
    };

    this.timer = {
      active: false,
      paused: false,
      totalSeconds: 25 * 60,
      remainingSeconds: 25 * 60,
      subjectId: null,
      intervalId: null
    };

    this.boot();
  }

  async boot() {
    await store.init();
    watchNoteViewport(this.root);
    store.onStatus = () => this.updateStatus();
    document.getElementById('retry-save').onclick = () => store.commitToIndexedDb();
    document.getElementById('rescue-json').onclick = () => store.downloadBackup().catch(e => showToast(e.message));
    startCloud(store);
    this.route.subjectId =
      store.state.profile.lastSubjectId || store.getSubjects()[0]?.id || 'russian';
    store.subscribe((_, background) => this.render(background));
    this.registerServiceWorker();
    this.render();
  }

  updateStatus() {
    const badge = this.root.querySelector('#mistakes-count');
    if (badge) {
      const count = store.state.mistakes.length;
      badge.hidden = !count;
      if (badge.textContent !== String(count)) badge.textContent = String(count);
    }
    const warning = document.getElementById('save-warning');
    warning.hidden = !store.saveFailed;
    if (store.saveFailed) warning.querySelector('span').textContent = store.localStatus;
    const strip = this.root.querySelector('.sync-strip');
    if (!strip) return;
    const toggle = document.getElementById('toggle-sync-strip');
    if (toggle) toggle.checked = store.showSyncStrip;
    const sideToggle = document.getElementById('toggle-side-note-tools');
    if (sideToggle) sideToggle.checked = store.sideNoteTools;
    const editor = this.root.querySelector('#editor-paste-zone');
    if (editor) editor.classList.toggle('editor-side', store.sideNoteTools && editor.classList.contains('nb-write'));
    strip.hidden = !store.showSyncStrip && !this.waiting;
    strip.querySelector('span').hidden = !store.showSyncStrip;
    this.root.classList.toggle('without-sync-strip', strip.hidden);
    const message = store.dirty || store.saveFailed ? store.localStatus : store.cloudStatus || store.localStatus;
    strip.classList.toggle('warning', /ошибк|конфликт|приостанов|офлайн|нет сети/i.test(message));
    const label = strip.querySelector('span');
    const text = message.length > 65 ? 'Проверьте синхронизацию в настройках' : message;
    if (!label.hidden && label.textContent !== text) label.textContent = text;
    const button = strip.querySelector('button');
    button.hidden = !this.waiting;
    button.onclick = async () => {
      if (store.busy || store.editing()) return showToast('Завершите редактирование перед обновлением');
      if (store.dirty && !await store.commitToIndexedDb()) return;
      this.reloading = true;
      this.waiting.postMessage('activate');
    };
    const diagnostics = document.getElementById('save-diagnostics');
    if (diagnostics) {
      const time = store.lastSavedAt ? new Date(store.lastSavedAt).toLocaleTimeString('ru-RU') : '—';
      const info = 'Последняя запись на устройстве · ' + time + ' · ' + (this.offlineStatus || 'Проверяем офлайн-режим');
      if (diagnostics.textContent !== info) diagnostics.textContent = info;
    }
  }

  async registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
      this.offlineStatus = 'Для офлайн-установки откройте сайт через HTTPS или localhost';
      return;
    }
    const workers = navigator.serviceWorker;
    workers.addEventListener('controllerchange', () => {
      if (this.reloading && !store.dirty) location.reload();
      else {
        this.waiting = null;
        this.updateStatus();
      }
    });
    try {
      const registration = await workers.register('./sw.js', {updateViaCache:'none'});
      const inspect = () => {
        this.waiting = registration.waiting && workers.controller ? registration.waiting : null;
        this.updateStatus();
      };
      const track = () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'redundant') this.offlineStatus = 'Не удалось скачать обновление';
          inspect();
        });
        inspect();
      };
      registration.addEventListener('updatefound', track);
      track();
      await workers.ready;
      this.offlineStatus = 'Офлайн-режим готов';
      inspect();
    } catch {
      this.offlineStatus = 'Офлайн-установка недоступна';
      this.updateStatus();
    }
  }

  navigate(tab) {
    if (tab === 'subject') {
      const studying = this.route.tab === 'home' && store.getSubject(store.state.profile.studySubjectId);
      const fallback =
        studying?.id ||
        store.getSubject(this.route.subjectId)?.id ||
        store.getSubject(store.state.profile.lastSubjectId)?.id ||
        store.getSubjects()[0]?.id;
      this.route = {
        tab: 'subject',
        subjectId: fallback,
        subTab: studying && studying.id !== this.route.subjectId ? 'plan' : this.route.subTab || 'plan',
        options: {}
      };
    } else {
      this.route = { ...this.route, tab, options: {} };
    }
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openSubject(subjectId, subTab = 'plan', options = {}) {
    store.state.profile.lastSubjectId = subjectId;
    store.save(true);
    this.route = {
      tab: 'subject',
      subjectId,
      subTab,
      options
    };
    this.render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  startFocusTimer(minutes = 25, subjectId = null) {
    if (this.timer.intervalId) clearInterval(this.timer.intervalId);
    const sid = subjectId || this.route.subjectId || store.getSubjects()[0]?.id;

    this.timer = {
      active: true,
      paused: false,
      totalSeconds: minutes * 60,
      remainingSeconds: minutes * 60,
      subjectId: sid,
      intervalId: setInterval(() => this.tickTimer(), 1000)
    };

    const subj = store.getSubject(sid);
    showToast(`Фокус ${minutes} мин · ${subj?.shortName || 'Учёба'}`);
    this.renderFocusIsland();
  }

  tickTimer() {
    if (!this.timer.active || this.timer.paused) return;
    this.timer.remainingSeconds -= 1;
    if (this.timer.remainingSeconds <= 0) {
      this.finishFocusTimer(true);
      return;
    }
    this.renderFocusIsland();
  }

  togglePauseTimer() {
    this.timer.paused = !this.timer.paused;
    this.renderFocusIsland();
  }

  finishFocusTimer(completedFull = false) {
    if (this.timer.intervalId) clearInterval(this.timer.intervalId);
    const elapsedMin = completedFull
      ? Math.round(this.timer.totalSeconds / 60)
      : Math.floor((this.timer.totalSeconds - this.timer.remainingSeconds) / 60);

    const sid = this.timer.subjectId;
    this.timer.active = false;
    this.timer.intervalId = null;
    this.renderFocusIsland();

    if (elapsedMin >= 1) {
      store.logFocusSession(sid, elapsedMin);
      showToast(`Записано +${elapsedMin} мин чистого фокуса`);
    } else if (completedFull) {
      showToast('Фокус-сессия завершена!');
    }
  }

  renderFocusIsland() {
    if (!this.islandRoot) return;
    if (!this.timer.active) {
      this.islandRoot.innerHTML = '';
      return;
    }

    const mm = String(Math.floor(this.timer.remainingSeconds / 60)).padStart(2, '0');
    const ss = String(this.timer.remainingSeconds % 60).padStart(2, '0');
    const subj = store.getSubject(this.timer.subjectId);
    const clock = this.islandRoot.querySelector('#focus-clock');
    if (clock) {
      clock.textContent = mm + ':' + ss;
      this.islandRoot.querySelector('.island-dot').classList.toggle('paused', this.timer.paused);
      this.islandRoot.querySelector('#isl-pause').textContent = this.timer.paused ? 'Старт' : 'Пауза';
      this.islandRoot.querySelector('#focus-subject').textContent = subj?.shortName || 'Фокус';
      return;
    }

    this.islandRoot.innerHTML = `
      <div class="focus-island-wrap">
        <div class="focus-island">
          <span class="island-dot ${this.timer.paused ? 'paused' : ''}"></span>
          <span id="focus-subject">${escapeHtml(subj?.shortName || 'Фокус')}</span>
          <span id="focus-clock" class="tabular" style="font-family:var(--font-mono); font-size:13.5px;">${mm}:${ss}</span>
          <button class="island-btn" id="isl-pause">${this.timer.paused ? 'Старт' : 'Пауза'}</button>
          <button class="island-btn" id="isl-stop">Стоп</button>
        </div>
      </div>
    `;

    this.islandRoot.querySelector('#isl-pause').onclick = () => this.togglePauseTimer();
    this.islandRoot.querySelector('#isl-stop').onclick = () => this.finishFocusTimer(false);
  }

  render(background = false) {
    const previousY = window.scrollY;
    const mistakesCount = (store.state.mistakes || []).length;
    const navApi = {
      navigate: (t) => this.navigate(t),
      openSubject: (sid, sub, opts) => this.openSubject(sid, sub, opts),
      startFocusTimer: (mins, sid) => this.startFocusTimer(mins, sid)
    };

    this.root.innerHTML = `
      <main id="view-root" style="flex:1;"></main>
      <nav class="ios-tabbar" aria-label="Основная навигация">
        <div class="sync-strip"><span role="status"></span><button hidden>Обновить</button></div>
        <div class="ios-tabbar-inner">
          <button class="tab-item ${this.route.tab === 'home' ? 'active' : ''}" data-nav="home">
            ${ICONS.home}
            <span>Сегодня</span>
            <span class="tab-badge tabular" id="mistakes-count" ${mistakesCount ? '' : 'hidden'}>${mistakesCount}</span>
          </button>
          <button class="tab-item ${this.route.tab === 'subject' ? 'active' : ''}" data-nav="subject">
            ${ICONS.book}
            <span>Обучение</span>
          </button>
          <button class="tab-item ${this.route.tab === 'mocks' ? 'active' : ''}" data-nav="mocks">
            ${ICONS.chart}
            <span>Пробники</span>
          </button>
          <button class="tab-item ${this.route.tab === 'schedule' ? 'active' : ''}" data-nav="schedule">
            ${ICONS.calendar}
            <span>Школа</span>
          </button>
          <button class="tab-item ${this.route.tab === 'settings' ? 'active' : ''}" data-nav="settings">
            ${ICONS.sliders}
            <span>Настройки</span>
          </button>
        </div>
      </nav>
    `;

    const viewMount = this.root.querySelector('#view-root');
    if (this.route.tab === 'home') {
      renderHomeView(viewMount, navApi);
    } else if (this.route.tab === 'subject') {
      renderSubjectView(viewMount, navApi, this.route);
    } else if (this.route.tab === 'mocks') {
      renderMocksView(viewMount, navApi);
    } else if (this.route.tab === 'schedule') {
      renderScheduleView(viewMount, navApi);
    } else if (this.route.tab === 'settings') {
      renderSettingsView(viewMount, navApi);
    }

    this.root.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.navigate(btn.getAttribute('data-nav'));
      });
    });

    this.updateStatus();
    this.renderFocusIsland();
    if (background && viewMount.isConnected) {
      const page = viewMount.querySelector('.page-container');
      if (page) page.style.animation = 'none';
      if (window.scrollY !== previousY) window.scrollTo({top:previousY, behavior:'instant'});
    }
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new FocusStudyApp();
  });
} else {
  new FocusStudyApp();
}


})();