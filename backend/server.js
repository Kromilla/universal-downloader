const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { spawn, execFile, execSync } = require('child_process');
const util = require('util');
const execFileAsync = util.promisify(execFile);

const app = express();
const PORT = process.env.PORT || 3001;

// En producción, restringe esto a la URL real del frontend (ej. FRONTEND_URL=https://tuapp.com)
const allowedOrigin = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

// Necesario si el backend corre detrás de un proxy/balanceador (Nginx, Render, etc.)
// para que express-rate-limit identifique correctamente la IP real del cliente.
app.set('trust proxy', 1);

// Intenta encontrar el binario de yt-dlp del sistema
let ytDlpBinary = 'yt-dlp';
try {
    ytDlpBinary = execSync('which yt-dlp').toString().trim();
    console.log(`[INIT] Usando yt-dlp del sistema: ${ytDlpBinary}`);
} catch (e) {
    console.log('[INIT] No se encontro yt-dlp global, asumiendo yt-dlp en PATH.');
}

// Configuración antibot para YouTube
const bypassArgs = ['--extractor-args', 'youtube:player-client=ios,android,web'];

// Solo se aceptan URLs http/https bien formadas. Esto evita tanto inyección de
// comandos (nunca se interpola texto de usuario en un shell) como que un valor
// "raro" sea interpretado por yt-dlp como una ruta local o una opción.
function isValidMediaUrl(value) {
    if (typeof value !== 'string' || value.length > 2048) return false;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

const infoLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.' }
});

const downloadLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas descargas. Intenta de nuevo en unos minutos.' }
});

// Límite simple de descargas concurrentes para no saturar CPU/ancho de banda del servidor
const MAX_CONCURRENT_DOWNLOADS = parseInt(process.env.MAX_CONCURRENT_DOWNLOADS || '5', 10);
const DOWNLOAD_TIMEOUT_MS = parseInt(process.env.DOWNLOAD_TIMEOUT_MS || '900000', 10); // 15 min
let activeDownloads = 0;

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', activeDownloads });
});

// Obtener info del video
app.get('/api/info', infoLimiter, async (req, res) => {
    const { url } = req.query;

    if (!isValidMediaUrl(url)) {
        return res.status(400).json({ error: 'URL inválida. Debe ser una URL http/https.' });
    }

    try {
        console.log(`[INFO] Solicitando metadatos para: ${url}`);

        const { stdout } = await execFileAsync(
            ytDlpBinary,
            ['--dump-single-json', '--no-check-certificates', '--no-warnings', '--prefer-free-formats', ...bypassArgs, url],
            { maxBuffer: 1024 * 1024 * 5, timeout: 30000 }
        );

        const output = JSON.parse(stdout.toString());

        const formats = output.formats.map(f => ({
            format_id: f.format_id,
            ext: f.ext,
            resolution: f.resolution || 'audio only',
            fps: f.fps,
            vcodec: f.vcodec,
            acodec: f.acodec,
            filesize: f.filesize || f.filesize_approx,
            format_note: f.format_note,
            has_video: f.vcodec !== 'none',
            has_audio: f.acodec !== 'none'
        })).filter(f => f.has_video || f.has_audio);

        res.json({
            title: output.title,
            thumbnail: output.thumbnail,
            duration: output.duration,
            extractor: output.extractor_key,
            formats: formats
        });

    } catch (error) {
        console.error('[ERROR] Error obteniendo info:', error.message);
        res.status(500).json({ error: 'Fallo al obtener información del video. Si es YouTube, podría haber bloqueos temporales.' });
    }
});

// Endpoint para descargar
app.get('/api/download', downloadLimiter, (req, res) => {
    const { url, format } = req.query;

    if (!isValidMediaUrl(url)) {
        return res.status(400).json({ error: 'URL inválida. Debe ser una URL http/https.' });
    }

    if (activeDownloads >= MAX_CONCURRENT_DOWNLOADS) {
        return res.status(503).json({ error: 'El servidor está ocupado con otras descargas. Intenta de nuevo en un momento.' });
    }

    console.log(`[DOWNLOAD] Iniciando descarga para: ${url} (Format: ${format || 'best'})`);

    const formatArg = format ? format : 'bestvideo+bestaudio/best';

    res.setHeader('Content-Disposition', `attachment; filename="download.mp4"`);
    res.setHeader('Content-Type', 'application/octet-stream');

    const subprocess = spawn(ytDlpBinary, [
        '--no-check-certificates',
        '--no-warnings',
        ...bypassArgs,
        '-f', formatArg,
        '-o', '-', // Output to stdout
        url
    ]);

    activeDownloads++;
    let finished = false;

    const timeoutHandle = setTimeout(() => {
        console.warn(`[DOWNLOAD] Timeout alcanzado, matando proceso para: ${url}`);
        subprocess.kill('SIGKILL');
    }, DOWNLOAD_TIMEOUT_MS);

    const cleanup = () => {
        if (finished) return;
        finished = true;
        activeDownloads--;
        clearTimeout(timeoutHandle);
    };

    subprocess.stdout.pipe(res);

    subprocess.stderr.on('data', (data) => {
        console.log(`[YT-DLP] ${data.toString().trim()}`);
    });

    subprocess.on('error', (err) => {
        console.error('[ERROR] Descarga fallida:', err);
        cleanup();
        if (!res.headersSent) {
            res.status(500).json({ error: 'Error en la descarga' });
        }
    });

    subprocess.on('close', cleanup);

    // Si el cliente cierra la conexión antes de tiempo, mata el proceso para no desperdiciar recursos
    res.on('close', () => {
        if (!finished) {
            subprocess.kill('SIGKILL');
        }
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server corriendo en http://localhost:${PORT}`);
});
