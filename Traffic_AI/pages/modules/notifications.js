Pages.notifications = {
    title: 'Notifications',
    f: 'all',

    render() {
        return `
            <div class="card">
                <div class="bar-top">

                    <div class="chips">
                        ${[
                            ['all', 'All'],
                            ['traffic', 'Traffic Alerts'],
                            ['accident', 'Accident Alerts'],
                            ['priority', 'High Priority']
                        ].map(([k, l]) => `
                            <button class="chip" data-f="${k}">
                                ${l}
                            </button>
                        `).join('')}
                    </div>

                    <div>
                        <button class="btn ghost" id="nAdd">
                            Simulate Traffic Alert
                        </button>

                        <button class="btn" id="nAll">
                            Mark All Read
                        </button>
                    </div>

                </div>

                <div class="alist" id="nList"></div>
            </div>
        `;
    },

    init() {
        $('#view').onclick = e => {
            const t = e.target;

            if (t.dataset.f) {
                this.f = t.dataset.f;
            }

            if (t.dataset.read) {
                const a = State.alerts.find(
                    x => String(x.id) === t.dataset.read
                );

                if (a) {
                    a.read = true;
                }
            }

            if (t.id === 'nAll') {
                State.alerts.forEach(a => a.read = true);
            }

            if (t.id === 'nAdd') {
                State.addAlert(
                    'traffic',
                    'Congestion warning (simulated)',
                    'Simulated alert: density increasing at Riverside Road.'
                );
            }

            this.paint();
            App.updateBell();
        };
    },

    paint() {
        if (!$('#nList')) return;

        $$('.chip').forEach(c => {
            c.classList.toggle('on', c.dataset.f === this.f);
        });

        const l = State.alerts.filter(a =>
            this.f === 'all' ||
            (
                this.f === 'priority'
                    ? a.prio || a.type === 'priority'
                    : a.type === this.f
            )
        );

        UI.setH(
            'nList',
            l.length
                ? l.map(a => `
                    <div class="it ${a.read ? '' : 'unread'}">

                        <div class="b">
                            <b>${UI.esc(a.title)}</b>

                            ${UI.badge(
                                a.type,
                                a.prio ? 'bad' : 'info'
                            )}

                            ${a.read
                                ? ''
                                : UI.badge('Unread', 'warn')
                            }

                            <br>

                            <small>${UI.esc(a.msg)}</small>
                        </div>

                        <div style="text-align:right">
                            <small>${a.time}</small>
                            <br>

                            ${a.read
                                ? '<small>Read</small>'
                                : `
                                    <button
                                        class="btn ghost"
                                        data-read="${a.id}">
                                        Mark as read
                                    </button>
                                `
                            }
                        </div>

                    </div>
                `).join('')
                : '<p class="muted">No notifications.</p>'
        );
    }
};