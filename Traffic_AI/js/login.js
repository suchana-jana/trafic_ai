if (Auth.current()) {
    location.href = 'pages/dashboard.html';
}

const f = document.getElementById('loginForm');
const box = document.getElementById('msg');

const err = (id, t) => {
    document.getElementById(id).textContent = t;
};

const flash = sessionStorage.getItem('tm_flash');

if (flash) {
    box.className = 'alert ok';
    box.textContent = flash;
    sessionStorage.removeItem('tm_flash');
}

const rem = localStorage.getItem('tm_remember');

if (rem) {
    f.email.value = rem;
    f.remember.checked = true;
}

Auth.bindEye();

document.getElementById('forgotLink').onclick = e => {
    e.preventDefault();

    const g = document.getElementById('forgot');
    g.hidden = !g.hidden;
};

document.getElementById('forgot').onsubmit = e => {
    e.preventDefault();

    const v = e.target.femail.value.trim();

    if (!Auth.emailOk(v)) {
        return err('eF', 'Enter a valid email.');
    }

    err('eF', '');

    box.className = 'alert ok';
    box.textContent =
        'Demo only: if ' + v +
        ' is registered, a reset link would be sent. (No email is actually sent.)';
};

f.onsubmit = e => {
    e.preventDefault();

    box.className = '';
    box.textContent = '';

    const email = f.email.value.trim();
    const pw = f.password.value;
    const role = f.role.value;

    let bad = false;

    err('eEmail', '');
    err('ePass', '');
    err('eRole', '');

    if (!Auth.emailOk(email)) {
        err('eEmail', 'Enter a valid email address.');
        bad = true;
    }

    if (!pw) {
        err('ePass', 'Password is required.');
        bad = true;
    }

    if (!role) {
        err('eRole', 'Please select a role.');
        bad = true;
    }

    if (bad) {
        return;
    }

    const u = Auth.users().find(
        x => x.email.toLowerCase() === email.toLowerCase()
    );

    if (!u || u.password !== pw) {
        box.className = 'alert bad';
        box.textContent = 'Invalid email or password.';
        return;
    }

    if (u.role !== role) {
        box.className = 'alert bad';
        box.textContent =
            'This account is registered as ' +
            u.role +
            '. Select the correct role.';

        return;
    }

    if (f.remember.checked) {
        localStorage.setItem('tm_remember', email);
    } else {
        localStorage.removeItem('tm_remember');
    }

    Auth.start(u, f.remember.checked);

    location.href = 'pages/dashboard.html';
};
