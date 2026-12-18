Pages.settings = {
    title: 'Settings',

    render() {
        const u = Auth.current();

        const n = JSON.parse(
            localStorage.getItem('tm_notif') ||
            '{"traffic":true,"accident":true,"priority":true,"sound":false}'
        );

        return `
            <div class="grid2">

                <div class="card">
                    <h3>Manage User Profile</h3>

                    <form id="pf" novalidate>
                        <label>Full Name</label>
                        <input
                            name="name"
                            value="${UI.esc(u.name)}"
                        >

                        <label>Email</label>
                        <input
                            value="${UI.esc(u.email)}"
                            disabled
                        >

                        <label>Role</label>
                        <input
                            value="${u.role}"
                            disabled
                        >

                        <div class="err" id="pfE"></div>

                        <button class="btn">
                            Save Profile
                        </button>
                    </form>
                </div>

                <div class="card">
                    <h3>Change Password</h3>

                    <form id="pwf" novalidate>
                        <label>Current Password</label>
                        <input
                            type="password"
                            name="cur"
                        >

                        <label>New Password</label>
                        <input
                            type="password"
                            name="nw"
                        >

                        <label>Confirm New Password</label>
                        <input
                            type="password"
                            name="cf"
                        >

                        <div class="err" id="pwE"></div>

                        <button class="btn">
                            Change Password
                        </button>
                    </form>
                </div>

            </div>

            <div class="card">
                <h3>Notification Settings</h3>

                ${[
                    ['traffic', 'Traffic alerts'],
                    ['accident', 'Accident alerts'],
                    ['priority', 'High-priority incident alerts'],
                    ['sound', 'Alert sound (demo only)']
                ].map(([k, l]) => `
                    <div class="sw">
                        <span>${l}</span>

                        <input
                            type="checkbox"
                            data-n="${k}"
                            ${n[k] ? 'checked' : ''}
                        >
                    </div>
                `).join('')}

            </div>
        `;
    },

    init() {
        const u = Auth.current();
        const all = Auth.users();

        // Manage User Profile
        $('#pf').onsubmit = e => {
            e.preventDefault();

            const v = e.target.name.value.trim();

            if (v.length < 3) {
                return UI.set(
                    'pfE',
                    'Name must be at least 3 characters.'
                );
            }

            UI.set('pfE', '');

            u.name = v;

            Auth.save(all);
            Topbar.render(this.title);

            UI.toast('Profile saved');
        };

        // Change Password
        $('#pwf').onsubmit = e => {
            e.preventDefault();

            const f = e.target;
            let m = '';

            if (f.cur.value !== u.password) {
                m = 'Current password is incorrect.';
            }

            else if (!Auth.passOk(f.nw.value)) {
                m = 'New password needs 8+ characters with letters and numbers.';
            }

            else if (f.nw.value !== f.cf.value) {
                m = 'Passwords do not match.';
            }

            UI.set('pwE', m);

            if (m) return;

            u.password = f.nw.value;

            Auth.save(all);
            f.reset();

            UI.toast('Password changed');
        };

        // Notification Settings
        $('#view').onchange = e => {
            if (e.target.dataset.n) {

                const n = JSON.parse(
                    localStorage.getItem('tm_notif') ||
                    '{"traffic":true,"accident":true,"priority":true,"sound":false}'
                );

                n[e.target.dataset.n] = e.target.checked;

                localStorage.setItem(
                    'tm_notif',
                    JSON.stringify(n)
                );

                UI.toast('Notification settings saved');
            }
        };
    }
};