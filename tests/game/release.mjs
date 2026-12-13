// Vite copies the standalone game verbatim. Check the complete Pages build
// and invalidate only the modules whose code or dependencies changed.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const read = file => {
  const source = readFileSync('dist/' + file, 'utf8')
  assert(source.trim(), 'Empty release file ' + file)
  return source
}
const version = (source, name) => {
  const key = "'./" + name + "'"
  assert(source.includes(key), 'Missing import of ' + name)
  const hash = createHash('sha256').update(read('game/' + name)).digest('hex').slice(0, 12)
  return source.replaceAll(key, "'./" + name + "?v=" + hash + "'")
}
assert.equal(read('CNAME').trim(), 'basildonmrc.co.uk')
assert(read('sitemap.xml').includes('https://basildonmrc.co.uk/game/'))
const entry = read('index.html').match(/src="\/?(assets\/[^"]+\.js)"/)
assert(entry && read(entry[1]).includes('"/game/"'), 'Missing game navigation link')
read('game/LICENSE')
const main = version(version(read('game/game.js'), 'three.js'), 'catalogue.js')
writeFileSync('dist/game/game.js', version(main, 'thumbstick.js'))
writeFileSync('dist/game/arcade.js', version(read('game/arcade.js'), 'thumbstick.js'))
const game = version(read('game/index.html'), 'game.js')
writeFileSync('dist/game/index.html', version(game, 'arcade.js'))
console.log('Verified game modules, licence, club domain, navigation and sitemap')
