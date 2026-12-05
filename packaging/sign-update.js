'use strict'

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const installerPath = path.resolve(process.argv[2] || '')
const keyPath = path.resolve(process.env.NETWATCH_UPDATE_SIGNING_KEY || '')

if (!process.argv[2] || !process.env.NETWATCH_UPDATE_SIGNING_KEY) {
  throw new Error('Usage: set NETWATCH_UPDATE_SIGNING_KEY outside the repository, then run node packaging/sign-update.js <installer.exe>')
}
if (keyPath === root || keyPath.startsWith(`${root}${path.sep}`)) throw new Error('The release signing key must not be stored in the repository')
if (!fs.statSync(installerPath).isFile() || !fs.statSync(keyPath).isFile()) throw new Error('Installer or signing key is not a file')

async function main() {
  const hash = crypto.createHash('sha256')
  for await (const chunk of fs.createReadStream(installerPath)) hash.update(chunk)
  const checksumPath = `${installerPath}.sha256`
  const checksum = `${hash.digest('hex')} *${path.basename(installerPath)}\n`
  const signature = crypto.sign(null, Buffer.from(checksum, 'utf8'), fs.readFileSync(keyPath))
  fs.writeFileSync(checksumPath, checksum, { flag: 'wx', mode: 0o600 })
  fs.writeFileSync(`${checksumPath}.sig`, `${signature.toString('base64')}\n`, { flag: 'wx', mode: 0o600 })
  console.log(`Created ${path.basename(checksumPath)} and ${path.basename(checksumPath)}.sig`)
}

void main()
