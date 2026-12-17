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
    return Boolean(document.querySelector('#modal-root:not(:empty), input:focus, textarea:focus, select:focus, [contenteditable]:focus, #btn-finish-test'));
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
    if (this.state.profile.lastSubjectId === subjectId) {
      this.state.profile.lastSubjectId = this.state.subjects[0]?.id || null;
    }
    this.save(false, true);
  }

  // --- Study Plan & Spaced Repetition ---
  getActiveTopic(subjectId) {
    const subj = this.getSubject(subjectId);
    if (!subj || !subj.topics.length) return null;
    return subj.topics.find((t) => t.id === subj.activeTopicId) || subj.topics[0];
  }

  setActiveTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    subj.activeTopicId = topicId;
    this.state.profile.lastSubjectId = subjectId;
    this.save();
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

  addTopic(subjectId, { title, module }) {
    const subj = this.getSubject(subjectId);
    if (!subj) return null;
    const newTopic = {
      id: uid('top'),
      module: (module || 'Основной план').trim(),
      title: title.trim(),
      completed: false
    };
    subj.topics.push(newTopic);
    if (!subj.activeTopicId) subj.activeTopicId = newTopic.id;
    this.save(false, true);
    return newTopic;
  }

  deleteTopic(subjectId, topicId) {
    const subj = this.getSubject(subjectId);
    if (!subj) return;
    subj.topics = subj.topics.filter((t) => t.id !== topicId);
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
          { id: uid('blk'), type: 'h1', html: defaultTitle },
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

    if (type === 'table' && Array.isArray(b.rows)) {
      return {
        id,
        type: 'table',
        hasHeader: b.hasHeader !== false,
        firstColAccent: b.firstColAccent !== false,
        rows: b.rows.map((row) =>
          (Array.isArray(row) ? row : []).map((cell) =>
            typeof cell === 'string'
              ? { html: cell, tint: '' }
              : { html: String(cell?.html ?? cell?.text ?? ''), tint: cell?.tint || '' }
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
        html: String(b.html ?? b.text ?? '')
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
        html: String(b.html ?? b.text ?? '')
      };
    }
    return {
      id,
      type: ['h1', 'h2', 'p'].includes(type) ? type : 'p',
      highlight: b.highlight || '',
      label: b.label || '',
      html: String(b.html ?? b.text ?? '')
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

  // --- Topic-Scoped Tests ---
  getTestsForTopic(subjectId, topicId) {
    const fromCode = CODE_TESTS.filter(
      (t) => t.subjectId === subjectId && t.topicId === topicId
    ).map((t) => ({ ...t, source: 'code' }));

    const fromCustom = (this.state.customTests || [])
      .filter((t) => t.subjectId === subjectId && t.topicId === topicId)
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

  addCustomTestFromCode(testObj) {
    const clean = {
      ...testObj,
      id: testObj.id || uid('test'),
      createdAt: new Date().toISOString()
    };
    this.state.customTests = [
      ...(this.state.customTests || []).filter((t) => t.id !== clean.id),
      clean
    ];
    this.save(false, true);
    return clean;
  }

  deleteCustomTest(testId) {
    this.state.customTests = (this.state.customTests || []).filter((t) => t.id !== testId);
    this.save(false, true);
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
      const key = `${testId}::${q.id}`;
      const existing = this.state.mistakes.find((m) => m.key === key);
      if (!existing) {
        this.state.mistakes.unshift({
          key,
          subjectId: origSubj,
          topicId: origTop,
          testId,
          streak: 0,
          addedAt: new Date().toISOString(),
          question: q
        });
      } else {
        existing.streak = 0;
      }
    }
    this.save(false, true);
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
    this.save();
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

  addMockExam({ subjectId, date, source, primaryScore, notes = '' }) {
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
    this.save(false, true);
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
    this.save(false, true);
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
function mountSupabase(root, store) {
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

const NOTE_BLOCK_TOOLS = [
  ['h2', 'Раздел', 'H₂'],
  ['p', 'Абзац', '¶'],
  ['check', 'Чек-лист', ICONS.check],
  ['spoiler', 'Спойлер', ICONS.layers],
  ['formula', 'Формула', '∑']
];
function renderTopicNotesEditor(mount, subject, topic) {
  let note = store.getTopicNote(topic.id);
  let activeBlockId = note?.blocks?.[0]?.id || null;
  let activeCellCoords = null;
  let editingFormulaId = null;

  const copyAiNotePrompt = () => {
    const promptText = buildAiNotePrompt(subject, topic);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('Промпт ИИ для конспекта скопирован');
      });
    } else {
      openPromptReadonlyModal('Промпт ИИ для конспекта', promptText);
    }
  };

  const openPasteAiNote = (appendDefault = false) => {
    openPasteAiNoteModal(mount, subject, topic, appendDefault);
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
          <button class="btn btn-soft-blue btn-sm" id="btn-ai-note-prompt">Промпт для ИИ</button>
          <button class="btn btn-soft btn-sm" id="btn-ai-note-paste">+ Вставить код конспекта</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelector('#btn-init-note').onclick = () => {
      store.ensureTopicNote(topic.id, topic.title);
      renderTopicNotesEditor(mount, subject, topic);
    };
    mount.querySelector('#btn-ai-note-prompt').onclick = copyAiNotePrompt;
    mount.querySelector('#btn-ai-note-paste').onclick = () => openPasteAiNote(false);
    return;
  }

  let blocks = structuredClone(note.blocks || []);

  const persistSilent = () => {
    store.saveTopicNoteBlocks(topic.id, blocks, true);
  };

  const insertImageFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      showToast('Сжатие и сохранение в IndexedDB...');
      const mediaId = await store.saveImageFromFile(file);
      const imgBlock = {
        id: uid('imgb'),
        type: 'image',
        mediaId,
        caption: ''
      };
      const curIdx = blocks.findIndex((b) => b.id === activeBlockId);
      if (curIdx >= 0) blocks.splice(curIdx + 1, 0, imgBlock);
      else blocks.push(imgBlock);
      activeBlockId = imgBlock.id;
      persistSilent();
      redraw();
      showToast('Изображение сохранено в IndexedDB');
    } catch (err) {
      showToast(`Ошибка загрузки: ${err.message}`);
    }
  };

  const redraw = (focusBlockId = null) => {
    const scrollPositions = Array.from(mount.querySelectorAll('.editor-toolbar, .toolbar-row'),
      bar => [bar.scrollLeft, bar.scrollTop]);
    mount.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <span style="font-size:12.5px; color:var(--text-secondary);">
          Поддерживается вставка скриншотов/карт из буфера (Ctrl+V / Вставить) прямо в конспект
        </span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-top-ai-prompt">
            <span style="width:14px;height:14px;display:inline-flex;">${ICONS.copy}</span>
            <span>Промпт ИИ</span>
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-top-ai-paste">
            <span style="width:14px;height:14px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Код ИИ</span>
          </button>
        </div>
      </div>

      <div class="editor-shell${store.sideNoteTools ? ' editor-side' : ''}" id="editor-paste-zone">
        <div class="editor-toolbar" role="group" aria-label="Инструменты конспекта">
          <div class="toolbar-row">
            ${NOTE_BLOCK_TOOLS.map(([type, label, icon]) => `
              <button type="button" class="tool-btn" data-add-block="${type}" aria-label="Добавить блок «${label}»">
                <span class="rail-symbol" aria-hidden="true">${icon}</span>
                <span><span class="toolbar-plus">+ </span>${label}</span>
              </button>`).join('')}
            <button type="button" class="tool-btn" data-add-block="table">
              <span style="width:13px;height:13px;display:inline-flex;">${ICONS.table}</span>
              <span>Таблица</span>
            </button>
            <label class="tool-btn" style="cursor:pointer;" title="Добавить карту, чертёж или схему в IndexedDB">
              <span style="width:14px;height:14px;display:inline-flex;">${ICONS.image}</span>
              <span>Фото</span>
              <input type="file" id="note-img-input" accept="image/*" style="display:none;" />
            </label>

            <span class="tool-divider"></span>

            <button type="button" class="tool-btn" data-cmd="bold" title="Жирный"><b>B</b></button>
            <button type="button" class="tool-btn" data-cmd="italic" title="Курсив"><i>I</i></button>
            <button type="button" class="tool-btn" data-cmd="underline" title="Подчёркнутый"><u>U</u></button>

            <span class="tool-divider"></span>

            <button type="button" class="tool-btn" data-inline-hl="inline-marker-yellow" title="Выделить выбранные слова жёлтым">
              <span class="callout-dot" style="background:#FACC15;"></span>
            </button>
            <button type="button" class="tool-btn" data-inline-hl="inline-marker-blue" title="Выделить выбранные слова голубым">
              <span class="callout-dot" style="background:#60A5FA;"></span>
            </button>
            <button type="button" class="tool-btn" data-inline-hl="inline-marker-pink" title="Выделить выбранные слова розовым">
              <span class="callout-dot" style="background:#F472B6;"></span>
            </button>
          </div>

          <!-- Row 2: Whole-Paragraph Highlighting -->
          <div class="toolbar-row">
            <span class="toolbar-heading">
              Абзац<span> целиком</span>
            </span>
            ${PARAGRAPH_HIGHLIGHTS.map(
              (hl) => `
              <button type="button" class="tool-btn" data-para-hl="${hl.key}" data-para-badge="${hl.badge}" title="${hl.label}" aria-label="Абзац — ${hl.label}">
                <span class="callout-dot" style="background:${hl.dot};"></span>
                <span class="toolbar-full-label">${hl.label}</span>
                <span class="rail-label">${hl.key === 'amber' ? 'Термин' : hl.label.split(' / ')[0]}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <!-- Blocks Canvas -->
        <div class="editor-blocks" id="editor-canvas">
          ${blocks.map((b) => renderBlockHtml(b, editingFormulaId)).join('')}
        </div>

        <div class="editor-footer">
          <span>IndexedDB автосохранение · Блоков: ${blocks.length}</span>
          <button type="button" style="color:var(--ios-red); font-size:12.5px; font-weight:500;" id="btn-clear-note">Очистить конспект темы</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelectorAll('.editor-toolbar, .toolbar-row').forEach((bar, i) => {
      if (scrollPositions[i]) bar.scrollTo(...scrollPositions[i]);
    });
    bindEditorEvents(focusBlockId);
  };

  function bindEditorEvents(focusBlockId) {
    mount.querySelector('#btn-top-ai-prompt').onclick = copyAiNotePrompt;
    mount.querySelector('#btn-top-ai-paste').onclick = () => openPasteAiNote(true);

    mount.querySelector('#note-img-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) insertImageFile(file);
    });

    // Clipboard image paste anywhere inside editor
    mount.querySelector('#editor-paste-zone')?.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) insertImageFile(file);
          return;
        }
      }
    });

    mount.querySelectorAll('button.tool-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') e.preventDefault();
      });
      btn.addEventListener('mousedown', (e) => e.preventDefault());
    });

    mount.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.execCommand(btn.getAttribute('data-cmd'), false, null);
        syncActiveDomContent();
      });
    });

    mount.querySelectorAll('[data-inline-hl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-inline-hl');
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          showToast('Выделите слово в тексте (для целого абзаца используйте кнопки ниже)');
          return;
        }
        document.execCommand(
          'insertHTML',
          false,
          `<span class="${cls}">${escapeHtml(sel.toString())}</span>`
        );
        syncActiveDomContent();
      });
    });

    mount.querySelectorAll('[data-para-hl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = activeBlockId || blocks.find((b) => b.type === 'p' || b.type === 'h2')?.id;
        const blk = blocks.find((b) => b.id === targetId);
        if (!blk || ['table', 'formula', 'image', 'spoiler'].includes(blk.type)) {
          showToast('Поставьте курсор в обычный текстовый абзац для выделения');
          return;
        }
        syncActiveDomContent();
        blk.highlight = btn.getAttribute('data-para-hl');
        blk.label = btn.getAttribute('data-para-badge');
        persistSilent();
        redraw(blk.id);
      });
    });

    // Add blocks (h2, p, check, spoiler, formula, table)
    mount.querySelectorAll('[data-add-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const btype = btn.getAttribute('data-add-block');
        let newBlk;
        if (btype === 'table') {
          newBlk = createDefaultTableBlock();
        } else if (btype === 'check') {
          newBlk = { id: uid('blk'), type: 'check', checked: false, html: '' };
        } else if (btype === 'spoiler') {
          newBlk = {
            id: uid('sp'),
            type: 'spoiler',
            open: true,
            title: 'Вопрос или термин для самопроверки',
            html: ''
          };
        } else if (btype === 'formula') {
          const fid = uid('frm');
          newBlk = { id: fid, type: 'formula', latex: '\\frac{a}{b} = c' };
          editingFormulaId = fid;
        } else {
          newBlk = { id: uid('blk'), type: btype, highlight: '', label: '', html: '' };
        }

        const curIdx = blocks.findIndex((b) => b.id === activeBlockId);
        if (curIdx >= 0) blocks.splice(curIdx + 1, 0, newBlk);
        else blocks.push(newBlk);

        activeBlockId = newBlk.id;
        persistSilent();
        redraw(newBlk.id);
      });
    });

    // Editable text blocks
    mount.querySelectorAll('.note-editable').forEach((ed) => {
      const bid = ed.getAttribute('data-bid');
      const field = ed.getAttribute('data-field') || 'html';

      ed.addEventListener('focus', () => {
        activeBlockId = bid;
        activeCellCoords = null;
      });

      ed.addEventListener('input', () => {
        const blk = blocks.find((b) => b.id === bid);
        if (!blk) return;
        if (field === 'title' || field === 'caption') {
          blk[field] = ed.textContent;
        } else {
          blk.html = ed.innerHTML;
        }
        persistSilent();
      });

      ed.addEventListener('keydown', (e) => {
        if (field !== 'html') return;
        const curBlk = blocks.find((b) => b.id === bid);
        if (curBlk?.type === 'spoiler') return; // Allow multiline inside spoiler body

        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          syncActiveDomContent();
          const curIdx = blocks.findIndex((b) => b.id === bid);
          const nextType = curBlk?.type === 'check' ? 'check' : 'p';
          const created = {
            id: uid('blk'),
            type: nextType,
            checked: false,
            highlight: '',
            label: '',
            html: ''
          };
          blocks.splice(curIdx + 1, 0, created);
          activeBlockId = created.id;
          persistSilent();
          redraw(created.id);
        } else if (e.key === 'Backspace' && ed.textContent.trim() === '' && blocks.length > 1) {
          const curIdx = blocks.findIndex((b) => b.id === bid);
          if (curIdx > 0) {
            e.preventDefault();
            const prevId = blocks[curIdx - 1].id;
            blocks.splice(curIdx, 1);
            activeBlockId = prevId;
            persistSilent();
            redraw(prevId);
          }
        }
      });
    });

    // Spoiler toggle open/collapse
    mount.querySelectorAll('[data-toggle-spoiler]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-toggle-spoiler');
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.open = !blk.open;
          persistSilent();
          redraw();
        }
      });
    });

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
          persistSilent();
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

    // Checklist toggle
    mount.querySelectorAll('[data-toggle-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-toggle-check');
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.checked = !blk.checked;
          persistSilent();
          redraw();
        }
      });
    });

    // Delete block
    mount.querySelectorAll('[data-del-block]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (blocks.length <= 1) {
          showToast('В конспекте должен остаться хотя бы один блок');
          return;
        }
        syncActiveDomContent();
        const bid = btn.getAttribute('data-del-block');
        blocks = blocks.filter((b) => b.id !== bid);
        persistSilent();
        redraw();
      });
    });

    // Table interactions
    mount.querySelectorAll('.cell-editable').forEach((cellEl) => {
      const bid = cellEl.getAttribute('data-tbid');
      const r = Number(cellEl.getAttribute('data-r'));
      const c = Number(cellEl.getAttribute('data-c'));

      cellEl.addEventListener('focus', () => {
        activeBlockId = bid;
        activeCellCoords = { blockId: bid, r, c };
      });

      cellEl.addEventListener('input', () => {
        const tbl = blocks.find((b) => b.id === bid);
        if (tbl?.rows?.[r]?.[c]) {
          tbl.rows[r][c].html = cellEl.innerHTML;
          persistSilent();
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

    mount.querySelector('#btn-clear-note')?.addEventListener('click', () => {
      store.clearTopicNote(topic.id);
      renderTopicNotesEditor(mount, subject, topic);
      showToast('Конспект темы очищен');
    });

    if (focusBlockId) {
      const targetEl =
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"][data-field="html"]`) ||
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"]`) ||
        mount.querySelector(`[data-formula-input="${focusBlockId}"]`);
      if (targetEl) {
        targetEl.focus();
        if (targetEl.isContentEditable) placeCaretAtEnd(targetEl);
      }
    }
  }

  function syncActiveDomContent() {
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

  redraw();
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
  { "type": "spoiler", "title": "Проверь себя: вопрос по теме?", "html": "Точный ответ под спойлером" },
  { "type": "check", "checked": false, "html": "Что обязательно выучить по теме" }
]

Допустимые highlight у абзаца "p": "" (обычный), "amber" (определение), "blue" (правило), "rose" (ловушка/важно), "green" (пример/аргумент), "gray" (врезка).
Допустимые tint у ячеек таблицы: "", "green", "yellow", "rose", "blue".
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

function openPasteAiNoteModal(mount, subject, topic, hasExisting) {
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
        renderTopicNotesEditor(mount, subject, topic);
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
            renderTopicNotesEditor(mount, subject, topic);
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

function normalizeQuestionList(rawQuestions = []) {
  const seenIds = new Set();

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

    // 3. Нормализуем индексы ответов в multiple и single (защита от строковых индексов и 1-based нумерации ИИ)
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
      let cIdx = Number(q.correctIndex ?? q.correctOption ?? q.correct ?? 0);
      if (Number.isNaN(cIdx)) cIdx = 0;
      if (optCount > 0 && cIdx === optCount) cIdx = optCount - 1;
      q.correctIndex = Math.max(0, cIdx);
    }

    return q;
  });
}

function stripLeadingNumber(text = '') {
  return String(text ?? '').replace(/^\s*\d+\s*[.)]\s*/, '');
}

