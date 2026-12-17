import crypto from 'node:crypto'

const WEAK_SECRETS = new Set([
  '',
  'pentapos_dev_jwt_secret_change_me',
  'REPLACE_WITH_LONG_RANDOM_SECRET',
  'secret',
  'jwt_secret',
  'changeme',
])

export function assertSecureEnv() {
  const databaseUrl = process.env.DATABASE_URL || ''
  const jwtSecret = process.env.JWT_SECRET || ''
  const isElectron = process.env.ELECTRON_RUN === '1'
  const isProd = process.env.NODE_ENV === 'production' || isElectron

  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is missing. Copy server/.env.example to server/.env and configure it.',
    )
  }

  if (!jwtSecret || WEAK_SECRETS.has(jwtSecret) || jwtSecret.length < 24) {
    if (isProd) {
      throw new Error(
        'JWT_SECRET is missing or too weak. Set a long random value in server/.env (32+ characters).',
      )
    }
    const generated = crypto.randomBytes(32).toString('hex')
    process.env.JWT_SECRET = generated
    console.warn(
      '[security] JWT_SECRET was weak/missing — using a temporary secret for this process only. Set a strong JWT_SECRET in server/.env.',
    )
  }
}
