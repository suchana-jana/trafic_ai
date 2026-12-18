// Topbar Component
const Topbar = {

    // Render Topbar
    render(title) {
        const u = Auth.current();

        $('#topbar').innerHTML = `
            <button class="menu" id="menuBtn">
                ☰
            </button>

            <h2>${title}</h2>

            <span class="sp"></span>

            <a
                href="#notifications"
                class="bell"
                title="Notifications">

                🔔
                <i id="bellN"></i>

            </a>

            <div class="user">
                <b>${UI.esc(u.name)}</b>
                <small>${u.role}</small>
            </div>
        `;
    }
};