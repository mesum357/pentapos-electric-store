import { Router } from 'express'
import { query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

/** Public branding for login page (no auth). */
router.get('/public', async (_req, res) => {
  try {
    const result = await query(
      `SELECT name, logo, address, phone FROM store_settings WHERE id = 1`,
    )
    const row = result.rows[0]
    res.json({
      name: row?.name || 'K-Yar Electronics',
      logo: row?.logo || null,
      address: row?.address || '',
      phone: row?.phone || '',
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load store branding' })
  }
})

router.get('/', requireAuth, async (_req, res) => {
  try {
    const result = await query(`SELECT * FROM store_settings WHERE id = 1`)
    res.json({ settings: result.rows[0] || null })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load settings' })
  }
})

router.put('/', requireAuth, async (req, res) => {
  try {
    const {
      name,
      address,
      phone,
      taxPercent,
      currency,
      receiptFooter,
      acceptCash,
      acceptCard,
      acceptSplit,
      logo,
    } = req.body

    const result = await query(
      `UPDATE store_settings SET
         name = COALESCE($1, name),
         address = COALESCE($2, address),
         phone = COALESCE($3, phone),
         tax_percent = COALESCE($4, tax_percent),
         currency = COALESCE($5, currency),
         receipt_footer = COALESCE($6, receipt_footer),
         accept_cash = COALESCE($7, accept_cash),
         accept_card = COALESCE($8, accept_card),
         accept_split = COALESCE($9, accept_split),
         logo = CASE WHEN $10::boolean THEN $11 ELSE logo END,
         updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [
        name,
        address,
        phone,
        taxPercent,
        currency,
        receiptFooter,
        acceptCash,
        acceptCard,
        acceptSplit,
        logo !== undefined,
        logo === '' || logo === null ? null : logo,
      ],
    )
    res.json({ settings: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to update settings' })
  }
})

export default router