function stripLeadingLetter(text = '') {
  return String(text ?? '').replace(/^\s*[А-ЯЁA-Z]\s*[.)]\s*/i, '');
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
        topicId: topic?.id,
        isMistakeDrill: true,
        title: `Работа над ошибками · ${subject.shortName || subject.name}`,
        description: 'Вопросы удаляются из банка ошибок после 2 верных ответов подряд.',
        questions: subjMistakes.map((m) => ({ ...m.question, _mistakeKey: m.key }))
      };
      renderActiveTestRunner(mount, subject, topic, mistakeTest, 'practice');
      return;
    }
  }

  const tests = topic ? store.getTestsForTopic(subject.id, topic.id) : [];
  const subjectMistakes = (store.state.mistakes || []).filter((m) => m.subjectId === subject.id);
  const canRunSubjectBlitz = Boolean(store.buildClosedTopicsBlitzTest(subject.id, 1));

  mount.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px; flex-wrap:wrap;">
      <div>
        <div style="font-size:16px; font-weight:650;">Тесты по текущей теме</div>
        <div style="font-size:13px; color:var(--text-secondary);">
          Поддержка формул <code>$...$</code>, кодовых файлов и вставки JSON от ИИ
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

    ${
      subjectMistakes.length > 0
        ? `
      <div class="card" style="margin-bottom:14px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px; border-color:rgba(255,59,48,0.22); background:#FFF9F9;">
        <div>
          <div style="font-weight:650; font-size:15px; color:var(--ios-red);">Банк ошибок предмета: ${subjectMistakes.length} вопр.</div>
          <div style="font-size:12.5px; color:var(--text-secondary);">Закрой ошибки в режиме тренировки с разбором</div>
        </div>
        <button class="btn btn-sm" style="background:var(--ios-red); color:#fff;" id="btn-drill-mistakes">Отработать</button>
      </div>
    `
        : ''
    }

    ${
      tests.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.code}
        </div>
        <div style="font-size:17px; font-weight:650;">Для этой темы пока нет тестов</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Тема «${escapeHtml(topic?.title || '')}» чиста. Нажмите <b>«Промпт ИИ»</b>, сгенерируйте тест (формулы поддерживаются через <code>$...$</code>) и вставьте код здесь либо положите файл в <code>content/tests/${escapeHtml(subject.id)}/</code>.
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
          .map((t) => {
            const best = store.getBestAttempt(t.id);
            const maxPts = (t.questions || []).reduce((s, q) => s + (q.points ?? 1), 0);
            return `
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
                        ? `<button class="icon-btn" style="width:32px;height:32px;color:var(--ios-red);" data-del-test="${t.id}" title="Удалить тест">${ICONS.trash}</button>`
                        : ''
                    }
                    <button class="btn btn-soft btn-sm" data-run-test="${t.id}" data-mode="exam">Экзамен</button>
                    <button class="btn btn-primary btn-sm" data-run-test="${t.id}" data-mode="practice">Тренировка →</button>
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

  mount.querySelector('#btn-drill-mistakes')?.addEventListener('click', () => {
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
        renderActiveTestRunner(mount, subject, topic, testObj, mode);
      }
    });
  });
}

function renderActiveTestRunner(mount, subject, topic, testObj, mode = 'practice') {
  const questions = normalizeQuestionList(testObj.questions || []);
  const answers = {};
  const checkedInPractice = {};
  const revealedSelfCheck = {};
  let isFinished = false;
  const startedAt = Date.now();

  const hasAnswer = (q) => {
    const ans = answers[q.id];
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'multiple') return Array.isArray(ans) && ans.length > 0;
    if (q.type === 'matching') return Array.isArray(ans) && ans.some(Boolean);
    if (q.type === 'self_check') return ans.score !== undefined;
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
            store.addCustomTestFromCode({ ...testObj, questions });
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
          <button class="btn btn-soft btn-sm" id="btn-exit-test">Выйти к списку</button>
        </div>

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

    mount.querySelector('#btn-exit-test').onclick = () =>
      renderTopicTestsView(mount, subject, topic);

    bindNavJumps(mount);
    bindEventsWithin(mount);

    mount.querySelector('#btn-finish-test').onclick = () => {
      isFinished = true;
      saveAttemptAndMistakes();
      drawFull();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  };

  function renderQuestionBlock(q, idx) {
    const qNum = idx + 1;
    const isChecked = mode === 'practice' && Boolean(checkedInPractice[q.id]);
    const evalRes = isChecked ? evaluateQuestion(q, answers[q.id]) : null;
    const ptsLabel = `${q.points ?? 1} балл${(q.points ?? 1) === 1 ? '' : (q.points ?? 1) < 5 ? 'а' : 'ов'}`;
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
            ? `<button type="button" class="btn btn-soft-blue btn-sm" style="margin-top:10px;" data-reveal-rubric="${escapeHtml(q.id)}">Показать эталон и критерии ФИПИ</button>`
            : `
          <div class="explanation-box" style="background:#FFFDF5; border-left-color:var(--ios-amber);">
            <div style="font-weight:700; font-size:12.5px; text-transform:uppercase; color:#B45309; margin-bottom:6px;">Ключ и критерии самопроверки:</div>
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
      } else if (!res.isCorrect) {
        wrongQuestions.push(q);
      }
    }

    let refreshedTopicsCount = 0;
    if (testObj.isReviewBlitz) {
      for (const info of topicPerformance.values()) {
        if (info.allOk) {
          store.markTopicReviewed(info.subjId, info.topId, true);
          refreshedTopicsCount++;
        }
      }
      store.save(true, true);
    }

    if (!testObj.isMistakeDrill && !testObj.isReviewBlitz) {
      store.recordTestAttempt({
        testId: testObj.id,
        subjectId: subject.id,
        topicId: topic.id,
        earned,
        maxPoints,
        wrongQuestions
      });
    } else if (testObj.isReviewBlitz && wrongQuestions.length > 0) {
      store.recordTestAttempt({
        testId: testObj.id,
        subjectId: subject.id,
        topicId: topic?.id || subject.activeTopicId,
        earned,
        maxPoints,
        wrongQuestions
      });
    }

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

    mount.innerHTML = `
      <div class="card" style="text-align:center; padding:26px 20px; margin-bottom:16px;">
        <span class="pill-badge tabular" style="background:${summary.pct >= 80 ? 'var(--ios-green-soft)' : 'var(--ios-amber-soft)'}; color:${summary.pct >= 80 ? 'var(--ios-green)' : 'var(--ios-amber)'}; font-size:13px;">
          Результат · ${mins}м ${secs}с
        </span>
        <div class="tabular" style="font-size:44px; font-weight:750; letter-spacing:-0.03em; margin:10px 0 4px;">
          ${summary.pct}%
        </div>
        <div style="font-size:15px; color:var(--text-secondary);">
          Набрано <b>${summary.earned}</b> из <b>${summary.maxPoints}</b> первичных баллов
        </div>
        ${
          summary.refreshedTopicsCount > 0
            ? `<div style="font-size:13px; color:var(--ios-blue); margin-top:6px;">
                Интервал повторения увеличен для ${summary.refreshedTopicsCount} закрытых тем
              </div>`
            : ''
        }
        ${
          summary.wrongCount > 0
            ? `<div style="font-size:13px; color:var(--ios-red); margin-top:6px;">
                ${summary.wrongCount} вопр. добавлены в «Банк ошибок»
              </div>`
            : `<div style="font-size:13px; color:var(--ios-green); margin-top:6px;">Идеально! Ошибок нет.</div>`
        }

        <div style="display:flex; gap:10px; justify-content:center; margin-top:18px; flex-wrap:wrap;">
          <button class="btn btn-soft" id="btn-back-tests">К тестам</button>
          ${
            topic && !topic.completed && !testObj.isReviewBlitz && summary.pct >= 80
              ? `<button class="btn btn-primary" id="btn-mark-topic-done">Закрыть тему в плане ✓</button>`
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
            <span style="font-weight:700; font-size:14px;">Вопрос № ${idx + 1}</span>
            <span class="pill-badge tabular" style="background:${res.isCorrect ? 'var(--ios-green-soft)' : res.isPartial ? 'var(--ios-amber-soft)' : 'var(--ios-red-soft)'}; color:${res.isCorrect ? 'var(--ios-green)' : res.isPartial ? 'var(--ios-amber)' : 'var(--ios-red)'};">
              ${res.earned} / ${res.maxPoints} б.
            </span>
          </div>
          <div style="font-size:15px; margin-bottom:8px;"><b>${idx + 1}.</b> ${renderRichTextWithMath(stripLeadingNumber(q.prompt))}</div>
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
    `;

    mount.querySelector('#btn-back-tests').onclick = () =>
      renderTopicTestsView(mount, subject, topic);

    mount.querySelector('#btn-mark-topic-done')?.addEventListener('click', () => {
      store.toggleTopicCompleted(subject.id, topic.id);
      showToast('Тема закрыта и поставлена на интервальное повторение!');
    });
  }

  drawFull();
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

