import { cp, rm, stat } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const frontendRoot = path.join(repoRoot, 'frontend')
const exportDir = path.join(frontendRoot, 'out')
const backendDistDir = path.join(repoRoot, 'backend', 'dist')
const frontendDistDir = path.join(frontendRoot, 'dist')

async function copyExport(targetDir) {
  await rm(targetDir, { recursive: true, force: true })
  await cp(exportDir, targetDir, { recursive: true })
}

async function main() {
  try {
    await stat(exportDir)
  } catch (err) {
    console.error(`Export directory not found: ${exportDir}`)
    process.exit(1)
  }

  try {
    await copyExport(frontendDistDir)
    await copyExport(backendDistDir)
    console.log('Export copied to frontend/dist and backend/dist')
  } catch (err) {
    console.error('Failed to copy export:', err)
    process.exit(1)
  }
}

main()
