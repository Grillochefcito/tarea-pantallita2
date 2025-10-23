/* main.js
   Descripción: Gestión de pantallas (Menu/Game/Win/Lose) y control de audio.
   - Mantiene las funciones loadAudio(valueSong) y loadSceen(screen) igual.
   - Solo se actualizan las rutas según los nombres de los nuevos archivos .mp3.
*/

/* ---------------------------
   CONFIG: rutas de audio actualizadas según tus nuevos nombres
   --------------------------- */
   const AUDIO_FILES = {
    1: './src/sound/Vuela_ pega y esquiva (Letra) - Opening 1 Dragon Ball Super Cartoon Network - chozetsu dynamic HD(MP3_160K).mp3', // Menu
    2: './src/sound/Dragon Ball Super HOLA.mp3',                                                                                     // Background (game)
    3: './src/sound/winsound.mp3',                                                                                                   // Win
    4: './src/sound/Lose sound.mp3'                                                                                                  // Lose
};

// Preload Audio objects (para mejor respuesta al cambiar pistas)
const preloaded = {};
for (const key in AUDIO_FILES) {
    const a = new Audio(AUDIO_FILES[key]);
    a.preload = 'auto';
    // loop only for menu/background by default; win/lose won't loop
    a.loop = (key === '1' || key === '2');
    preloaded[key] = a;
}

/* Elemento <audio> en el DOM (visible para cumplir requerimiento del HTML original) */
const domAudio = document.getElementById('soundScreen');

/* Crossfade entre pistas (transición suave) */
function crossfadeTo(key) {
    try {
        const newAudio = preloaded[key];
        if (!newAudio) return;

        const FADE_DURATION = 300; // ms
        // Fade out de otras pistas
        for (const k in preloaded) {
            if (preloaded[k] !== newAudio && !preloaded[k].paused) {
                const old = preloaded[k];
                const volStart = old.volume;
                const steps = 8;
                const stepTime = FADE_DURATION / steps;
                let i = 0;
                const fadeOut = setInterval(() => {
                    i++;
                    old.volume = Math.max(0, volStart * (1 - i / steps));
                    if (i >= steps) {
                        clearInterval(fadeOut);
                        old.pause();
                        old.currentTime = 0;
                        old.volume = volStart; // restore default
                    }
                }, stepTime);
            }
        }

        // Reproducir el nuevo audio con fade-in
        newAudio.volume = 0;
        newAudio.currentTime = 0;
        newAudio.play().catch(() => {});
        const volTarget = 1.0;
        const steps = 10;
        const stepTime = FADE_DURATION / steps;
        let i = 0;
        const fadeIn = setInterval(() => {
            i++;
            newAudio.volume = Math.min(volTarget, (volTarget * i) / steps);
            if (i >= steps) {
                clearInterval(fadeIn);
                newAudio.volume = volTarget;
            }
        }, stepTime);

        // Mantener sincronizado el <audio> del HTML
        if (domAudio) {
            domAudio.src = AUDIO_FILES[key];
            domAudio.loop = newAudio.loop;
            domAudio.play().catch(() => {});
        }
    } catch (e) {
        console.warn('crossfade failed', e);
    }
}

/* ---------------------------
   Función pública: loadAudio(valueSong)
   --------------------------- */
function loadAudio(valueSong) {
    switch (valueSong) {
        case 1:
            crossfadeTo(1);
            break;
        case 2:
            crossfadeTo(2);
            break;
        case 3:
            crossfadeTo(3);
            break;
        case 4:
            crossfadeTo(4);
            break;
        default:
            break;
    }
}

// Reproducir audio de menú al iniciar
loadAudio(1);

/* ---------------------------
   Función pública: loadSceen(screen)
   --------------------------- */
loadSceen(1);

function loadSceen(screen) {
    switch (screen) {
        case 1: // Menu
            changeVisibility('block', 'none', 'none', 'none');
            loadAudio(1);
            break;
        case 2: // Juego
            changeVisibility('none', 'block', 'none', 'none');
            loadAudio(2);
            break;
        case 3: // Gano
            changeVisibility('none', 'none', 'block', 'none');
            loadAudio(3);
            break;
        case 4: // Perdio
            changeVisibility('none', 'none', 'none', 'block');
            loadAudio(4);
            break;
    }
}

/* ---------------------------
   changeVisibility(menu, game, win, lose)
   --------------------------- */
function changeVisibility(menu, game, win, lose) {
    document.getElementById('MenuScreen').style.display = menu;
    document.getElementById('gameScreen').style.display = game;
    document.getElementById('WinnerScreen').style.display = win;
    document.getElementById('LoserScreen').style.display = lose;
}

/* Mantener globales */
window.loadAudio = loadAudio;
window.loadSceen = loadSceen;
window.changeVisibility = changeVisibility;
