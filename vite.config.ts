import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Hash both the Vite bundle and unversioned public files so replacing a photo
// or a song also refreshes the offline copy.
function offlineCalendar(): Plugin {
  return {
    name: 'offline-calendar',
    apply: 'build',
    async writeBundle({ dir }) {
      if (!dir) return
      const worker = await readFile('src/service-worker.js', 'utf8')
      const files = (await readdir(dir, { recursive: true }))
        .map((file) => file.replaceAll('\\', '/'))
        .filter((file) => /\.(html|js|css|woff2|webmanifest|svg|png|jpe?g|webp|avif|wav|m4a|mp3|ogg)$/i.test(file))
        .filter((file) => file !== 'sw.js')
        .sort()
      const hash = createHash('sha256').update(worker)
      const urls = []
      for (const file of files) {
        const url = file === 'index.html' ? '/' : '/' + file.split('/').map(encodeURIComponent).join('/')
        urls.push(url)
        hash.update(url).update(await readFile(join(dir, file)))
      }
      const version = hash.digest('hex').slice(0, 16)
      const config = `const version = '${version}'\nconst assets = ${JSON.stringify(urls)}\n`
      await writeFile(join(dir, 'sw.js'), config + worker)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineCalendar()],
})
