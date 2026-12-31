// Makes /toolbox-integrate available in every Claude Code project on this computer:
//   node usage/install.mjs
// It is a link, not a copy, so changes in this folder count at once.
import { existsSync, lstatSync, mkdirSync, realpathSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const from = realpathSync(fileURLToPath(new URL('toolbox-integrate', import.meta.url))), skills = join(homedir(), '.claude', 'skills'), to = join(skills, 'toolbox-integrate')
mkdirSync(skills, { recursive: true })
if (lstatSync(to, { throwIfNoEntry: false })) {
  const same = existsSync(to) && realpathSync(to) === from
  console.log(same ? `Already installed: ${to}` : `${to} is already there and is something else. Move it away first.`)
  process.exit(same ? 0 : 1)
}
symlinkSync(from, to, 'junction') // on Windows this kind of link needs no special rights
console.log(`Installed: ${to}\nStart a new Claude Code session and type /toolbox-integrate`)
