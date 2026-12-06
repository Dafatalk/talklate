// Estima el genero de quien habla por el tono (pitch) de la voz, solo para elegir la voz de salida.
// Antes se deducia del texto y fallaba mucho en ingles. Si no hay ffmpeg o el resultado es dudoso
// devuelve null y se usa lo que diga el texto.
const { spawn } = require('node:child_process');
const { generoPorPitch } = require('../../dominio/prosodia');

const SAMPLE_RATE = 16000;

// Pasa el audio a PCM mono 16-bit con ffmpeg.
function decodificarPCM(audio, { ffmpegPath = 'ffmpeg', timeoutMs = 15000 } = {}) {
  return new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', String(SAMPLE_RATE), 'pipe:1']);
    const salida = [];
    let err = '';
    const temporizador = setTimeout(() => { ff.kill('SIGKILL'); reject(new Error('ffmpeg timeout')); }, timeoutMs);
    ff.stdout.on('data', (d) => salida.push(d));
    ff.stderr.on('data', (d) => { err += d.toString(); });
    ff.on('error', (e) => { clearTimeout(temporizador); reject(e); }); // ffmpeg no instalado
    ff.on('close', (code) => {
      clearTimeout(temporizador);
      if (code !== 0) return reject(new Error(`ffmpeg salio ${code}: ${err.slice(0, 200)}`));
      resolve(Buffer.concat(salida));
    });
    ff.stdin.on('error', () => {}); // EPIPE si ffmpeg cierra antes de leer todo
    ff.stdin.end(audio);
  });
}

// Frecuencia fundamental en Hz por autocorrelacion, cuadro por cuadro. Se usa la mediana porque
// aguanta mejor los errores de octava.
function estimarF0(pcm, sampleRate = SAMPLE_RATE, { fMin = 70, fMax = 400 } = {}) {
  const n = Math.floor(pcm.length / 2);
  if (n < sampleRate * 0.2) return null; // menos de 200 ms de audio
  const muestras = new Float64Array(n);
  let energiaTotal = 0;
  for (let i = 0; i < n; i++) { const s = pcm.readInt16LE(i * 2) / 32768; muestras[i] = s; energiaTotal += s * s; }
  if (Math.sqrt(energiaTotal / n) < 0.005) return null; // practicamente silencio
  const rmsGlobal = Math.sqrt(energiaTotal / n);

  const ventana = 2048;
  const salto = 1024;
  const lagMin = Math.floor(sampleRate / fMax);
  const lagMax = Math.min(Math.floor(sampleRate / fMin), ventana - 1);
  const f0s = [];
  for (let inicio = 0; inicio + ventana <= n; inicio += salto) {
    let energia = 0;
    for (let i = 0; i < ventana; i++) energia += muestras[inicio + i] * muestras[inicio + i];
    if (Math.sqrt(energia / ventana) < rmsGlobal * 0.5) continue; // cuadro sin voz

    let mejorLag = -1;
    let mejorValor = 0;
    for (let lag = lagMin; lag <= lagMax; lag++) {
      let suma = 0;
      for (let i = 0; i < ventana - lag; i++) suma += muestras[inicio + i] * muestras[inicio + i + lag];
      const norm = suma / (energia || 1); // normalizada contra la autocorrelacion en lag 0
      if (norm > mejorValor) { mejorValor = norm; mejorLag = lag; }
    }
    if (mejorLag > 0 && mejorValor > 0.3) f0s.push(sampleRate / mejorLag); // pico suficientemente claro
  }
  if (f0s.length < 5) return null; // poca voz: no arriesgar un genero
  f0s.sort((a, b) => a - b);
  return f0s[Math.floor(f0s.length / 2)]; // mediana
}

function crearDetectorGeneroPitch({ ffmpegPath = process.env.FFMPEG_PATH || 'ffmpeg', habilitado = true, timeoutMs } = {}) {
  return {
    nombre: 'pitch',
    disponible: () => !!habilitado,
    async detectar({ audio } = {}) {
      if (!habilitado || !audio || !audio.length) return { genero: null, f0: null };
      try {
        const pcm = await decodificarPCM(audio, { ffmpegPath, timeoutMs });
        const f0 = estimarF0(pcm);
        return { genero: generoPorPitch(f0), f0: f0 ? Number(f0.toFixed(1)) : null };
      } catch {
        return { genero: null, f0: null }; // sin ffmpeg o audio que no se pudo leer
      }
    },
  };
}

module.exports = { crearDetectorGeneroPitch, estimarF0, decodificarPCM };
