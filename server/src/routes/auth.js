import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

function signToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  )
}

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase()
    const password = String(req.body.password || '')

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const result = await query(
      `SELECT id, name, email, password_hash, role
       FROM admins WHERE lower(email) = $1 LIMIT 1`,
      [email],
    )
    const admin = result.rows[0]
    if (!admin) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const ok = await bcrypt.compare(password, admin.password_hash)
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signToken(admin)
    return res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Login failed' })
  }
})

router.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, email, role, created_at
       FROM admins WHERE id = $1`,
      [req.admin.id],
    )
    const admin = result.rows[0]
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' })
    }
    return res.json({ admin })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Failed to load profile' })
  }
})

router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '')
    const newPassword = String(req.body.newPassword || '')

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Current and new password are required' })
    }
    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 8 characters' })
    }

    const result = await query(
      `SELECT id, password_hash FROM admins WHERE id = $1`,
      [req.admin.id],
    )
    const admin = result.rows[0]
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' })
    }

    const ok = await bcrypt.compare(currentPassword, admin.password_hash)
    if (!ok) {
      return res.status(400).json({ message: 'Current password is incorrect' })
    }

    const hash = await bcrypt.hash(newPassword, 10)
    await query(
      `UPDATE admins
       SET password_hash = $1, updated_at = NOW()
       WHERE id = $2`,
      [hash, admin.id],
    )

    return res.json({ message: 'Password updated successfully' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Failed to change password' })
  }
})

export default router
