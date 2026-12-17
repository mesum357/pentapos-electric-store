import { Router } from 'express'
import { query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT * FROM expenses ORDER BY expense_date DESC, id DESC LIMIT 200`,
    )
    res.json({ expenses: result.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load expenses' })
  }
})

router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      title,
      category = 'General',
      amount = 0,
      vendor = null,
      payment = 'cash',
      notes = null,
      status = 'paid',
      expenseDate = null,
    } = req.body

    if (!title) {
      return res.status(400).json({ message: 'Title is required' })
    }

    const result = await query(
      `INSERT INTO expenses
         (title, category, amount, vendor, payment, notes, status, expense_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7, COALESCE($8::date, CURRENT_DATE))
       RETURNING *`,
      [title, category, amount, vendor, payment, notes, status, expenseDate],
    )
    res.status(201).json({ expense: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to create expense' })
  }
})

export default router
