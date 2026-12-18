Pages.dashboard = {
    title: 'Dashboard',

    render() {
        return `${UI.sim()}

            <div class="stats">
                ${UI.stat('dVeh', '🚗', 'Total Vehicles Detected', '')}
                ${UI.stat('dDens', '📈', 'Current Traffic Density', '')}
                ${UI.stat('dAcc', '🚨', 'Active Accidents', '')}
                ${UI.stat('dCong', '🚧', 'Congestion Status', '')}
                ${UI.stat('dMon', '📹', 'Traffic Monitoring', '')}
            </div>

            <div class="grid2">
                <div class="card">
                    <h3>Traffic Overview (sample hourly vehicles)</h3>

                    <div class="chart">
                        <canvas id="dOver"></canvas>
                    </div>
                </div>

                <div class="card">
                    <h3>Accident Impact Overview (before vs after)</h3>

                    <div class="chart">
                        <canvas id="dImp"></canvas>
                    </div>
                </div>
            </div>

            <div class="grid2">
                <div class="card">
                    <h3>Recent Alerts</h3>

                    <div class="alist" id="dAlerts"></div>

                    <a href="#notifications"
                       class="btn ghost"
                       style="display:inline-block;margin-top:10px">
                        View all
                    </a>
                </div>

                <div class="card">
                    <h3>Accident Information</h3>

                    <div id="dAccInfo"></div>
                </div>
            </div>

            <div class="card">
                <h3>Quick Access</h3>

                <div class="quick">
                    ${NAV.slice(1).map(([k, i, l]) =>
                        `<a href="#${k}">
                            <span>${i}</span>${l}
                        </a>`
                    ).join('')}
                </div>
            </div>`;
    },

    init() {
        const b = DATA.impact.before;
        const a = DATA.impact.after;

        UI.chart('dOver', {
            type: 'line',

            data: {
                labels: DATA.hours,

                datasets: [{
                    label: 'Vehicles',
                    data: DATA.hourly,
                    borderColor: '#0a1f44',
                    backgroundColor: 'rgba(34,211,238,.2)',
                    fill: true,
                    tension: .3
                }]
            },

            options: {
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });

        UI.chart('dImp', {
            type: 'bar',

            data: {
                labels: [
                    'Density (%)',
                    'Speed (km/h)',
                    'Queue (m)'
                ],

                datasets: [
                    {
                        label: 'Before',
                        data: [b.density, b.speed, b.queue],
                        backgroundColor: '#0a1f44'
                    },

                    {
                        label: 'After',
                        data: [a.density, a.speed, a.queue],
                        backgroundColor: '#22d3ee'
                    }
                ]
            }
        });
    },

    paint() {
        const t = State.traffic;
        const l = State.level();
        const c = State.congestion();
        const a = State.accident;

        UI.set('dVeh', t.total);

        UI.setH(
            'dDens',
            `${t.density}% ${UI.badge(l, UI.cls(l))}`
        );

        UI.set('dAcc', a ? 1 : 0);

        UI.setH(
            'dCong',
            UI.badge(c, UI.cls(c))
        );

        UI.setH(
            'dMon',
            State.monitoring
                ? UI.badge('Running (simulated)', 'ok')
                : UI.badge('Stopped')
        );

        UI.setH(
            'dAlerts',
            State.alerts.slice(0, 5).map(x =>
                `<div class="it ${x.read ? '' : 'unread'}">
                    <div class="b">
                        <b>${UI.esc(x.title)}</b>
                        <br>
                        <small>${UI.esc(x.msg)}</small>
                    </div>

                    <small>${x.time}</small>
                </div>`
            ).join('')
        );

        UI.setH(
            'dAccInfo',

            a
                ? `${UI.badge('SIMULATED', 'info')}

                    <div class="kv">
                        <b>Location</b>
                        <span>${a.location}</span>

                        <b>Severity</b>
                        <span>${UI.badge(a.severity, UI.cls(a.severity))}</span>

                        <b>Confidence</b>
                        <span>${a.conf}% (sample)</span>

                        <b>Road blockage</b>
                        <span>${SEV[a.severity].block}</span>

                        <b>Detected at</b>
                        <span>${a.time}</span>
                    </div>`

                : '<p class="muted">No active accident. Run a simulated detection in the Accident Detection module.</p>'
        );
    }
};