function openPromptPreviewModal(promptText) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:18px;">Промпт для ИИ</h3>
        <button class="btn btn-soft btn-sm" id="pr-close">Закрыть</button>
      </div>
      <textarea class="ege-input" rows="10" readonly style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(promptText)}</textarea>
    `;
    sheet.querySelector('#pr-close').onclick = close;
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

function parseTestCodeInput(raw) {
  const { data } = parseAiJsonLenient(raw);
  return data;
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

  const resumeSubject =
    subjects.find((s) => s.id === state.profile.lastSubjectId) || subjects[0] || null;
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
        <button class="section-link" id="btn-add-subject">+ Предмет</button>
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
              <div style="font-size:15px; font-weight:650; margin-bottom:2px;">Пробники · 100 баллов</div>
              <div style="font-size:13px; color:var(--text-secondary);">
                ${
                  latestMock
                    ? `${escapeHtml(latestMockSubj?.shortName || 'ЕГЭ')}: <b>${latestMock.secondaryScore}</b> б. (${latestMock.primaryScore}/${latestMock.maxPrimary})`
                    : 'Запиши первый вариант для графика'
                }
              </div>
            </div>
            <span class="pill-badge tabular" style="background:var(--ios-blue-soft); color:var(--ios-blue);">
              ${latestMock ? `${latestMock.secondaryScore} б.` : '+'}
            </span>
          </div>

          <div class="card card-interactive" id="card-mistakes-vault" style="padding: 14px 18px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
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
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-mode-pill')?.addEventListener('click', () => {
    nav.navigate('settings');
  });

  container.querySelectorAll('[data-open-subject]').forEach((el) => {
    el.addEventListener('click', () => {
      const subjectId = el.getAttribute('data-open-subject');
      const tab = el.getAttribute('data-target-tab') || 'plan';
      const topicId = el.getAttribute('data-focus-topic');
      if (topicId) store.setActiveTopic(subjectId, topicId);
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
    nav.startFocusTimer(25, resumeSubject?.id || subjects[0]?.id);
  });

  container.querySelectorAll('[data-start-pomo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mins = Number(btn.getAttribute('data-start-pomo'));
      nav.startFocusTimer(mins, resumeSubject?.id || subjects[0]?.id);
    });
  });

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

function renderCleanPersonalWelcomeCard(firstSubj) {
  return `
    <section class="resume-hero">
      <div class="resume-top">
        <span class="pill-badge" style="background:var(--ios-green-soft); color:var(--ios-green);">
          Полноценный личный режим
        </span>
        <span style="font-size:12.5px; color:var(--text-secondary);">Чистое пространство в IndexedDB</span>
      </div>
      <div>
        <h2 class="resume-topic-title">Составьте свой реальный маршрут подготовки</h2>
        <p class="resume-meta">Откройте любой предмет ниже, добавьте первые темы в пошаговый план — и ведите конспекты, кодовые тесты, карточки и пробники без демо-данных.</p>
      </div>
      ${
        firstSubj
          ? `<div class="resume-actions">
              <button class="btn btn-primary btn-sm" data-open-subject="${firstSubj.id}" data-target-tab="plan">
                Открыть план: ${escapeHtml(firstSubj.name)} →
              </button>
            </div>`
          : ''
      }
    </section>
  `;
}

function renderResumeCard(subject, topic) {
  const hasNote = Boolean(store.getTopicNote(topic.id));
  const testsCount = store.getTestsForTopic(subject.id, topic.id).length;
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
        <p class="resume-meta">${escapeHtml(topic.module)} · ${hasNote ? 'Конспект начат' : 'Конспект чист'} · Тестов: ${testsCount}</p>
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
  const topicTests = activeTopic ? store.getTestsForTopic(subject.id, activeTopic.id) : [];
  const topicCards = activeTopic ? store.getFlashcards(activeTopic.id) : [];

  container.innerHTML = `
    <div class="ios-topbar">
      <div class="ios-topbar-inner">
        <button class="btn btn-soft btn-sm" id="btn-back-home" style="padding:6px 11px;">
          <span style="width:16px;height:16px;display:inline-flex;">${ICONS.chevronLeft}</span>
          <span>Сегодня</span>
        </button>

        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
          <span style="width:10px;height:10px;border-radius:50%;background:${subject.color};flex-shrink:0;"></span>
          <span style="font-weight:650; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            ${escapeHtml(subject.name)}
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
          Тесты <span class="tabular" style="opacity:0.65;">${topicTests.length}</span>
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
              <span>Выбрана тема (${activeIdx + 1} из ${totalTopics}) · ${activeTopic.completed ? 'Закрыта' : 'Сейчас изучаю'}</span>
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
      </div>
    `;
    mount.querySelector('#btn-empty-create-topic').onclick = () => openAddTopicModal(subject);
    return;
  }

  if (subTab === 'plan') {
    renderPlanSubTab(mount, subject, activeTopic, nav);
  } else if (subTab === 'notes') {
    renderTopicNotesEditor(mount, subject, activeTopic);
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
            Выбор темы переключает «Конспект», «Тесты» и «Карточки» под неё.
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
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
              (group) => `
          <div class="module-group">
            <div class="module-title-row">
              <span class="module-title">${escapeHtml(group.module)}</span>
              <span style="font-size:12px; color:var(--text-tertiary);" class="tabular">
                ${group.items.filter((x) => x.topic.completed).length}/${group.items.length}
              </span>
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
                    <div class="plan-item ${isCurrent ? 'is-selected' : ''} ${topic.completed ? 'is-completed' : ''}">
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

                      <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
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
      store.deleteTopic(subject.id, btn.getAttribute('data-delete-topic'));
      showToast('Тема удалена из плана');
    });
  });
}

