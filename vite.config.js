import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { copyFileSync, mkdirSync, existsSync, readdirSync } from 'fs'
import { join } from 'path'

export default defineConfig({
  plugins: [
    uni(),
    {
      name: 'copy-static-assets',
      closeBundle() {
        // Copy static assets after build
        const staticSrc = join(__dirname, 'static')
        const staticDest = join(__dirname, 'dist/build/h5/static')
        
        if (!existsSync(staticDest)) {
          mkdirSync(staticDest, { recursive: true })
        }
        
        // Copy all files from static folder
        const files = readdirSync(staticSrc)
        files.forEach(file => {
          const srcFile = join(staticSrc, file)
          const destFile = join(staticDest, file)
          try {
            copyFileSync(srcFile, destFile)
            console.log(`Copied: ${file}`)
          } catch (err) {
            console.error(`Failed to copy ${file}:`, err)
          }
        })
      }
    }
  ],
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
})
