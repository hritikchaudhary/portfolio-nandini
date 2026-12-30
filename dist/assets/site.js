'use strict';

// The browser can cancel a cross-document transition on quick Back or reload.
function watchNavigation(event) {
  const transition = event.viewTransition;
  if (!transition) return;
  for (const phase of [transition.ready, transition.updateCallbackDone, transition.finished]) {
    phase.catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') console.error(error);
    });
  }
}
watchNavigation({viewTransition: document.activeViewTransition});
window.addEventListener('pageswap', watchNavigation);
window.addEventListener('pagereveal', watchNavigation);

/* HTML links and details are the baseline. Each enhancement is independent. */
function setLayoutControls() {
  const modes = document.querySelector('.views');
  const work = document.querySelector('.projects');
  if (!modes || !work) return;
  const key = 'nandini:portfolio-view';
  function render(view, clicked = false) {
    if (!['gallery','list'].includes(view)) return;
    const changed = view !== work.dataset.view;
    work.dataset.view = view;
    for (const b of modes.querySelectorAll('.mode')) {
      b.setAttribute('aria-pressed', String(b.dataset.layout === view));
    }
    if (clicked && changed) {
      work.classList.add('switched');
      try { sessionStorage.setItem(key, view); } catch {}
    }
  }
  const url = new URL(location.href);
  try { render(url.searchParams.get('view') || sessionStorage.getItem(key)); } catch { render(url.searchParams.get('view')); }
  work.addEventListener('click', event => {
    const card = event.target.closest('.project');
    if (!card || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    history.replaceState({...history.state, origin: card.pathname, top: scrollY, view: work.dataset.view}, '');
  });
  window.addEventListener('pageshow', () => {
    const state = history.state;
    if (!state?.origin) return;
    render(state.view);
    const origin = [...work.querySelectorAll('.project')].find(card => card.pathname === state.origin);
    if (origin) {
      origin.focus({preventScroll:true});
      scrollTo({top:state.top,behavior:'instant'});
    }
  });
  modes.hidden = false;
  modes.addEventListener('click', e => {
    const button = e.target.closest('.mode');
    if (!button) return;
    render(button.dataset.layout, true);
    url.hash = location.hash;
    url.searchParams.set('view', button.dataset.layout);
    history.replaceState(null,'',url);
  });
  work.addEventListener('animationend', () => work.classList.remove('switched'));
}

function setCall() {
  const dial = document.querySelector('.pickup');
  const modal = document.querySelector('#call');
  if (!dial || !modal || !modal.showModal) return;
  const start = modal.querySelector('.story-start');
  const end = modal.querySelector('.story-end');
  const heading = modal.querySelector('#finding');
  let previous;
  function reset() {
    start.hidden = false;
    end.hidden = true;
    modal.setAttribute('aria-labelledby','call-title');
    modal.scrollTop = 0;
  }
  dial.setAttribute('aria-haspopup','dialog');
  dial.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    reset();
    modal.showModal();
  });
  modal.querySelectorAll('[data-hunch]').forEach(choice => {
    choice.addEventListener('click', () => {
      previous = choice;
      heading.textContent = choice.dataset.hunch === 'app'
        ? 'That was our first hunch, too.'
        : 'That’s what borrowers brought up.';
      start.hidden = true;
      end.hidden = false;
      modal.setAttribute('aria-labelledby','finding');
      heading.focus({preventScroll:true});
      modal.scrollTop = 0;
    });
  });
  modal.querySelector('.again').addEventListener('click', () => {
    reset();
    previous.focus({preventScroll:true});
  });
  modal.querySelector('.dismiss').addEventListener('click', () => modal.close());
  let startedOutside = false;
  modal.addEventListener('pointerdown', e => {startedOutside = e.target === modal;});
  modal.addEventListener('click', e => {
    if (startedOutside && e.target === modal) modal.close();
    if (e.target.closest('a')) modal.close();
  });
  modal.addEventListener('close', () => dial.focus({preventScroll:true}));
  window.addEventListener('pagehide', () => {if (modal.open) modal.close();});
}

function setExperiment() {
  const demo = document.querySelector('.experiment');
  if (!demo) return;
  const group = demo.querySelector('.choices');
  const options = [...group.querySelectorAll('button')];
  const scene = demo.querySelector('.scene');
  const labels = [...scene.querySelectorAll('[data-states]')];
  function choose(button) {
    const index = options.indexOf(button);
    demo.dataset.step = index;
    for (const label of labels) label.textContent = label.dataset.states.split('|')[index];
    for (const other of options) {
      other.setAttribute('aria-pressed',String(button === other));
      document.getElementById(other.getAttribute('aria-controls')).hidden = button !== other;
    }
  }
  for (const option of options) {
    option.addEventListener('click', () => choose(option));
  }
  choose(options[options.length - 1]);
  demo.querySelector('picture').hidden = true;
  scene.hidden = false;
  group.hidden = false;
}

function setMailbox() {
  const copy = document.querySelector('.copy');
  if (!copy) return;
  copy.hidden = false;
  const status = copy.querySelector('.bubble');
  let timeout;
  copy.addEventListener('click', async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(copy.dataset.address);
      copy.classList.add('done');
      status.textContent = 'Email copied';
    } catch {
      const link = copy.parentElement.querySelector('a');
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(link);
      selection.removeAllRanges();
      selection.addRange(range);
      copy.classList.remove('done');
      status.textContent = 'Address selected. Copy to use it.';
    }
    timeout = setTimeout(() => {
      status.textContent = '';
      copy.classList.remove('done');
    }, 2350);
  });
}

function setClock() {
  const node = document.querySelector('.local');
  if (!node || !window.Intl) return;
  const format = new Intl.DateTimeFormat('en-IN', {
    timeZone:'Asia/Kolkata', hour:'numeric', minute:'2-digit', hour12:true
  });
  let timer;
  function tick() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    node.dateTime = now.toISOString();
    node.textContent = format.format(now).toLowerCase();
    node.hidden = false;
    timer = setTimeout(tick,60050 - (Date.now() % 60000));
  }
  document.addEventListener('visibilitychange', tick);
  tick();
}

setLayoutControls();
setCall();
setExperiment();
setMailbox();
setClock();
