import * as jwt from 'jsonwebtoken';

export function generateInstitutionJwt(payload: object): string {
  const secret = process.env.JWT_SECRET || 'default_jwt_secret';
  return jwt.sign(payload, secret, { expiresIn: '1d' });
}
