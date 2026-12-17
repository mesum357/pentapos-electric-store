import { pool } from './pool.js'

async function migrateLogo() {
  const client = await pool.connect()
  try {
    await client.query(`
      ALTER TABLE store_settings
      ADD COLUMN IF NOT EXISTS logo TEXT
    `)
    console.log('Logo column ready.')
  } catch (err) {
    console.error(err)
    process.exitCode = 1
  } finally {
    client.release()
    await pool.end()
  }
}

migrateLogo()
