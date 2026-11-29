/**
 * Prints the value to store in ADMIN_PASSWORD_HASH.
 * Usage: npm run hash:password -- "my-password"
 */
import { hashPassword } from '../src/utils/auth.js'

const password = process.argv[2]
if (!password) {
  console.error('Uso: npm run hash:password -- "contraseña"')
  process.exit(1)
}

console.log(`ADMIN_PASSWORD_HASH=${hashPassword(password)}`)
