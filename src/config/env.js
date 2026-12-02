const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'JWT_SECRET', 'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_ENDPOINT'];

for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
}

/**
 * @param {string|undefined} value
 * @param {string} fallback
 * @returns {string|number} A time span string, or seconds
 */
function parseExpiresIn(value, fallback) {
  const raw = (value || '').trim();
  if (!raw) return fallback;
  if (/^\d+$/.test(raw)) {
    const seconds = Number(raw);
    if (seconds <= 0) throw new Error('JWT_EXPIRES_IN must be greater than 0');
    return seconds;
  }
  if (!/^\d+\s*(ms|s|m|h|d|w|y)$/i.test(raw) && !/^\d+\s*(seconds?|minutes?|hours?|days?|weeks?|years?)$/i.test(raw)) {
    throw new Error('JWT_EXPIRES_IN must look like "7d", "12h", "30m", or a number of seconds');
  }
  return raw;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || ''
  },
  jwtSecret: process.env.JWT_SECRET,
  // Access token lifetime: a time span such as "7d" or "12h", or plain seconds.
  // jsonwebtoken reads a unitless *string* as milliseconds, so digits-only
  // values are converted to a number (seconds) here.
  jwtExpiresIn: parseExpiresIn(process.env.JWT_EXPIRES_IN, '7d'),
  r2: {
    accountId: process.env.R2_ACCOUNT_ID,
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucketName: process.env.R2_BUCKET_NAME,
    endpoint: process.env.R2_ENDPOINT
  },
  maxImageSize: Number(process.env.MAX_IMAGE_SIZE || 5 * 1024 * 1024),
  maxMaterialSize: Number(process.env.MAX_MATERIAL_SIZE || 25 * 1024 * 1024),
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 2525),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM
  },
  appBaseUrl: process.env.APP_BASE_URL || 'http://localhost:3000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  premiumPrice: Number(process.env.PREMIUM_PRICE || 300000),
  premiumDurationDays: Number(process.env.PREMIUM_DURATION_DAYS || 365),
  midtrans: {
    signatureSecretKey: process.env.MIDTRANS_SIGNATURE_SECRET_KEY || '',
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true'
  }
};

module.exports = { env };
