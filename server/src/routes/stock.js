import { Router } from 'express'
import { pool } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/ins', requireAuth, async (_req, res) => {
  try {
    const { query } = await import('../db/pool.js')
    const receipts = await query(
      `SELECT * FROM stock_ins ORDER BY received_at DESC LIMIT 200`,
    )
    const items = await query(
      `SELECT * FROM stock_in_items WHERE stock_in_id = ANY($1::int[])`,
      [receipts.rows.map((r) => r.id)],
    )
    const byReceipt = new Map()
    for (const item of items.rows) {
      const list = byReceipt.get(item.stock_in_id) || []
      list.push(item)
      byReceipt.set(item.stock_in_id, list)
    }
    res.json({
      receipts: receipts.rows.map((r) => ({
        ...r,
        items: byReceipt.get(r.id) || [],
      })),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load stock ins' })
  }
})

router.post('/ins', requireAuth, async (req, res) => {
  const client = await pool.connect()
  try {
    const {
      supplierId = null,
      supplierName,
      items = [],
      paidAmount = 0,
      handledBy = 'Admin',
    } = req.body

    if (!supplierName || !items.length) {
      return res.status(400).json({ message: 'Supplier and items are required' })
    }

    await client.query('BEGIN')
    const totalCost = items.reduce(
      (s, i) => s + Number(i.buyingPrice || 0) * Number(i.qty || 0),
      0,
    )
    const remaining = Math.max(0, totalCost - Number(paidAmount))
    const receiptNo = `SI-${Date.now().toString().slice(-8)}`

    const receiptResult = await client.query(
      `INSERT INTO stock_ins
         (receipt_no, supplier_id, supplier_name, total_cost, paid_amount, remaining, handled_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        receiptNo,
        supplierId,
        supplierName,
        totalCost,
        paidAmount,
        remaining,
        handledBy,
      ],
    )
    const receipt = receiptResult.rows[0]

    for (const item of items) {
      await client.query(
        `INSERT INTO stock_in_items
           (stock_in_id, product_id, product_name, sku, qty, unit, buying_price, selling_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          receipt.id,
          item.productId ?? null,
          item.productName,
          item.sku ?? null,
          item.qty,
          item.unit ?? 'pcs',
          item.buyingPrice ?? 0,
          item.sellingPrice ?? 0,
        ],
      )
      if (item.productId) {
        await client.query(
          `UPDATE products
           SET stock = stock + $1,
               cost = COALESCE($2, cost),
               price = COALESCE($3, price),
               updated_at = NOW()
           WHERE id = $4`,
          [
            item.qty,
            item.buyingPrice ?? null,
            item.sellingPrice ?? null,
            item.productId,
          ],
        )
      }
    }

    await client.query('COMMIT')
    res.status(201).json({ receipt })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Failed to create stock in' })
  } finally {
    client.release()
  }
})

export default router
