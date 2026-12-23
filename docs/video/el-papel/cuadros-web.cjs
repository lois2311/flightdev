// Saca del corto lo que usa la portada. Uso, desde la raiz del repo: node docs/video/el-papel/cuadros-web.cjs maestro.mp4 maestro-vertical.mp4 public/papel/v2 (con - en vez del horizontal, solo el vertical)
// Horizontal: cuadros de 1920 para el movimiento y, en /x, de 2560 para donde la escena se lee quieta (SHARP en paperStageMotion.ts).
// Vertical: en /t, cuadros de 720 para el movimiento (TALL_FRAMES) y cuatro imagenes de 1440 x 2560, las que se ven cuando el celular esta quieto.
const { spawn } = require('node:child_process'), fs = require('node:fs'), sharp = require('sharp');
const [, , H, V, O] = process.argv, K = n => String(n).padStart(3, '0');
sharp.cache(false); sharp.concurrency(2); fs.mkdirSync(`${O}/x`, { recursive: true }); fs.mkdirSync(`${O}/t`, { recursive: true });
const FRAMES = new Set([[1, 100, 1], [101, 180, 2], [181, 250, 4], [251, 384, 2], [385, 440, 1], [441, 501, 2]].flatMap(([a, b, p]) => Array.from({ length: Math.floor((b - a) / p) + 1 }, (_, i) => a + i * p)));
const TALL = new Set([[1, 37, 4], [39, 54, 1], [56, 104, 2], [108, 126, 6], [128, 218, 3], [224, 229, 5], [240, 251, 11], [264, 268, 2], [269, 312, 1], [314, 324, 2], [330, 394, 8], [396, 470, 2], [474, 490, 4], [502, 515, 13]].flatMap(([a, b, p]) => Array.from({ length: Math.floor((b - a) / p) + 1 }, (_, i) => a + i * p)));
const SHARP = n => FRAMES.has(n) && (n === 20 || n === 49 || (n >= 193 && n <= 255) || (n >= 481 && n <= 493));
const STILLS = { 0: 'v0', [Math.round(2.2 * 24)]: 'v1', [Math.round(9.5 * 24)]: 'v2', [Math.round(21.4 * 24)]: 'v3' };
async function cuadros(f, w, h, cada) {
  const p = spawn('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=in_color_matrix=bt709', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['ignore', 'pipe', 'inherit'] }), N = w * h * 3;
  let resto = [], tiene = 0, n = 0; const pendientes = new Set();
  for await (const parte of p.stdout) {
    resto.push(parte); tiene += parte.length;
    while (tiene >= N) {
      const todo = Buffer.concat(resto), cuadro = Buffer.from(todo.subarray(0, N)); resto = [todo.subarray(N)]; tiene -= N;
      const t = cada(n++, () => sharp(cuadro, { raw: { width: w, height: h, channels: 3 } }));
      if (t) { pendientes.add(t); t.finally(() => pendientes.delete(t)); if (pendientes.size > 4) await Promise.race(pendientes); }
    }
  }
  await Promise.all(pendientes); return n;
}
const peso = d => (fs.readdirSync(d).filter(f => f.endsWith('.webp')).reduce((s, f) => s + fs.statSync(`${d}/${f}`).size, 0) / 1048576).toFixed(1);
(async () => {
  const a = H !== '-' && await cuadros(H, 2560, 1440, (i, s) => FRAMES.has(i + 1) && Promise.all([
    s().resize(1920, 1080, { kernel: 'lanczos3' }).webp({ quality: 78, effort: 4 }).toFile(`${O}/${K(i + 1)}.webp`),
    SHARP(i + 1) && s().webp({ quality: 90, effort: 4 }).toFile(`${O}/x/${K(i + 1)}.webp`)]));
  const b = await cuadros(V, 1440, 2560, (i, s) => (STILLS[i] || TALL.has(i + 1)) && Promise.all([
    STILLS[i] && s().webp({ quality: 86, effort: 5 }).toFile(`${O}/${STILLS[i]}.webp`),
    TALL.has(i + 1) && s().resize(720, 1280, { kernel: 'lanczos3' }).webp({ quality: 72, effort: 5 }).toFile(`${O}/t/${K(i + 1)}.webp`)]));
  console.log(a, 'cuadros horizontales,', b, 'verticales;', peso(O), 'MB en movimiento,', peso(`${O}/t`), 'MB en celular y', peso(`${O}/x`), 'MB en reposo');
})();
