import { Router } from 'express'
import { pool, query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, async (_req, res) => {
  try {
    const sales = await query(
      `SELECT * FROM sales ORDER BY sold_at DESC LIMIT 200`,
    )
    const items = await query(
      `SELECT * FROM sale_items WHERE sale_id = ANY($1::int[])`,
      [sales.rows.map((s) => s.id)],
    )
    const bySale = new Map()
    for (const item of items.rows) {
      const list = bySale.get(item.sale_id) || []
      list.push(item)
      bySale.set(item.sale_id, list)
    }
    res.json({
      sales: sales.rows.map((s) => ({
        ...s,
        items: bySale.get(s.id) || [],
      })),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load sales' })
  }
})

router.post('/', requireAuth, async (req, res) => {
  const client = await pool.connect()
  try {
    const {
      customerId = null,
      customerName,
      items = [],
      subtotal = 0,
      tax = 0,
      discount = 0,
      total = 0,
      paidAmount = 0,
      payment = 'cash',
      status = 'completed',
    } = req.body

    if (!customerName || !items.length) {
      return res.status(400).json({ message: 'Customer and items are required' })
    }

    await client.query('BEGIN')
    const invoiceNo = `INV-${Date.now().toString().slice(-8)}`
    const remaining = Math.max(0, Number(total) - Number(paidAmount))

    const saleResult = await client.query(
      `INSERT INTO sales
         (invoice_no, customer_id, customer_name, subtotal, tax, discount, total,
          paid_amount, remaining, payment, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        invoiceNo,
        customerId,
        customerName,
        subtotal,
        tax,
        discount,
        total,
        paidAmount,
        remaining,
        payment,
        status,
      ],
    )
    const sale = saleResult.rows[0]

    for (const item of items) {
      await client.query(
        `INSERT INTO sale_items
           (sale_id, product_id, product_name, qty, unit_price, line_total)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          sale.id,
          item.productId ?? null,
          item.name,
          item.qty,
          item.price,
          item.qty * item.price,
        ],
      )
      if (item.productId) {
        await client.query(
          `UPDATE products
           SET stock = GREATEST(0, stock - $1), updated_at = NOW()
           WHERE id = $2`,
          [item.qty, item.productId],
        )
      }
    }

    await client.query('COMMIT')
    res.status(201).json({ sale })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Failed to create sale' })
  } finally {
    client.release()
  }
})

export default router
