Pages.accident = {
    title: 'Accident Detection',

    render() {
        return `${UI.sim()}
            <div class="grid2">
                <div class="card">
                    <h3>Sample Traffic Video</h3>

                    <div class="vid">
                        <video id="aVideo" controls muted loop></video>
                        <span class="tag" id="aTag" hidden>SIMULATED</span>
                    </div>

                    <p class="muted" id="aNote"></p>

                    <label>Demo severity to simulate</label>

                    <select id="aSev">
                        <option>Low</option>
                        <option selected>Medium</option>
                        <option>High</option>
                    </select>

                    <div class="actions">
                        <button class="btn cyan" id="aStart">
                            Start Accident Detection
                        </button>

                        <button class="btn ghost" id="aReset">
                            Clear Accident
                        </button>
                    </div>
                </div>

                <div class="card">
                    <h3>Accident Detection Status</h3>
                    <div id="aInfo"></div>
                </div>
            </div>

            <div class="card" id="aImpact"></div>`;
    },

    init() {
        const v = $('#aVideo');

        v.src = '../videos/sample_traffic.mp4';

        v.onerror = () => {
            $('#aNote').textContent =
                'Place a sample video at videos/sample_traffic.mp4 (detection still runs as a simulation).';
        };

        $('#aStart').onclick = () => {
            if (State.accident) {
                return UI.toast('An accident is already active. Clear it first.');
            }

            const sev = $('#aSev').value;

            this.busy = true;

            v.play().catch(() => { });
            this.paint();

            setTimeout(() => {
                const s = SEV[sev];

                const conf = s.conf[0] +
                    Math.round(
                        Math.random() * (s.conf[1] - s.conf[0])
                    );

                State.accident = {
                    severity: sev,
                    conf,
                    location: DATA.places[1].n + ' (demo location)',
                    time: now(),
                    notified: false
                };

                this.busy = false;

                State.addAlert(
                    'accident',
                    'Accident detected (simulated)',
                    `${sev} severity at ${DATA.places[1].n}. ${s.block}.`,
                    sev === 'High'
                );

                if (sev === 'High') {
                    State.addAlert(
                        'priority',
                        'High-priority incident',
                        'Full road blockage (simulated). Immediate attention required.',
                        true
                    );
                }

                UI.toast('Simulated accident detected');

                if (App.route === 'accident') {
                    this.paint();
                }
            }, 2500);
        };

        $('#aReset').onclick = () => {
            State.accident = null;

            this.paint();

            UI.toast('Accident cleared');
        };

        $('#view').onclick = e => {
            if (e.target.id === 'aNotify') {
                State.accident.notified = true;

                State.addAlert(
                    'accident',
                    'Accident notification generated',
                    `Notification: ${State.accident.severity} severity accident at ${State.accident.location} (simulated).`,
                    State.accident.severity === 'High'
                );

                this.paint();

                UI.toast('Notification generated');
            }
        };
    },

    paint() {
        if (!$('#aInfo')) return;

        const a = State.accident;

        $('#aTag').hidden = !(a || this.busy);

        if (this.busy) {
            return UI.setH(
                'aInfo',
                UI.badge('Analyzing video… (simulated)', 'warn')
            ), UI.setH('aImpact', '');
        }

        if (!a) {
            UI.setH(
                'aInfo',
                UI.badge('No accident detected') +
                '<p class="muted" style="margin-top:8px">Press “Start Accident Detection” to run a simulated scenario.</p>'
            );

            return UI.setH('aImpact', '');
        }

        const s = SEV[a.severity];
        const c = s.cong;

        UI.setH(
            'aInfo',
            `<div class="alert bad">
                🚨 <b>ACCIDENT ALERT</b>
                ${UI.badge('SIMULATED RESULT', 'info')}
            </div>

            <div class="kv">
                <b>Status</b>
                <span>Accident detected</span>

                <b>Location</b>
                <span>${a.location}</span>

                <b>Severity</b>
                <span>${UI.badge(a.severity, UI.cls(a.severity))}</span>

                <b>AI confidence</b>
                <span>${a.conf}% (sample value)</span>

                <b>Road blockage</b>
                <span>${s.block}</span>

                <b>Detected at</b>
                <span>${a.time}</span>
            </div>

            <div class="actions">
                <button class="btn" id="aNotify" ${a.notified ? 'disabled' : ''}>
                    ${a.notified ? 'Notification Generated ✓' : 'Generate Accident Notification'}
                </button>

                <a class="btn ghost" href="#dashboard">
                    Show on Dashboard
                </a>
            </div>`
        );

        UI.setH(
            'aImpact',
            `<h3>
                Accident Impact Information
                ${UI.badge('SIMULATED', 'info')}
            </h3>

            <div class="tblwrap">
                <table>
                    <thead>
                        <tr>
                            <th>Related traffic condition</th>
                            <th>Value</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td>Severity</td>
                            <td>${UI.badge(a.severity, UI.cls(a.severity))}</td>
                        </tr>

                        <tr>
                            <td>Road blockage</td>
                            <td>${s.block}</td>
                        </tr>

                        <tr>
                            <td>Traffic density nearby</td>
                            <td>${s.dens}%</td>
                        </tr>

                        <tr>
                            <td>Average speed</td>
                            <td>${s.speed} km/h</td>
                        </tr>

                        <tr>
                            <td>Queue length</td>
                            <td>${s.queue} m</td>
                        </tr>

                        <tr>
                            <td>Congestion level</td>
                            <td>${UI.badge(c, UI.cls(c))}</td>
                        </tr>

                        <tr>
                            <td>Estimated added delay</td>
                            <td>${s.delay}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p style="margin-top:10px">
                <b>Impact on traffic:</b>
                the ${a.severity.toLowerCase()}-severity accident
                causes ${s.block.toLowerCase()},
                raising density to ${s.dens}%
                and slowing traffic to ${s.speed} km/h (sample values).
            </p>`
        );
    }
};
