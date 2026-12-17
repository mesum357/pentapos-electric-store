import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { pool } from './pool.js'

dotenv.config()

async function seed() {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const email = process.env.ADMIN_EMAIL || 'admin@pentapos.com'
    const password = process.env.ADMIN_PASSWORD || 'Admin@123'
    const name = process.env.ADMIN_NAME || 'PentaPOS Admin'
    const hash = await bcrypt.hash(password, 10)

    await client.query(
      `INSERT INTO admins (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           updated_at = NOW()`,
      [name, email, hash],
    )

    await client.query(
      `INSERT INTO store_settings (id, name, receipt_footer)
       VALUES (1, 'K-Yar Electronics', 'Thank you for shopping at K-Yar Electronics')
       ON CONFLICT (id) DO UPDATE
       SET name = EXCLUDED.name,
           receipt_footer = EXCLUDED.receipt_footer,
           updated_at = NOW()`,
    )

    const categories = [
      ['Wiring', 'Copper wires, conduits, and junction boxes', 'blue'],
      ['Lighting', 'LED panels, flood lights, and fixtures', 'orange'],
      ['Switches', 'MCBs, sockets, and control switches', 'purple'],
      ['Cables', 'Armoured, flexible, and extension cables', 'teal'],
      ['Tools', 'Meters, pliers, and electrician kits', 'green'],
      ['Appliances', 'Fans, heaters, and power appliances', 'danger'],
    ]

    for (const [catName, description, color] of categories) {
      await client.query(
        `INSERT INTO categories (name, description, color)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO NOTHING`,
        [catName, description, color],
      )
    }

    await client.query('COMMIT')
    console.log('Seed complete.')
    console.log(`Admin email: ${email}`)
    console.log('Admin password: (from ADMIN_PASSWORD in server/.env — not printed)')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Seed failed:', err)
    process.exitCode = 1
  } finally {
    client.release()
    await pool.end()
  }
}

seed()
