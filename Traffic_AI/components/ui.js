// DOM Selectors
const $ = (s, r = document) => r.querySelector(s);

const $$ = (s, r = document) => [
    ...r.querySelectorAll(s)
];

// Pages Object
const Pages = {};

// UI Helper Functions
const UI = {

    charts: {},

    // Escape HTML Special Characters
    esc: s => String(s).replace(
        /[&<>"']/g,
        c => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c])
    ),

    // Badge Component
    badge: (t, c = '') =>
        `<span class="badge ${c}">${t}</span>`,

    // CSS Class Based on Traffic Level
    cls: l => ({
        Low: 'ok',
        Medium: 'warn',
        High: 'bad',
        'Free Flow': 'ok',
        Moderate: 'warn',
        Heavy: 'bad',
        Severe: 'bad'
    }[l] || ''),

    // Set Text Content
    set(id, v) {
        const e = document.getElementById(id);

        if (e) {
            e.textContent = v;
        }
    },

    // Set HTML Content
    setH(id, v) {
        const e = document.getElementById(id);

        if (e) {
            e.innerHTML = v;
        }
    },

    // Statistics Card
    stat: (id, icon, label, val, sub = '') => `
        <div class="card stat">
            <div class="ico">${icon}</div>

            <div>
                <div class="lbl">${label}</div>
                <div class="val" id="${id}">${val}</div>
                <div class="sub">${sub}</div>
            </div>
        </div>
    `,

    // Simulation Warning
        sim: () => ``
,
    // Toast Notification
    toast(m) {
        let t = $('#toast');

        if (!t) {
            t = document.createElement('div');
            t.id = 'toast';
            document.body.appendChild(t);
        }

        t.textContent = m;
        t.className = 'show';

        clearTimeout(t._h);

        t._h = setTimeout(
            () => t.className = '',
            2600
        );
    },

    // Chart Rendering
    chart(id, cfg) {
        const el = document.getElementById(id);

        if (!el) return;

        if (typeof Chart === 'undefined') {
            el.parentElement.innerHTML = `
                <p class="muted">
                    Chart library not loaded (internet needed for CDN).
                </p>
            `;
            return;
        }

        Chart.defaults.maintainAspectRatio = false;

        if (this.charts[id]) {
            this.charts[id].destroy();
        }

        this.charts[id] = new Chart(el, cfg);
    },

    // Accident Impact Comparison Table
    impactTable() {
        const b = DATA.impact.before;
        const a = DATA.impact.after;

        const rows = [
            ['Vehicle count', b.count, a.count],
            ['Traffic density (%)', b.density, a.density],
            ['Average speed (km/h)', b.speed, a.speed],
            ['Queue length (m)', b.queue, a.queue]
        ]
            .map(([m, x, y]) => `
                <tr>
                    <td>${m}</td>
                    <td>${x}</td>
                    <td>${y}</td>
                    <td>${y > x ? '+' : ''}${y - x}</td>
                </tr>
            `)
            .join('');

        return `
            <div class="tblwrap">
                <table>
                    <thead>
                        <tr>
                            <th>Metric</th>
                            <th>Before Accident</th>
                            <th>After Accident</th>
                            <th>Change</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${rows}

                        <tr>
                            <td>Congestion level</td>

                            <td>
                                ${UI.badge(b.cong, UI.cls(b.cong))}
                            </td>

                            <td>
                                ${UI.badge(a.cong, UI.cls(a.cong))}
                            </td>

                            <td>
                                ${
                                    CONG[a.cong] > CONG[b.cong]
                                        ? '↑ Worsened'
                                        : '—'
                                }
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    },

    // Accident Impact Comparison Charts
    impactCharts(p) {
        return `
            <div class="grid3">

                <div>
                    <h3>Vehicle Count Comparison</h3>
                    <div class="chart">
                        <canvas id="${p}1"></canvas>
                    </div>
                </div>

                <div>
                    <h3>Traffic Density Comparison (%)</h3>
                    <div class="chart">
                        <canvas id="${p}2"></canvas>
                    </div>
                </div>

                <div>
                    <h3>Congestion Level Change</h3>
                    <div class="chart">
                        <canvas id="${p}3"></canvas>
                    </div>
                </div>

            </div>
        `;
    },

    // Draw Accident Impact Charts
    drawImpact(p) {
        const b = DATA.impact.before;
        const a = DATA.impact.after;

        const mk = (id, l, x, y, max) =>
            UI.chart(id, {
                type: 'bar',

                data: {
                    labels: ['Before', 'After'],

                    datasets: [
                        {
                            label: l,
                            data: [x, y],

                            backgroundColor: [
                                '#0a1f44',
                                '#22d3ee'
                            ]
                        }
                    ]
                },

                options: {
                    plugins: {
                        legend: {
                            display: false
                        }
                    },

                    scales: {
                        y: {
                            beginAtZero: true,
                            max
                        }
                    }
                }
            });

        mk(p + '1', 'Vehicles', b.count, a.count);
        mk(p + '2', 'Density', b.density, a.density, 100);

        mk(
            p + '3',
            'Congestion (1=Free … 4=Severe)',
            CONG[b.cong],
            CONG[a.cong],
            4
        );
    }
};