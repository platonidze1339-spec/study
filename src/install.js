(() => {
  const box = document.getElementById('install-focus');
  if (!box?.showModal || window.top !== window || !isSecureContext || !location.protocol.startsWith('http')) return;
  const standalone = matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  const later = box.querySelector('[data-install-later]');
  const action = box.querySelector('[data-install-action]');
  const steps = box.querySelector('ol');
  const info = box.querySelector('p');
  const title = box.querySelector('h2');
  const reminder = 'focus.install.after';
  const installed = 'focus.install.done';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
  let pending;
  let done = read(installed) === '1';
  const inApp = () => standalone.matches || navigator.standalone === true;
  function refresh() {
    document.documentElement.toggleAttribute('data-can-install', !done && !inApp());
    if (done || inApp()) {
      if (box.open) box.close();
      return;
    }
    action.textContent = pending ? 'Установить' : 'Как установить';
    action.hidden = !pending && !steps.hidden;
  }
  function show() {
    if (done || inApp() || box.open) return;
    title.textContent = 'Установить «Фокус»?';
    info.textContent = apple
      ? 'Добавь «Фокус» на экран «Домой» и войди через иконку. Так браузер и приложение не займут два места в лимите устройств.'
      : 'Запускай «Фокус» по иконке и повторяй сохранённые материалы даже без интернета.';
    steps.hidden = true;
    refresh();
    box.showModal();
  }
  function instructions() {
    const lines = apple ? [
      'Открой сайт в Safari и нажми «Поделиться». Если кнопка скрыта, открой меню «…».',
      'Выбери «На экран Домой».',
      'Включи «Открывать как веб-приложение», если есть такой пункт, и нажми «Добавить».'
    ] : android ? [
      'Открой сайт в Chrome и нажми ⋮.',
      'Выбери «Добавить на главный экран» или «Установить приложение».',
      'Подтверди установку и открой «Фокус» по иконке.'
    ] : [
      'В Chrome или Edge найди значок установки справа в адресной строке.',
      'Нажми на него и выбери «Установить». В Safari на Mac открой «Файл» → «Добавить в Dock».'
    ];
    title.textContent = 'Как установить «Фокус»';
    info.textContent = 'Если такого пункта нет, можно продолжить в браузере.';
    steps.replaceChildren(...lines.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
    steps.hidden = false;
    refresh();
    later.focus();
  }
  function finish() {
    done = true;
    write(installed,'1');
    pending = null;
    refresh();
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
    done = false;
    write(installed,'0');
    refresh();
  });
  window.addEventListener('appinstalled', finish);
  standalone.addEventListener('change', refresh);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-install-focus]')) show();
  });
  box.addEventListener('close', () => write(reminder, Date.now() + 7 * 86400000));
  later.onclick = () => box.close();
  action.onclick = async () => {
    if (!pending) return instructions();
    const prompt = pending;
    pending = null;
    action.disabled = true;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') finish();
      else box.close();
    } catch {
      instructions();
    } finally {
      action.disabled = false;
    }
  };
  if (inApp()) finish();
  else {
    refresh();
    if (!(Number(read(reminder)) > Date.now())) show();
  }
})();
