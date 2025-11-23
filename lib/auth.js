import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findOne } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

export function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, nivel_permissao: user.nivel_permissao },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function authenticateRequest(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return null;
  }

  // Buscar usuário do banco para garantir que ainda existe
  const user = await findOne('usuarios', { _id: decoded.id });

  if (!user) {
    return null;
  }

  return {
    id: user._id,
    nome: user.nome,
    email: user.email,
    nivel_permissao: user.nivel_permissao
  };
}

export function checkPermission(user, requiredLevel) {
  const levels = { operador: 1, gestor: 2, administrador: 3 };
  const userLevel = levels[user.nivel_permissao] || 0;
  const required = levels[requiredLevel] || 0;
  return userLevel >= required;
}
