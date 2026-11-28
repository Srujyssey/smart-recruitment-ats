import jwt from 'jsonwebtoken';
import { query } from '../db.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      `SELECT u.user_id, u.full_name, u.email, r.role_name
       FROM users u JOIN roles r ON r.role_id=u.role_id
       WHERE u.user_id=$1 AND u.is_active=true`, [payload.sub]
    );
    if (!result.rowCount) return res.status(401).json({ message: 'Account is inactive or unavailable.' });
    req.user = result.rows[0];
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
export const allowRoles = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role_name) ? next() : res.status(403).json({ message: 'You do not have permission to perform this action.' });
