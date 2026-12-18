Pages.map = {
    title: 'Live Map',
    map: null,
    ro: null,
    timers: [],
    tileLayer: null,
    bounds: null,

    render() {
        return `${UI.sim()}
            <div class="card">
                <div class="bar-top" style="align-items:center">
                    <div>
                        <h3 style="margin-bottom:2px">Live Traffic &amp; Incident Map</h3>
                        <small class="muted" id="mapStatus">Loading map tiles…</small>
                    </div>
                    <button type="button" class="btn ghost" id="mFit">Reset View</button>
                </div>

                <div id="map"></div>

                <div class="legend">
                    <span>
                        <i class="dot" style="background:#f59e0b"></i>
                        Congestion
                    </span>

                    <span>
                        <i class="dot" style="background:#dc2626"></i>
                        Accident
                    </span>

                    <span>
                        <i class="dot" style="background:#0a1f44"></i>
                        Junction
                    </span>

                    <span class="muted">
                        Demo markers · click any marker for details
                    </span>
                </div>
            </div>`;
    },

    destroy() {
        this.timers.forEach(t => clearTimeout(t));
        this.timers = [];

        if (this.ro) {
            this.ro.disconnect();
            this.ro = null;
        }

        if (this._onLoad) {
            window.removeEventListener('load', this._onLoad);
            this._onLoad = null;
        }

        if (this.map) {
            this.map.remove();
            this.map = null;
        }

        this.tileLayer = null;
        this.bounds = null;
    },

    /**
     * Build a clean offline grid layer when no tile server is reachable.
     */
    offlineGridLayer() {
        const Grid = L.GridLayer.extend({
            createTile(coords) {
                const tile = document.createElement('canvas');
                const size = this.getTileSize();
                tile.width = size.x;
                tile.height = size.y;

                const ctx = tile.getContext('2d');
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(0, 0, size.x, size.y);

                ctx.strokeStyle = '#e2e8f0';
                ctx.lineWidth = 1;
                for (let p = 0; p <= size.x; p += 64) {
                    ctx.beginPath();
                    ctx.moveTo(p, 0);
                    ctx.lineTo(p, size.y);
                    ctx.moveTo(0, p);
                    ctx.lineTo(size.x, p);
                    ctx.stroke();
                }

                ctx.strokeStyle = '#cbd5e1';
                ctx.strokeRect(0, 0, size.x, size.y);

                ctx.fillStyle = '#94a3b8';
                ctx.font = '11px system-ui, sans-serif';
                ctx.fillText(`z${coords.z} (${coords.x}, ${coords.y})`, 8, 18);
                return tile;
            }
        });

        return new Grid({ attribution: 'Offline grid fallback' });
    },

    /**
     * Attach base map tiles with automatic fallback across providers
     * (OSM blocks file:// requests without an HTTP Referer).
     */
    attachTiles(m) {
        const isFile = location.protocol === 'file:';
        const carto = {
            name: 'CARTO Voyager (OpenStreetMap data)',
            url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
            opts: {
                subdomains: 'abcd',
                maxZoom: 19,
                attribution: '© OpenStreetMap contributors · © CARTO'
            }
        };
        const osm = {
            name: 'OpenStreetMap',
            url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            opts: {
                maxZoom: 19,
                attribution: '© OpenStreetMap contributors'
            }
        };
        const esri = {
            name: 'Esri Street Map',
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
            opts: {
                maxZoom: 19,
                attribution: 'Tiles © Esri'
            }
        };

        const providers = isFile ? [carto, esri, osm] : [osm, carto, esri];
        let idx = 0;

        const useProvider = i => {
            if (this.tileLayer) {
                m.removeLayer(this.tileLayer);
                this.tileLayer = null;
            }

            if (i >= providers.length) {
                this.tileLayer = this.offlineGridLayer().addTo(m);
                UI.set('mapStatus', 'Offline grid mode (tile servers unreachable)');
                return;
            }

            const p = providers[i];
            let loadedAny = false;
            let errors = 0;

            const layer = L.tileLayer(p.url, p.opts);
            layer.on('tileload', () => {
                if (!loadedAny) {
                    loadedAny = true;
                    UI.set('mapStatus', `Map source: ${p.name}`);
                }
            });
            layer.on('tileerror', () => {
                errors += 1;
                if (!loadedAny && errors >= 3 && idx === i) {
                    idx += 1;
                    useProvider(idx);
                }
            });

            this.tileLayer = layer.addTo(m);
        };

        useProvider(0);
    },

    init() {
        this.destroy();

        const el = $('#map');
        if (!el) return;

        if (typeof L === 'undefined') {
            el.innerHTML = '<p class="muted" style="padding:20px">Leaflet library not loaded (internet needed for CDN).</p>';
            UI.set('mapStatus', 'Map library unavailable');
            return;
        }

        const m = L.map(el, {
            zoomControl: true,
            scrollWheelZoom: true
        });
        this.map = m;

        this.attachTiles(m);

        const col = {
            congestion: '#f59e0b',
            accident: '#dc2626',
            junction: '#0a1f44'
        };

        const latLngs = [];

        DATA.places.forEach(p => {
            let d = p.d;

            if (p.t === 'accident' && State.accident) {
                d = `Simulated ${State.accident.severity} severity accident · ${SEV[State.accident.severity].block}`;
            }

            latLngs.push([p.lat, p.lng]);

            L.circleMarker([p.lat, p.lng], {
                radius: p.t === 'accident' ? 12 : 9,
                color: '#fff',
                weight: 2,
                fillColor: col[p.t] || '#0a1f44',
                fillOpacity: 0.95
            })
                .addTo(m)
                .bindPopup(
                    `<b>${UI.esc(p.n)}</b><br>` +
                    `Type: ${UI.esc(p.t)}<br>` +
                    `${UI.esc(d)}<br>` +
                    `<i>Demo data</i>`
                );
        });

        if (latLngs.length) {
            this.bounds = L.latLngBounds(latLngs);
            m.fitBounds(this.bounds, { padding: [45, 45], maxZoom: 15 });
        } else {
            m.setView([22.5726, 88.3639], 14);
        }

        const fitBtn = $('#mFit');
        if (fitBtn) {
            fitBtn.onclick = () => {
                if (this.bounds) {
                    m.fitBounds(this.bounds, { padding: [45, 45], maxZoom: 15 });
                }
            };
        }

        const refreshSize = () => {
            if (this.map) {
                this.map.invalidateSize({ animate: false });
            }
        };

        requestAnimationFrame(refreshSize);
        this.timers.push(setTimeout(refreshSize, 200));
        this.timers.push(setTimeout(refreshSize, 600));

        this._onLoad = refreshSize;
        window.addEventListener('load', this._onLoad);

        if (typeof ResizeObserver !== 'undefined') {
            this.ro = new ResizeObserver(refreshSize);
            this.ro.observe(el);
        }
    }
};
