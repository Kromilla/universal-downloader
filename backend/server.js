const express = require('express');
const cors = require('cors');
const youtubedl = require('youtube-dl-exec');
const { execSync } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Intenta encontrar el binario de yt-dlp del sistema
let ytDlpBinary = 'yt-dlp';
try {
    ytDlpBinary = execSync('which yt-dlp').toString().trim();
    console.log(`[INIT] Usando yt-dlp del sistema: ${ytDlpBinary}`);
} catch(e) {
    console.log('[INIT] No se encontro yt-dlp global, usando el descargado por la libreria.');
}

const baseConfig = {
    noCheckCertificates: true,
    noWarnings: true,
    youtubeDlBinary: ytDlpBinary || undefined
};

// Obtener info del video
app.get('/api/info', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            return res.status(400).json({ error: 'URL es requerida' });
        }

        console.log(`[INFO] Solicitando metadatos para: ${url}`);
        
        const output = await youtubedl(url, {
            ...baseConfig,
            dumpSingleJson: true,
            preferFreeFormats: true,
            // NO AGREGAR HEADERS CUSTOM AQUÍ, ROMPEN LA EVASIÓN DE BOTS DE YT-DLP
        });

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
        res.status(500).json({ error: 'Fallo al obtener información del video. Si es YouTube, podría haber bloqueos temporales.', details: error.message });
    }
});

// Endpoint para descargar
app.get('/api/download', (req, res) => {
    const { url, format } = req.query;
    if (!url) {
        return res.status(400).json({ error: 'URL es requerida' });
    }

    console.log(`[DOWNLOAD] Iniciando descarga para: ${url} (Format: ${format || 'best'})`);

    const formatArg = format ? format : 'bestvideo+bestaudio/best';

    res.setHeader('Content-Disposition', `attachment; filename="download.mp4"`);
    res.setHeader('Content-Type', 'application/octet-stream');

    const subprocess = youtubedl.exec(url, {
        ...baseConfig,
        format: formatArg,
        output: '-', // Pipe output to stdout
    });

    subprocess.stdout.pipe(res);

    subprocess.stderr.on('data', (data) => {
        console.log(`[YT-DLP] ${data}`);
    });

    subprocess.on('error', (err) => {
        console.error('[ERROR] Descarga fallida:', err);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Error en la descarga' });
        }
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server corriendo en http://localhost:${PORT}`);
});
