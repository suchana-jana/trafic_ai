const CONG = {
    'Free Flow': 1,
    'Moderate': 2,
    'Heavy': 3,
    'Severe': 4
};

const SEV = {
    Low: {
        block: 'Partial – 1 lane blocked',
        delay: '+5 min',
        dens: 62,
        speed: 28,
        queue: 25,
        cong: 'Moderate',
        conf: [78, 88]
    },

    Medium: {
        block: 'Partial – 2 lanes blocked',
        delay: '+15 min',
        dens: 78,
        speed: 16,
        queue: 45,
        cong: 'Heavy',
        conf: [84, 92]
    },

    High: {
        block: 'Full road blockage',
        delay: '+35 min',
        dens: 90,
        speed: 6,
        queue: 80,
        cong: 'Severe',
        conf: [90, 97]
    }
};

const DATA = {
    hours: [
        '6 AM',
        '8 AM',
        '10 AM',
        '12 PM',
        '2 PM',
        '4 PM',
        '6 PM',
        '8 PM'
    ],

    hourly: [120, 310, 220, 190, 210, 280, 340, 150],

    weekAcc: {
        Low: 6,
        Medium: 4,
        High: 2
    },

    impact: {
        before: {
            count: 310,
            density: 48,
            speed: 42,
            queue: 12,
            cong: 'Moderate'
        },

        after: {
            count: 190,
            density: 86,
            speed: 11,
            queue: 68,
            cong: 'Severe'
        }
    },

    places: [
        // Demo coordinates – change to your own city later

        {
            n: 'Central Square Junction',
            lat: 22.5726,
            lng: 88.3639,
            t: 'congestion',
            d: 'Heavy congestion · density 82% (sample)'
        },

        {
            n: 'Park Street Crossing',
            lat: 22.5744,
            lng: 88.3629,
            t: 'accident',
            d: 'Demo accident location'
        },

        {
            n: 'Riverside Road',
            lat: 22.5650,
            lng: 88.3700,
            t: 'congestion',
            d: 'Moderate congestion · density 55% (sample)'
        },

        {
            n: 'Market Junction',
            lat: 22.5800,
            lng: 88.3500,
            t: 'junction',
            d: 'Normal flow · density 34% (sample)'
        },

        {
            n: 'Station Road',
            lat: 22.5850,
            lng: 88.3720,
            t: 'congestion',
            d: 'Heavy congestion · density 76% (sample)'
        }
    ]
};

const now = () =>
    new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

const State = {
    monitoring: false,
    timer: null,
    accident: null,

    traffic: {
        classes: {
            Car: 182,
            Bus: 14,
            Bike: 96,
            Truck: 31
        },

        total: 323,
        density: 48,
        speed: 42,
        queue: 12
    },

    alerts: [
        {
            id: 1,
            type: 'traffic',
            title: 'Heavy congestion',
            msg: 'Sample alert: heavy congestion at Central Square Junction.',
            time: '09:42',
            read: false,
            prio: false
        },

        {
            id: 2,
            type: 'traffic',
            title: 'Density rising',
            msg: 'Sample alert: traffic density rising on Riverside Road.',
            time: '09:15',
            read: false,
            prio: false
        },

        {
            id: 3,
            type: 'priority',
            title: 'High-priority incident (sample)',
            msg: 'Sample alert: road blockage reported near Station Road.',
            time: '08:50',
            read: true,
            prio: true
        }
    ],

    junctions: [
        {
            id: 'J1',
            name: 'Central Square',
            density: 82,
            phase: 'red',
            g: 30,
            y: 5,
            r: 35
        },

        {
            id: 'J2',
            name: 'Park Street Crossing',
            density: 61,
            phase: 'green',
            g: 35,
            y: 5,
            r: 30
        },

        {
            id: 'J3',
            name: 'Riverside Road',
            density: 34,
            phase: 'green',
            g: 30,
            y: 5,
            r: 30
        },

        {
            id: 'J4',
            name: 'Market Junction',
            density: 48,
            phase: 'amber',
            g: 30,
            y: 5,
            r: 30
        }
    ],

    signalLog: [],

    level() {
        const d = this.traffic.density;

        return d < 40
            ? 'Low'
            : d < 70
                ? 'Medium'
                : 'High';
    },

    congestion() {
        return this.accident
            ? SEV[this.accident.severity].cong
            : ({
                Low: 'Free Flow',
                Medium: 'Moderate',
                High: 'Heavy'
            })[this.level()];
    },

    addAlert(type, title, msg, prio = false) {
        this.alerts.unshift({
            id: Date.now() + Math.random(),
            type,
            title,
            msg,
            time: now(),
            read: false,
            prio
        });

        if (window.App && App.updateBell) {
            App.updateBell();
        }
    },

    unread() {
        return this.alerts.filter(a => !a.read).length;
    }
};
