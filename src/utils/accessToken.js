const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

/**
 * Access tokens (JWT) with a fixed lifetime and sliding renewal.
 *
 * Every token carries `iat` and `exp`. Once less than half of a token's
 * lifetime remains, authenticated requests get a fresh token in the
 * X-Renewed-Token response header (see middlewares/auth.js). An active user
 * therefore never hits expiry; a user idle for the whole lifetime must log in
 * again. Tokens issued before expiry was introduced have no `exp` and are
 * renewed on their next request, which turns them into expiring tokens.
 */

const RENEWED_TOKEN_HEADER = 'X-Renewed-Token';

/** @typedef {{ userId: number, role: 'USER'|'ADMIN', iat?: number, exp?: number }} AccessTokenPayload */

/**
 * @param {{ userId: number, role: 'USER'|'ADMIN' }} claims
 * @returns {string} Signed JWT valid for env.jwtExpiresIn
 */
function signAccessToken({ userId, role }) {
  return jwt.sign({ userId, role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/**
 * True when a verified token should be replaced: it has no expiry (legacy),
 * or less than half of its lifetime is left.
 *
 * @param {AccessTokenPayload} payload - Already verified
 * @param {number} [nowSeconds]
 * @returns {boolean}
 */
function shouldRenew(payload, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof payload.exp !== 'number' || typeof payload.iat !== 'number') return true;
  const lifetime = payload.exp - payload.iat;
  if (lifetime <= 0) return true;
  return payload.exp - nowSeconds < lifetime / 2;
}

module.exports = { RENEWED_TOKEN_HEADER, signAccessToken, shouldRenew };
