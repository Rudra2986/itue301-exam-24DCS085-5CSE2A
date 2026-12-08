import jwt from 'jsonwebtoken';

export default function authGuard(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '');
  try {
    const { id, role } = jwt.verify(match?.[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id, role };
  } catch {
    return res.status(401).json({ success: false, message: 'Missing, invalid or expired session.' });
  }
  next();
}
