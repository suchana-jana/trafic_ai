Pages.analytics = {
    title: 'Analytics & Reports',

    render() {
        const b = DATA.impact.before;
        const a = DATA.impact.after;
        const w = DATA.weekAcc;

        return `${UI.sim()}

            <div class="stats">
                ${UI.stat(
                    '',
                    '🚗',
                    'Total Vehicles (today, sample)',
                    DATA.hourly.reduce((x, y) => x + y, 0)
                )}

                ${UI.stat(
                    '',
                    '🚨',
                    'Accidents This Week (sample)',
                    w.Low + w.Medium + w.High
                )}

                ${UI.stat(
                    '',
                    '⏱',
                    'Peak Hour (sample)',
                    '6 PM'
                )}

                <div class="card" style="display:flex;align-items:center">
                    <button class="btn cyan full" id="rGen">
                        ⬇ Generate Report
                    </button>
                </div>
            </div>

            <div class="grid2">
                <div class="card">
                    <h3>Traffic Statistics</h3>
                    <div class="chart">
                        <canvas id="aTr"></canvas>
                    </div>
                </div>

                <div class="card">
                    <h3>Vehicle Classification Statistics</h3>
                    <div class="chart">
                        <canvas id="aCl"></canvas>
                    </div>
                </div>

                <div class="card">
                    <h3>Accident Statistics (by severity)</h3>
                    <div class="chart">
                        <canvas id="aAc"></canvas>
                    </div>
                </div>

                <div class="card">
                    <h3>Congestion Analysis (density by junction)</h3>
                    <div class="chart">
                        <canvas id="aCo"></canvas>
                    </div>
                </div>
            </div>

            <div class="card">
                <h3>Before-and-After Accident Comparison</h3>

                ${UI.impactTable()}

                <div class="grid2" style="margin-top:12px">
                    <div class="mini">
                        <div>
                            <span class="lbl">Vehicle count before</span>
                            <div class="val">${b.count}</div>
                        </div>

                        <div>
                            <span class="lbl">Vehicle count after</span>
                            <div class="val">${a.count}</div>
                        </div>
                    </div>

                    <div class="mini">
                        <div>
                            <span class="lbl">Congestion before</span>
                            <div class="val" style="font-size:15px">
                                ${b.cong}
                            </div>
                        </div>

                        <div>
                            <span class="lbl">Congestion after</span>
                            <div class="val" style="font-size:15px">
                                ${a.cong}
                            </div>
                        </div>
                    </div>
                </div>

                <h3>Traffic Impact Analysis</h3>

                <p>
                    After the simulated accident, throughput fell by
                    ${b.count - a.count} vehicles while density rose from
                    ${b.density}% to ${a.density}%, average speed dropped
                    from ${b.speed} to ${a.speed} km/h and the queue grew
                    from ${b.queue} m to ${a.queue} m.

                    Congestion moved from <b>${b.cong}</b> to
                    <b>${a.cong}</b>. (Sample data.)
                </p>
            </div>

            <div class="card">
                <h3>Visual Comparison</h3>
                ${UI.impactCharts('an')}
            </div>`;
    },

    init() {
        const c = State.traffic.classes;

        UI.chart('aTr', {
            type: 'line',

            data: {
                labels: DATA.hours,

                datasets: [{
                    label: 'Vehicles',
                    data: DATA.hourly,
                    borderColor: '#0a1f44',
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

        UI.chart('aCl', {
            type: 'doughnut',

            data: {
                labels: Object.keys(c),

                datasets: [{
                    data: Object.values(c),

                    backgroundColor: [
                        '#0a1f44',
                        '#22d3ee',
                        '#64748b',
                        '#f59e0b'
                    ]
                }]
            }
        });

        UI.chart('aAc', {
            type: 'bar',

            data: {
                labels: Object.keys(DATA.weekAcc),

                datasets: [{
                    label: 'Accidents',
                    data: Object.values(DATA.weekAcc),

                    backgroundColor: [
                        '#16a34a',
                        '#d97706',
                        '#dc2626'
                    ]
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

        UI.chart('aCo', {
            type: 'bar',

            data: {
                labels: State.junctions.map(j => j.name),

                datasets: [{
                    label: 'Density %',
                    data: State.junctions.map(j => j.density),
                    backgroundColor: '#22d3ee'
                }]
            },

            options: {
                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        max: 100,
                        beginAtZero: true
                    }
                }
            }
        });

        UI.drawImpact('an');

        $('#rGen').onclick = () => {
            const b = DATA.impact.before;
            const a = DATA.impact.after;
            const t = State.traffic;

            const rows = [
                ['AI Traffic Management - Report (SIMULATED DATA)'],
                ['Generated', new Date().toLocaleString()],
                [],
                ['Hour', 'Vehicles'],
                ...DATA.hours.map((h, i) => [h, DATA.hourly[i]]),
                [],
                ['Vehicle class', 'Count'],
                ...Object.entries(t.classes),
                [],
                ['Accidents by severity', 'Count'],
                ...Object.entries(DATA.weekAcc),
                [],
                ['Metric', 'Before accident', 'After accident'],
                ['Vehicle count', b.count, a.count],
                ['Density %', b.density, a.density],
                ['Speed km/h', b.speed, a.speed],
                ['Queue m', b.queue, a.queue],
                ['Congestion', b.cong, a.cong]
            ];

            const url = URL.createObjectURL(
                new Blob(
                    [rows.map(r => r.join(',')).join('\n')],
                    { type: 'text/csv' }
                )
            );

            const l = document.createElement('a');

            l.href = url;
            l.download = 'traffic_report_simulated.csv';
            l.click();

            URL.revokeObjectURL(url);

            UI.toast('Report downloaded (simulated data)');
        };
    }
};
