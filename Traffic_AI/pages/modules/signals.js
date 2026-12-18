Pages.signals = {
    title: 'Signal Control',
    sel: 0,

    // AI Signal Timing Recommendation
    rec(j) {
        const g = j.density >= 70
            ? 50
            : j.density >= 40
                ? 40
                : 25;

        const r = j.density >= 70
            ? 30
            : j.density >= 40
                ? 35
                : 40;

        return {
            g,
            y: 5,
            r,

            why: j.density >= 70
                ? 'High density → longer green to clear the queue.'
                : j.density >= 40
                    ? 'Medium density → balanced timing.'
                    : 'Low density → shorter green, more time for cross traffic.'
        };
    },

    // Render Signal Control Page
    render() {
        return `
            ${UI.sim()}

            <div class="card">
                <label style="margin-top:0">
                    Select Junction
                </label>

                <select id="sJ">
                    ${State.junctions.map((j, i) => `
                        <option value="${i}">
                            ${j.id} – ${j.name}
                        </option>
                    `).join('')}
                </select>
            </div>

            <div class="grid2">

                <div class="card">
                    <h3>Junction Information</h3>
                    <div id="sInfo"></div>
                </div>

                <div class="card">
                    <h3>
                        AI Signal Timing Recommendation
                        ${UI.badge('SIMULATED', 'info')}
                    </h3>

                    <div id="sRec"></div>
                </div>

            </div>

            <div class="grid2">

                <div class="card">
                    <h3>All Junctions (simulated status)</h3>

                    <div class="tblwrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Junction</th>
                                    <th>Density</th>
                                    <th>Signal</th>
                                    <th>G/Y/R (s)</th>
                                </tr>
                            </thead>

                            <tbody id="sAll"></tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3>Signal Update Log</h3>

                    <div id="sLog" class="muted">
                        No updates yet.
                    </div>
                </div>

            </div>
        `;
    },

    // Initialize Signal Control
    init() {
        $('#sJ').value = this.sel;

        $('#sJ').onchange = e => {
            this.sel = +e.target.value;
            this.paint();
        };

        $('#view').onclick = e => {
            const j = State.junctions[this.sel];

            // Simulate Next Signal Phase
            if (e.target.id === 'sNext') {
                j.phase = {
                    red: 'green',
                    green: 'amber',
                    amber: 'red'
                }[j.phase];

                this.paint();
            }

            // Apply AI Signal Recommendation
            if (e.target.id === 'sApply') {
                const r = this.rec(j);

                Object.assign(j, {
                    g: r.g,
                    y: r.y,
                    r: r.r
                });

                State.signalLog.unshift(
                    `${now()} – ${j.name}: set to ${r.g}/${r.y}/${r.r}s (simulated)`
                );

                this.paint();

                UI.toast('Simulated signal updated');
            }
        };
    },

    // Update Signal Information
    paint() {
        if (!$('#sInfo')) return;

        const j = State.junctions[this.sel];

        const r = this.rec(j);

        const l = State.level.call({
            traffic: {
                density: j.density
            }
        });

        const lamp = p =>
            j.phase === p ? 'on ' : '';

        // Junction Information
        UI.setH(
            'sInfo',
            `
                <div style="display:flex;gap:20px;align-items:center">

                    <div class="lights">
                        <i class="${lamp('red')}r"></i>
                        <i class="${lamp('amber')}y"></i>
                        <i class="${lamp('green')}g"></i>
                    </div>

                    <div class="kv">

                        <b>Junction</b>
                        <span>${j.id} – ${j.name}</span>

                        <b>Traffic density</b>
                        <span>
                            ${j.density}%
                            ${UI.badge(l, UI.cls(l))}
                        </span>

                        <b>Current signal</b>
                        <span>
                            ${j.phase.toUpperCase()} (simulated)
                        </span>

                        <b>Current timing</b>
                        <span>
                            G ${j.g}s · Y ${j.y}s · R ${j.r}s
                        </span>

                    </div>
                </div>

                <div class="actions">
                    <button class="btn ghost" id="sNext">
                        Simulate Next Phase
                    </button>
                </div>
            `
        );

        // AI Signal Timing Recommendation
        UI.setH(
            'sRec',
            `
                <div class="kv">

                    <b>Recommended</b>
                    <span>
                        G ${r.g}s · Y ${r.y}s · R ${r.r}s
                    </span>

                    <b>Reason</b>
                    <span>${r.why}</span>

                </div>

                <div class="actions">
                    <button class="btn cyan" id="sApply">
                        Apply Recommendation (simulated)
                    </button>
                </div>
            `
        );

        // All Junctions Table
        UI.setH(
            'sAll',
            State.junctions.map(x => `
                <tr>
                    <td>${x.name}</td>
                    <td>${x.density}%</td>

                    <td>
                        ${UI.badge(
                            x.phase.toUpperCase(),
                            x.phase === 'green'
                                ? 'ok'
                                : x.phase === 'red'
                                    ? 'bad'
                                    : 'warn'
                        )}
                    </td>

                    <td>
                        ${x.g}/${x.y}/${x.r}
                    </td>
                </tr>
            `).join('')
        );

        // Signal Update Log
        if (State.signalLog.length) {
            UI.setH(
                'sLog',
                State.signalLog.map(x => `
                    <div class="it">
                        <div class="b">
                            ${x}
                        </div>
                    </div>
                `).join('')
            );
        }
    }
};