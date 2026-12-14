class MusicPlayer extends HTMLElement {
    connectedCallback() {
        
        const ALEATORIO = false;

        const ops = [
            { text: "Controls" },
            { text: "Playlists" }
            
        ];

        const pls = [
            { text: "My music",     icon: "󰏒", link: "https://www.youtube.com/embed/videoseries?list=PLMcztts2Q0CQ" },
            { text: "Relax music",  icon: "󰬇", link: "https://www.youtube.com/embed/videoseries?list=PLXZ1xZzsUkow&si=gYoNB5R3uWXdFugU" },
            { text: "Relax Noise",  icon: "󰒲", link: "https://www.youtube.com/embed/videoseries?list=PLBHZD63lc2Bw&si=WvwTnyG86RTYAERN" },
            { text: "Justin Music", icon: "♫", link: "https://www.youtube.com/embed/videoseries?list=PLMOTAmst6KLw" }
        ].map(p => ({ ...p, id: new URL(p.link).searchParams.get("list") }));

        let pageActual = ops[0].text;
        let playlistActual = pls[0].id;

        const YT_ERRORS = {
            2:   "ID de lista inválido",
            5:   "error del reproductor HTML5",
            100: "video no encontrado o privado",
            101: "el dueño no permite embeberlo",
            150: "el dueño no permite embeberlo",
            153: "falta referer/origin (¿file://?)"
        };
        const SKIPPABLE = [100, 101, 150];
        const MAX_SKIPS = 15;

        this.innerHTML = `
            <div id="music-popup" class="
                fixed flex flex-col gap-0 font-nerd
                w-[80vw] md:w-[30vw] h-[80vh] bg-zinc-900
                top-1/2 right-0
                shadow-[0_10px_40px_rgba(45,212,191,0.88)]
                -translate-y-1/2 z-50 rounded-2xl
                opacity-0 invisible pointer-events-none
                translate-x-full transition-all duration-300
                [&.active]:opacity-100
                [&.active]:visible
                [&.active]:pointer-events-auto
                [&.active]:translate-x-0
                p-3
            ">
                <ul id="music-options"
                    class="ml-6 mr-6 mt-2 mb-1 bg-transparent h-12 w-full text-[10px] md:text-[13px] flex flex-row gap-5 text-white">
                    ${ops.map(o => `
                        <li data-page="${o.text}" class="${o.text === pageActual ? "text-zinc-200" : "text-zinc-700"} cursor-pointer">${o.text}</li>
                    `).join("")}
                </ul>

                <div class="player-controls-view w-full h-full gap-0 flex-col flex justify-center items-center bg-mist-800">

                    <div id="yt-wrap" class="h-40 w-60 p-2 bg-[#d2a66e] overflow-clip rounded-3xl"></div>

                    <div class="flex flex-col items-center justify-center gap-4 bg-[#d2a66e]">
                    <p id="status" class="mt-1 h-4 w-[90%] truncate text-center text-[11px] text-amber-400"></p>

                    <input id="bar" type="range" min="0" max="100" value="0" class="mt-2 ml-6 mr-6 h-2 w-[90%] accent-[#606F49]">
                    <p id="time" class="text-sm text-slate-300">0:00 / 0:00</p>
                    <input id="vol" type="range" min="0" max="100" value="60" class="w-24 accent-[#B5C99A]">
                    </div>
                   

                    <div class="w-72 h-16 flex items-center justify-center gap-4 bg-[#d2a66e]">
                        <button id="prev" class="rounded-full bg-mauve-800 px-4 py-2 text-white">⏮</button>
                        <button id="play" class="rounded-full bg-mauve-800 px-5 py-2 text-white">▶</button>
                        <button id="next" class="rounded-full bg-mauve-800 px-4 py-2 text-white">⏭</button>
                    </div>
                </div>

                <div class="playlists-view hidden gap-2 w-full h-full flex-col overflow-y-auto flex justify-center items-center bg-mist-900">
                    ${pls.map(p => `
                        <div data-playlist="${p.id}" class="playlist-div w-full h-14 bg-zinc-800 cursor-pointer active:scale-110 hover:scale-105 hover:bg-zinc-700 transition-all duration-200 flex p-2 flex-row gap-3 items-center rounded-[10px]">
                            <span class="text-white text-[18px]">${p.icon}</span>
                            <span class="text-white text-[15px]">${p.text}</span>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;

        const popup = this.querySelector("#music-popup");
        const button = document.getElementById("open-playmusic");
        const options = this.querySelectorAll("#music-options li");
        const playlists_btns = this.querySelectorAll(".playlist-div");
        const controlsView = this.querySelector(".player-controls-view");
        const playlistsView = this.querySelector(".playlists-view");
        const ytWrap = this.querySelector("#yt-wrap");
        const play = this.querySelector("#play");
        const prev = this.querySelector("#prev");
        const next = this.querySelector("#next");
        const vol = this.querySelector("#vol");
        const time = this.querySelector("#time");
        const bar = this.querySelector("#bar");
        const statusEl = this.querySelector("#status");

        let player = null;
        let ready = false;
        let timer;
        let skipCount = 0;
        let pendingRandom = false;

        function showStatus(msg = "") {
            statusEl.textContent = msg;
            statusEl.title = msg;
        }

        function loadYT() {
            return new Promise((resolve) => {
                if (window.YT && window.YT.Player) return resolve();
                const prevCb = window.onYouTubeIframeAPIReady;
                window.onYouTubeIframeAPIReady = () => {
                    if (typeof prevCb === "function") prevCb();
                    resolve();
                };
                if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
                    const tag = document.createElement("script");
                    tag.src = "https://www.youtube.com/iframe_api";
                    document.head.append(tag);
                }
            });
        }


        function randomizeStart() {
            if (!pendingRandom) return;

            const list = player.getPlaylist();
            if (!list || !list.length) return; 

            pendingRandom = false;
            if (list.length < 2) return;

            player.setShuffle(true);
            const i = Math.floor(Math.random() * list.length);
            console.log("[MusicPlayer] aleatorio activado, empezando en:", i + 1, "de", list.length);
            player.playVideoAt(i);
        }

       
        function skipUnavailable(code) {
            skipCount++;
            if (skipCount > MAX_SKIPS) {
                showStatus("Demasiados videos bloqueados seguidos. Revisa la lista.");
                return;
            }

            const list = player.getPlaylist() || [];
            const idx = player.getPlaylistIndex();

            if (!list.length) {
                showStatus(`No se pudo leer la lista (error ${code}). ¿ID incompleto o lista privada?`);
                return;
            }

            if (idx + 1 < list.length) {
                showStatus(`Video ${idx + 1} bloqueado (${code}), saltando…`);
                player.playVideoAt(idx + 1);
            } else {
                showStatus("El último video de la lista tampoco está disponible.");
            }
        }

       
        function createPlayer(listId, autoplay) {
            clearInterval(timer);

            if (player && typeof player.destroy === "function") {
                try { player.destroy(); } catch (err) { console.warn("[MusicPlayer] destroy falló:", err); }
            }
            player = null;
            ready = false;
            skipCount = 0;
            pendingRandom = ALEATORIO;

            bar.value = 0;
            time.textContent = "0:00 / 0:00";
            play.textContent = "▶";

            
            ytWrap.innerHTML = '<div id="yt"></div>';

            const playerVars = {
                listType: "playlist",
                list: listId,
                playsinline: 1
            };
            if (autoplay) playerVars.autoplay = 1;
            
            if (location.protocol.startsWith("http")) playerVars.origin = location.origin;

            const p = new YT.Player(ytWrap.querySelector("#yt"), {
                width: "100%",
                height: "100%",
                playerVars,
                events: {
                    onReady: () => {
                        if (player !== p) return;
                        ready = true;
                        p.setVolume(Number(vol.value));
                        showStatus("");
                        update();
                        console.log("[MusicPlayer] ready, playlist:", listId);
                    },
                    onStateChange: (e) => {
                        if (player !== p) return;
                        const playing = e.data === YT.PlayerState.PLAYING;
                        play.textContent = playing ? "⏸" : "▶";
                        clearInterval(timer);

                        if (playing) {
                            skipCount = 0;
                            showStatus("");
                            randomizeStart();
                            update();
                            timer = setInterval(update, 500);
                        }
                    },
                    onError: (e) => {
                        if (player !== p) return;
                        const code = e.data;
                        console.error("[MusicPlayer] YT error:", code, YT_ERRORS[code] ?? "", "lista:", listId);
                        if (SKIPPABLE.includes(code)) {
                            skipUnavailable(code);
                        } else {
                            showStatus(`Error ${code}: ${YT_ERRORS[code] ?? "desconocido"}`);
                        }
                    }
                }
            });
            player = p;


            setTimeout(() => {
                if (player === p && !ready) {
                    showStatus("El reproductor no inició. ¿Abriste con file://? Usa http://localhost");
                    console.warn("[MusicPlayer] onReady no se disparó en 8 s");
                }
            }, 8000);
        }

        function switchPlaylist(listId) {
            const name = pls.find(p => p.id === listId)?.text ?? listId;

            if (!(window.YT && window.YT.Player)) {
               
                showStatus("Cargando YouTube…");
                return;
            }
            showStatus(`Cargando ${name}…`);
            createPlayer(listId, true);
        }

        loadYT().then(() => createPlayer(playlistActual, false));

        function fmt(s) {
            s = Math.floor(s || 0);
            return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
        }

        function update() {
            if (!ready || !player) return;
            const d = player.getDuration();
            const c = player.getCurrentTime();
            if (d > 0) bar.value = (c / d) * 100;
            time.textContent = `${fmt(c)} / ${fmt(d)}`;
        }

        play.addEventListener("click", () => {
            if (!ready) return;
            if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
            else player.playVideo();
        });

        next.addEventListener("click", () => { if (ready) player.nextVideo(); });
        prev.addEventListener("click", () => { if (ready) player.previousVideo(); });
        vol.addEventListener("input", () => { if (ready) player.setVolume(Number(vol.value)); });
        bar.addEventListener("input", () => {
            if (!ready) return;
            const d = player.getDuration();
            if (d > 0) player.seekTo((Number(bar.value) / 100) * d, true);
        });

        function updateView() {
            const showControls = pageActual === "Controls";
            controlsView.classList.toggle("invisible", !showControls);
            controlsView.classList.toggle("absolute", !showControls);
            controlsView.classList.toggle("pointer-events-none", !showControls);
            playlistsView.classList.toggle("hidden", pageActual !== "Playlists");
        }

        function updateTabs() {
            options.forEach(ele => {
                ele.classList.toggle("text-zinc-200", ele.dataset.page === pageActual);
                ele.classList.toggle("text-zinc-700", ele.dataset.page !== pageActual);
            });
        }

        button?.addEventListener("click", () => popup.classList.toggle("active"));

        playlists_btns.forEach(pb => {
            pb.addEventListener("click", () => {
                const newId = pb.dataset.playlist;
                playlistActual = newId;
                console.log("[MusicPlayer] switching to:", newId);

                pageActual = "Controls";
                updateView();
                updateTabs();

                switchPlaylist(newId);
            });
        });

        options.forEach(option => {
            option.addEventListener("click", () => {
                pageActual = option.dataset.page;
                updateView();
                updateTabs();
            });
        });
    }
}

customElements.define("music-player", MusicPlayer);