import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import pngToIco from 'png-to-ico'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const svgPath = path.join(root, 'public', 'favicon.svg')
const outDir = path.join(root, 'build')

const electronDir = path.join(root, 'electron')
await mkdir(outDir, { recursive: true })

const svg = await readFile(svgPath)
const sizes = [16, 32, 48, 64, 128, 256, 512]

const pngBuffers = []
for (const size of sizes) {
  const buf = await sharp(svg)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  pngBuffers.push(buf)
  if (size === 512) {
    await writeFile(path.join(outDir, 'icon.png'), buf)
  }
}

const ico = await pngToIco(pngBuffers.filter((_, i) => [16, 32, 48, 256].includes(sizes[i])))
await writeFile(path.join(outDir, 'icon.ico'), ico)
await writeFile(path.join(electronDir, 'icon.ico'), ico)

console.log('Wrote build/icon.png, build/icon.ico, electron/icon.ico from public/favicon.svg')
