const Sim = {
  start() {
    State.monitoring = true;
    clearInterval(State.timer);

    State.timer = setInterval(() => Sim.tick(), 2000);
    Sim.tick();
  },

  stop() {
    State.monitoring = false;
    clearInterval(State.timer);
  },

  tick() {
    const t = State.traffic;

    const j = (v, p) =>
      Math.max(0, Math.round(v + (Math.random() - 0.5) * p));

    for (const k in t.classes) {
      t.classes[k] = j(t.classes[k], 10);
    }

    t.total = Object.values(t.classes).reduce((a, b) => a + b, 0);

    t.density = Math.min(100, Math.max(10, j(t.density, 12)));
    t.speed = Math.max(5, j(60 - t.density * 0.5, 6));
    t.queue = j(t.density * 0.3, 6);

    const p = Pages[App.route];

    if (p && p.paint) {
      p.paint();
    }
  }
};

const App = {
  route: 'dashboard',

  go() {
    const r = (location.hash || '#dashboard').slice(1);

    const prev = Pages[App.route];
    if (prev && prev.destroy) prev.destroy();

    App.route = Pages[r] ? r : 'dashboard';

    const pg = Pages[App.route];

    Object.values(UI.charts).forEach(c => c.destroy());
    UI.charts = {};

    const v = $('#view');
    v.onclick = null;

    Sidebar.render(App.route);
    Topbar.render(pg.title);

    v.innerHTML = pg.render();

    if (pg.init) pg.init();
    if (pg.paint) pg.paint();

    App.updateBell();
    $('#sidebar').classList.remove('open');

    window.scrollTo(0, 0);
  },

  updateBell() {
    UI.set('bellN', State.unread() || '');
  }
};

document.addEventListener('click', e => {
  if (e.target.id === 'logoutBtn') {
    Sim.stop();
    Auth.logout();
  }

  if (e.target.id === 'menuBtn') {
    $('#sidebar').classList.toggle('open');
  }
});

if (!Auth.current()) {
  location.href = '../index.html';
} else {
  window.addEventListener('hashchange', App.go);
  App.go();
}
