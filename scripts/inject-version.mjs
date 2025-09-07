#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { resolve } from 'path'

/**
 * Script to inject version from VERSION file into environment files
 * This ensures the version is available both in development and production
 */

const VERSION_FILE = resolve('./VERSION')
const ENV_FILES = [resolve('./.env'), resolve('./.env.development'), resolve('./.env.production')]

function readVersion() {
  try {
    if (!existsSync(VERSION_FILE)) {
      console.error('❌ VERSION file not found')
      process.exit(1)
    }

    const version = readFileSync(VERSION_FILE, 'utf8').trim()
    if (!version) {
      console.error('❌ VERSION file is empty')
      process.exit(1)
    }

    console.log(`📖 Read version: ${version}`)
    return version
  } catch (error) {
    console.error('❌ Failed to read VERSION file:', error.message)
    process.exit(1)
  }
}

function updateEnvFile(filePath, version) {
  try {
    let content = ''

    // Read existing content if file exists
    if (existsSync(filePath)) {
      content = readFileSync(filePath, 'utf8')
    }

    // Remove existing VITE_APP_VERSION line if it exists
    const lines = content
      .split('\n')
      .filter((line) => !line.startsWith('VITE_APP_VERSION=') && line.trim() !== '')

    // Add the new version
    lines.push(`VITE_APP_VERSION=${version}`)

    // Write back to file
    const newContent = lines.join('\n') + '\n'
    writeFileSync(filePath, newContent, 'utf8')

    console.log(`✅ Updated ${filePath}`)
  } catch (error) {
    console.error(`❌ Failed to update ${filePath}:`, error.message)
  }
}

function main() {
  console.log('🚀 Injecting version into environment files...\n')

  const version = readVersion()

  ENV_FILES.forEach((envFile) => {
    updateEnvFile(envFile, version)
  })

  console.log('\n✨ Version injection completed!')
  console.log(
    `\n💡 You can now access the version in your app using: import.meta.env.VITE_APP_VERSION`,
  )
}

main()
