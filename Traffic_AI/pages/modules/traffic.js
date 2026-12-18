Pages.traffic = {
    title: 'Traffic Management',

    // Render Traffic Management Page
    render() {
        return `
            ${UI.sim()}

            <div class="grid2">

                <div class="card">
                    <h3>Traffic Video</h3>

                    <div class="vid">
                        <video
                            id="tVideo"
                            controls
                            muted
                            loop>
                        </video>

                        <span
                            class="tag"
                            id="tTag"
                            hidden>
                            SIMULATED DETECTION
                        </span>
                    </div>

                    <div class="actions">

                        <label class="btn ghost" style="margin:0">
                            Upload Traffic Video

                            <input
                                type="file"
                                id="tFile"
                                accept="video/*"
                                hidden
                            >
                        </label>

                        <button
                            class="btn cyan"
                            id="tToggle">
                            Start Monitoring
                        </button>

                    </div>

                    <p
                        class="muted"
                        id="tNote"
                        style="margin-top:8px">
                    </p>
                </div>

                <div class="card">
                    <h3>
                        Detection Results (sample)
                        <span id="tStat"></span>
                    </h3>

                    <div class="mini">

                        <div>
                            <span class="lbl">Total Vehicles</span>
                            <div class="val" id="tTotal"></div>
                        </div>

                        <div>
                            <span class="lbl">Density</span>
                            <div class="val" id="tDens"></div>
                        </div>

                        <div>
                            <span class="lbl">Avg Speed</span>
                            <div class="val" id="tSpeed"></div>
                        </div>

                        <div>
                            <span class="lbl">Queue Length</span>
                            <div class="val" id="tQueue"></div>
                        </div>

                        <div>
                            <span class="lbl">Congestion</span>
                            <div
                                class="val"
                                id="tCong"
                                style="font-size:15px">
                            </div>
                        </div>

                    </div>

                    <h3>Vehicle Classification</h3>

                    <div class="tblwrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Count</th>
                                    <th>Share</th>
                                </tr>
                            </thead>

                            <tbody id="tClass"></tbody>
                        </table>
                    </div>
                </div>

            </div>

            <div class="card">
                <h3>
                    Accident Impact on Traffic Analysis (sample)
                </h3>

                <p
                    class="muted"
                    style="margin-bottom:10px">
                    Traffic condition before vs after a simulated accident.
                </p>

                ${UI.impactTable()}
            </div>

            <div class="card">
                <h3>Visual Comparison Charts</h3>

                ${UI.impactCharts('ti')}
            </div>
        `;
    },

    // Initialize Traffic Management
    init() {
        const v = $('#tVideo');
        const n = $('#tNote');

        // Load Sample Traffic Video
        v.src = '../videos/sample_traffic.mp4';

        v.onerror = () => {
            n.textContent =
                'No video loaded — upload one or place a file at videos/sample_traffic.mp4.';
        };

        // Upload Traffic Video
        $('#tFile').onchange = e => {
            const f = e.target.files[0];

            if (f) {
                v.src = URL.createObjectURL(f);

                n.textContent = 'Preview: ' + f.name;
            }
        };

        // Start / Stop Traffic Monitoring
        $('#tToggle').onclick = () => {

            if (State.monitoring) {
                Sim.stop();
                v.pause();
            }

            else {
                Sim.start();

                v.play().catch(() => { });

                if (!v.currentSrc) {
                    UI.toast(
                        'No video loaded – showing sample results only'
                    );
                }
            }

            this.paint();
        };

        // Draw Accident Impact Charts
        UI.drawImpact('ti');
    },

    // Update Traffic Monitoring Results
    paint() {
        const t = State.traffic;
        const c = State.congestion();

        if (!$('#tTotal')) return;

        // Traffic Statistics
        UI.set('tTotal', t.total);

        UI.set(
            'tDens',
            t.density + '% (' + State.level() + ')'
        );

        UI.set(
            'tSpeed',
            t.speed + ' km/h'
        );

        UI.set(
            'tQueue',
            t.queue + ' m'
        );

        UI.setH(
            'tCong',
            UI.badge(c, UI.cls(c))
        );

        // Vehicle Classification
        UI.setH(
            'tClass',
            Object.entries(t.classes)
                .map(([k, v]) => `
                    <tr>
                        <td>${k}</td>
                        <td>${v}</td>

                        <td>
                            <div class="bar">
                                <i style="width:${Math.round(v / t.total * 100)}%"></i>
                            </div>
                        </td>
                    </tr>
                `)
                .join('')
        );

        // Monitoring Button Status
        $('#tToggle').textContent = State.monitoring
            ? 'Stop Monitoring'
            : 'Start Monitoring';

        $('#tToggle').className =
            'btn ' + (State.monitoring ? 'bad' : 'cyan');

        // Detection Status
        $('#tTag').hidden = !State.monitoring;

        UI.setH(
            'tStat',
            State.monitoring
                ? UI.badge('Monitoring (simulated)', 'ok')
                : UI.badge('Stopped')
        );
    }
};