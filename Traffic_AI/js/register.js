const f = document.getElementById('regForm');

const err = (id, t) => {
    document.getElementById(id).textContent = t;
};

Auth.bindEye();

f.onsubmit = e => {
    e.preventDefault();

    let bad = false;

    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const pw = f.password.value;
    const cf = f.confirm.value;
    const role = f.role.value;

    ['eName', 'eEmail', 'eConf', 'eRole'].forEach(i => {
        err(i, '');
    });

    err('ePass', 'Min 8 characters, with letters and numbers.');

    const fail = (id, t) => {
        err(id, t);
        bad = true;
    };

    if (name.length < 3) {
        fail('eName', 'Enter your full name (min 3 characters).');
    }

    if (!Auth.emailOk(email)) {
        fail('eEmail', 'Enter a valid email address.');
    } else if (
        Auth.users().some(
            u => u.email.toLowerCase() === email.toLowerCase()
        )
    ) {
        fail('eEmail', 'This email is already registered.');
    }

    if (!Auth.passOk(pw)) {
        fail('ePass', 'Password needs 8+ characters with letters and numbers.');
    }

    if (cf !== pw) {
        fail('eConf', 'Passwords do not match.');
    }

    if (!role) {
        fail('eRole', 'Please select a role.');
    }

    if (bad) {
        return;
    }

    const u = Auth.users();

    u.push({
        name,
        email,
        password: pw,
        role
    });

    Auth.save(u);

    sessionStorage.setItem(
        'tm_flash',
        'Account created. Please sign in.'
    );

    location.href = '../index.html';
};
