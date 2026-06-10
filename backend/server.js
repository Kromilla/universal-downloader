const express = require('express');
const cors = require('cors');
const youtubedl = require('youtube-dl-exec');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Obtener info del video (título, formatos, thumbnail)
app.get('/api/info', async (req, res) => {
    try {
        const { url } = req.query;
        if (!url) {
            return res.status(400).json({ error: 'URL es requerida' });
        }

        console.log(`[INFO] Solicitando metadatos para: ${url}`);
        
        const output = await youtubedl(url, {
            dumpSingleJson: true,
            noCheckCertificates: true,
            noWarnings: true,
            preferFreeFormats: true,
            addHeader: ['referer:youtube.com', 'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64)']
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
        res.status(500).json({ error: 'Fallo al obtener información del video', details: error.message });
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
        noCheckCertificates: true,
        noWarnings: true,
        format: formatArg,
        output: '-', // Pipe output to stdout
        addHeader: ['referer:youtube.com', 'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64)']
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
