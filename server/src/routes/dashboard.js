import { Router } from 'express'
import { query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/summary', requireAuth, async (req, res) => {
  try {
    const period = req.query.period === 'month' ? 'month' : 'day'
    const day = String(req.query.day || new Date().toISOString().slice(0, 10))
    const month = String(
      req.query.month || new Date().toISOString().slice(0, 7),
    )

    const categories = await query(`SELECT COUNT(*)::int AS count FROM categories`)
    const inStock = await query(
      `SELECT COUNT(*)::int AS count FROM products WHERE stock > 0`,
    )

    const salesFilter =
      period === 'day'
        ? `sold_at::date = $1::date`
        : `to_char(sold_at, 'YYYY-MM') = $1`
    const salesParam = period === 'day' ? day : month

    const sales = await query(
      `SELECT COALESCE(SUM(total),0)::float AS total,
              COUNT(*)::int AS invoices
       FROM sales
       WHERE status <> 'cancelled' AND ${salesFilter}`,
      [salesParam],
    )

    const expenseFilter =
      period === 'day'
        ? `expense_date = $1::date`
        : `to_char(expense_date, 'YYYY-MM') = $1`
    const expenses = await query(
      `SELECT COALESCE(SUM(amount),0)::float AS total,
              COUNT(*)::int AS entries
       FROM expenses
       WHERE ${expenseFilter}`,
      [salesParam],
    )

    res.json({
      categories: categories.rows[0].count,
      inStockItems: inStock.rows[0].count,
      salesTotal: sales.rows[0].total,
      salesInvoices: sales.rows[0].invoices,
      expenseTotal: expenses.rows[0].total,
      expenseEntries: expenses.rows[0].entries,
      period,
      day,
      month,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load dashboard summary' })
  }
})

export default router
