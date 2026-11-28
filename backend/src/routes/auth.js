import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const credentials = z.object({
  email: z.string().email().max(150),
  password: z.string().min(8).max(100)
});
router.post('/register', async (req, res, next) => {
  try {
    const data = credentials.extend({ fullName: z.string().trim().min(2).max(100) }).parse(req.body);
    const candidateRole = await query("SELECT role_id FROM roles WHERE role_name='Candidate'");
    if (!candidateRole.rowCount) return res.status(500).json({ message: 'Candidate role is not configured.' });
    const hash = await bcrypt.hash(data.password, 12);
    const created = await query(
      `INSERT INTO users(full_name,email,password_hash,role_id)
       VALUES($1,$2,$3,$4) RETURNING user_id,full_name,email`,
      [data.fullName, data.email.toLowerCase(), hash, candidateRole.rows[0].role_id]
    );
    await query('INSERT INTO candidate_profiles(user_id) VALUES($1)', [created.rows[0].user_id]);
    res.status(201).json({ user: { ...created.rows[0], role_name: 'Candidate' } });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const data = credentials.parse(req.body);
    const result = await query(
      `SELECT u.user_id,u.full_name,u.email,u.password_hash,r.role_name
       FROM users u JOIN roles r ON r.role_id=u.role_id
       WHERE lower(u.email)=lower($1) AND u.is_active=true`, [data.email]
    );
    if (!result.rowCount || !(await bcrypt.compare(data.password, result.rows[0].password_hash)))
      return res.status(401).json({ message: 'Invalid email or password.' });
    const user = result.rows[0];
    const token = jwt.sign({ sub: user.user_id, role: user.role_name }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    res.json({ token, user: { id: user.user_id, name: user.full_name, email: user.email, role: user.role_name } });
  } catch (e) { next(e); }
});
router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));
export default router;
