// Sidebar Navigation Items
const NAV = [
    ['dashboard', '🏠', 'Dashboard'],
    ['traffic', '🚦', 'Traffic Management'],
    ['accident', '🚨', 'Accident Detection'],
    ['map', '🗺️', 'Live Map'],
    ['signals', '🚥', 'Signal Control'],
    ['analytics', '📊', 'Analytics & Reports'],
    ['notifications', '🔔', 'Notifications'],
    ['settings', '⚙️', 'Settings']
];

// Sidebar Component
const Sidebar = {

    // Render Sidebar
    render(active) {
        $('#sidebar').innerHTML = `
            <div class="sb-brand">

                <span class="logo sm">🚦</span>

                <div>
                    <b>AI Traffic</b>
                    <small>Management System</small>
                </div>

            </div>

            <nav>
                ${NAV.map(([k, i, l]) => `
                    <a
                        href="#${k}"
                        class="${k === active ? 'active' : ''}">

                        <span>${i}</span>
                        ${l}

                    </a>
                `).join('')}
            </nav>

            <button class="btn ghost" id="logoutBtn">
                ⏻ Logout
            </button>
        `;
    }
};