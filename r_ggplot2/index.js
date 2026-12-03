import { WebR } from 'https://webr.r-wasm.org/latest/webr.mjs';

const loadingElement     = document.getElementById('loading');
const contentElement     = document.getElementById('content');
const progressElement    = document.getElementById('progress');
const progressBarElement = document.getElementById('progress-bar');
const plotOutput         = document.getElementById('plot-output');

const webR = new WebR();

// Page is at /r_ggplot2/index.html, so ../penglings.csv -> /penglings.csv
const CSV_URL  = '../penglings.csv';
const CSV_PATH = '/penglings.csv';

const rCode = `
library(dplyr)
library(ggplot2)


data <- read.csv("${CSV_PATH}", header = TRUE, sep = ",")

plot <- ggplot(data, aes(x = flipper_length_mm, y = body_mass_g, color = species)) +
  geom_point() +
  labs(title = "Flipper length vs Body mass",
       x = "Flipper length (mm)",
       y = "Body mass (g)")
plot
`;

function setProgress(pct) {
    progressElement.innerText = `${pct}%`;
    progressBarElement.style.width = `${pct}%`;
}

async function writeCSVToWebR() {
    console.log('fetching', CSV_URL, '->', new URL(CSV_URL, location.href).href);
    const resp = await fetch(CSV_URL);
    console.log('status', resp.status, 'content-type', resp.headers.get('content-type'));
    if (!resp.ok) {
        throw new Error(`Failed to fetch ${CSV_URL}: ${resp.status} ${resp.statusText}`);
    }

    const text = await resp.text();
    console.log('fetched bytes:', text.length);
    console.log('first 80 chars:', JSON.stringify(text.slice(0, 80)));

    if (text.trim().length === 0) {
        throw new Error(
            `Fetched ${CSV_URL} but it is empty. ` +
            `Open ${new URL(CSV_URL, location.href).href} directly — it should return the CSV, not 404.`
        );
    }

    // FIX 1: encode string -> Uint8Array (FS.writeFile expects binary data)
    const bytes = new TextEncoder().encode(text);
    await webR.FS.writeFile(CSV_PATH, bytes);

    const back = await webR.FS.readFile(CSV_PATH);
    console.log('WebR FS bytes at', CSV_PATH, '=', back.length);
    if (back.length === 0) {
        throw new Error('WebR FS write produced 0 bytes');
    }
}

async function initializeWebR() {
    try {
        await webR.init();
        setProgress(20);

        await webR.installPackages(['dplyr', 'ggplot2']);
        setProgress(70);

        await writeCSVToWebR();
        setProgress(100);

        loadingElement.style.display = 'none';
        contentElement.style.display = 'block';

        await runCode();
    } catch (err) {
        console.error(err);
        loadingElement.innerHTML = `<p class="error">Error: ${err.message}</p>`;
    }
}

async function runCode() {
    plotOutput.innerHTML = '<p>Running…</p>';
    const shelter = await new webR.Shelter();
    try {
        const capture = await shelter.captureR(rCode, {
            withAutoprint: true,
            captureConditions: true,
            captureStreams: true,
            // FIX 2: pass graphics config object (width/height/res) so ggplot2
            // renders into a canvas that gets captured into capture.images
            captureGraphics: {
                width: 500,
                height: 350,
                bg: "white",
            },
        });

        plotOutput.innerHTML = '';

        if (capture.images?.length) {
            for (const img of capture.images) {
                const canvas = document.createElement('canvas');
                canvas.width  = img.width;
                canvas.height = img.height;
                canvas.getContext('2d').drawImage(img, 0, 0);
                plotOutput.appendChild(canvas);
            }
        } else {
            const p = document.createElement('p');
            p.textContent = '(no graphics captured)';
            plotOutput.appendChild(p);
        }
    } catch (err) {
        console.error(err);
        plotOutput.innerHTML = `<p class="error">${err.message}</p>`;
    } finally {
        await shelter.purge();
    }
}

window.addEventListener('load', initializeWebR);