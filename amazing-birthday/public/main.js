"use strict";

const $ = id => document.getElementById(id);

let event = {
    ...APP_CONFIG.event
};

const api = APP_CONFIG.connected ? "/api/event" : "";

const start = () => new Date(`${event.date}T${event.time}:00-06:00`);

const dateLabel = () => new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Mexico_City"
}).format(start());

function render() {
    $("heroDate").textContent = dateLabel();
    for (const k of [ "place1", "place2", "time2", "meeting" ]) $(k).textContent = event[k];
    $("time1").textContent = dateLabel();
    for (const k of [ "map1", "map2" ]) {
        const a = $(k);
        a.hidden = true;
        a.removeAttribute("href");
        try {
            const u = new URL(event[k]);
            if (u.protocol === "https:") {
                a.href = u.href;
                a.hidden = false;
            }
        } catch {}
    }
    $("form").querySelector("button[type=submit]").disabled = !event.open;
    $("eventStatus").textContent = !event.open ? "Confirmaciones cerradas." : api ? "" : "Modo de prueba: las respuestas no se envían.";
    tick();
}

function tick() {
    let s = Math.max(0, Math.floor((start() - Date.now()) / 1e3));
    const vals = [ Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60 ];
    $("countdown").innerHTML = vals.map((v, i) => `<div><strong>${String(v).padStart(2, "0")}</strong><small>${[ "DÍAS", "HORAS", "MIN", "SEG" ][i]}</small></div>`).join("");
}

render();

setInterval(tick, 1e3);

if (api) fetch(api, {
    cache: "no-store"
}).then(r => {
    if (!r.ok) throw Error();
    return r.json();
}).then(d => {
    if (!d.ok) throw Error();
    event = {
        ...event,
        ...d.event
    };
    render();
}).catch(() => {
    $("eventStatus").textContent = "No se pudo conectar al registro. Intenta recargar la página.";
});

const form = $("form");

form.addEventListener("change", () => {
    const no = form.elements.attendance.value === "none";
    $("guestLabel").hidden = no;
    form.elements.guests.disabled = no;
});

form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    const data = {
        name: form.elements.name.value.trim(),
        attendance: form.elements.attendance.value,
        guests: form.elements.attendance.value === "none" ? 0 : Number(form.elements.guests.value),
        message: form.elements.message.value.trim()
    };
    if (!data.name) {
        $("result").textContent = "Escribe tu nombre.";
        return;
    }
    if (!api) {
        $("result").textContent = "Modo de prueba: formulario válido. No se ha guardado ni enviado ninguna respuesta.";
        return;
    }
    btn.disabled = true;
    $("result").textContent = "Enviando…";
    try {
        const r = await fetch(api, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });
        const d = await r.json();
        if (!r.ok || !d.ok) throw Error(d.error || "No se pudo guardar");
        $("result").textContent = "¡Respuesta registrada! Gracias por confirmar.";
        form.reset();
        form.dispatchEvent(new Event("change"));
    } catch (err) {
        $("result").textContent = err.message + " Intenta nuevamente.";
    } finally {
        btn.disabled = !event.open;
    }
});

$("calendar").addEventListener("click", () => {
    const stamp = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = s => String(s).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
    const content = [ "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Amazing Birthday//ES", "BEGIN:VEVENT", "UID:fernando-birthday-2026@amazing-birthday", "DTSTAMP:" + stamp(new Date()), "DTSTART:" + stamp(start()), "SUMMARY:The Amazing Birthday - Fernando", "LOCATION:" + esc(event.place1), "DESCRIPTION:" + esc(event.place2 + " - " + event.meeting), "END:VEVENT", "END:VCALENDAR" ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ content ], {
        type: "text/calendar;charset=utf-8"
    }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "fernando-birthday.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
});

let score = 0, target = -1, timer = null, left = 15;

const cells = Array.from({
    length: 9
}, (_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Casilla " + (i + 1));
    b.addEventListener("click", () => {
        if (timer && i === target) {
            score += 100;
            $("score").textContent = score;
            move();
        }
    });
    $("game").append(b);
    return b;
});

function move() {
    target = (target + 1 + Math.floor(Math.random() * 8)) % 9;
    cells.forEach((b, i) => {
        b.classList.toggle("active", i === target);
        b.textContent = i === target ? "🕷" : "·";
    });
}

$("startGame").addEventListener("click", () => {
    clearInterval(timer);
    score = 0;
    left = 15;
    $("score").textContent = 0;
    $("gameTime").textContent = left;
    move();
    timer = setInterval(() => {
        left--;
        $("gameTime").textContent = left;
        if (!left) {
            clearInterval(timer);
            timer = null;
            cells.forEach(b => {
                b.classList.remove("active");
                b.textContent = "·";
            });
        }
    }, 1e3);
});

if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
        }
    }));
    document.querySelectorAll(".reveal").forEach(e => io.observe(e));
}
// Music starts only after a user gesture (mobile browser policy).

const audio = $("soundtrack"), music = $("music"), intro = $("intro");

audio.volume = .38;

function musicState() {
    const playing = !audio.paused;
    music.setAttribute("aria-pressed", String(playing));
    music.textContent = playing ? "♫ Pausar" : "♫ Música";
    music.setAttribute("aria-label", playing ? "Pausar música" : "Activar música");
}

async function playMusic() {
    try {
        await audio.play();
    } catch {
        music.textContent = "♫ Reintentar audio";
    }
}

audio.addEventListener("play", musicState);

audio.addEventListener("pause", musicState);

music.addEventListener("click", () => audio.paused ? playMusic() : audio.pause());

function enter(withMusic) {
    if (withMusic) playMusic();
    intro.classList.add("exit");
    document.body.style.overflow = "";
    setTimeout(() => {
        intro.hidden = true;
        $("heroDate").focus?.();
    }, 450);
    try {
        sessionStorage.setItem("birthday-entered", "1");
    } catch {}
}

let entered = false;

try {
    entered = sessionStorage.getItem("birthday-entered") === "1";
} catch {}

if (!entered) {
    intro.hidden = false;
    document.body.style.overflow = "hidden";
    $("enter").focus();
}

$("enter").onclick = () => enter(true);

$("silent").onclick = () => enter(false);
