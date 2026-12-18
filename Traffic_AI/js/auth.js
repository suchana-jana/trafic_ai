const Auth = {
    users() {
        let u = JSON.parse(localStorage.getItem('tm_users') || 'null');

        if (!u) {
            u = [
                {
                    name: 'Demo Admin',
                    email: 'admin@demo.com',
                    password: 'Demo@123',
                    role: 'Traffic Administrator'
                },
                {
                    name: 'Demo Operator',
                    email: 'operator@demo.com',
                    password: 'Demo@123',
                    role: 'Emergency Operator'
                }
            ];

            this.save(u);
        }

        return u;
    },

    save(u) {
        localStorage.setItem('tm_users', JSON.stringify(u));
    },

    start(user, remember) {
        (remember ? localStorage : sessionStorage)
            .setItem('tm_session', user.email);
    },

    current() {
        const e = sessionStorage.getItem('tm_session')
            || localStorage.getItem('tm_session');

        return e && this.users().find(u => u.email === e);
    },

    logout() {
        sessionStorage.removeItem('tm_session');
        localStorage.removeItem('tm_session');

        location.href = '../index.html';
    },

    emailOk: e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e),

    passOk: p =>
        p.length >= 8 &&
        /[A-Za-z]/.test(p) &&
        /\d/.test(p),

    bindEye() {
        document.querySelectorAll('.eye').forEach(b => {
            b.onclick = () => {
                const i = document.getElementById(b.dataset.for);

                i.type = i.type === 'password'
                    ? 'text'
                    : 'password';
            };
        });
    }
};