function renderFlashcardsSubTab(mount, subject, activeTopic) {
  let cards = store.getFlashcards(activeTopic.id);
  let idx = 0;
  let flipped = false;

  const copyCardsAiPrompt = () => {
    const prompt = `Создай набор карточек активного припоминания (термины, даты, формулы, исключения) по предмету «${subject.name}» на тему «${activeTopic.title}».
Верни ТОЛЬКО валидный JSON-массив строго такого формата (формулы можно писать в LaTeX внутри $...$):

[
  { "front": "Термин / Дата / Формула", "back": "Точный краткий ответ" }
]`;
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
            Тема «${escapeHtml(activeTopic.title)}» пуста. Сгенерируйте колоду карточек через ИИ за 10 секунд или добавьте вручную.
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

function openAddTopicModal(subject) {
  const existingModules = [...new Set(subject.topics.map((t) => t.module))];
  const defaultModule = existingModules[existingModules.length - 1] || 'Блок 1 · Основной';

  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <h3 style="margin:0; font-size:19px;">Добавить тему в план</h3>
        <button class="btn btn-soft btn-sm" id="top-cancel">Отмена</button>
      </div>

      <div class="form-group">
        <label class="form-label">Блок / Модуль</label>
        <input class="ege-input" id="top-mod-in" value="${escapeHtml(defaultModule)}" list="existing-mods" />
        <datalist id="existing-mods">
          ${existingModules.map((m) => `<option value="${escapeHtml(m)}"></option>`).join('')}
        </datalist>
      </div>

      <div class="form-group">
        <label class="form-label">Название темы</label>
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
      const created = store.addTopic(subject.id, { title, module });
      if (created && makeActive) {
        store.setActiveTopic(subject.id, created.id);
      }
      close();
      showToast('Тема добавлена в план');
    };
  });
}


// --- src\views\mocks.js ---




let selectedMockSubjectId = null;
function renderMocksView(container) {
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
  mountSupabase(container.querySelector('#cloud'), store);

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
    if (editor) editor.classList.toggle('editor-side', store.sideNoteTools);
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
      const fallback =
        store.getSubject(this.route.subjectId)?.id ||
        store.getSubject(store.state.profile.lastSubjectId)?.id ||
        store.getSubjects()[0]?.id;
      this.route = {
        tab: 'subject',
        subjectId: fallback,
        subTab: this.route.subTab || 'plan',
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
            ${mistakesCount > 0 ? `<span class="tab-badge tabular">${mistakesCount}</span>` : ''}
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