import { Router } from 'express'
import { query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/categories', requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT c.*,
              (SELECT COUNT(*)::int FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c
       ORDER BY c.name`,
    )
    res.json({ categories: result.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load categories' })
  }
})

router.get('/products', requireAuth, async (_req, res) => {
  try {
    const result = await query(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.name`,
    )
    res.json({ products: result.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to load products' })
  }
})

router.post('/products', requireAuth, async (req, res) => {
  try {
    const {
      name,
      sku,
      brand = '',
      categoryId = null,
      price = 0,
      cost = 0,
      stock = 0,
      unit = 'pcs',
      status = 'active',
      image = null,
    } = req.body

    if (!name || !sku) {
      return res.status(400).json({ message: 'Name and SKU are required' })
    }

    const result = await query(
      `INSERT INTO products
         (name, sku, brand, category_id, price, cost, stock, unit, status, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [name, sku, brand, categoryId, price, cost, stock, unit, status, image],
    )
    res.status(201).json({ product: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to create product' })
  }
})

router.put('/products/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const {
      name,
      sku,
      brand,
      categoryId,
      price,
      cost,
      stock,
      unit,
      status,
      image,
    } = req.body

    const result = await query(
      `UPDATE products SET
         name = COALESCE($1, name),
         sku = COALESCE($2, sku),
         brand = COALESCE($3, brand),
         category_id = COALESCE($4, category_id),
         price = COALESCE($5, price),
         cost = COALESCE($6, cost),
         stock = COALESCE($7, stock),
         unit = COALESCE($8, unit),
         status = COALESCE($9, status),
         image = COALESCE($10, image),
         updated_at = NOW()
       WHERE id = $11
       RETURNING *`,
      [name, sku, brand, categoryId, price, cost, stock, unit, status, image, id],
    )

    if (!result.rows[0]) {
      return res.status(404).json({ message: 'Product not found' })
    }
    res.json({ product: result.rows[0] })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to update product' })
  }
})

export default router
