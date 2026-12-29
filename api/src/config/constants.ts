import dotenv from 'dotenv';
dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const requiredInProduction = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DATABASE_URL', 'PROGRAM_ID'] as const;

if (isProd) {
  const missing = requiredInProduction.filter((name) => {
    const value = (process.env[name] || '').trim();
    return !value || value.toLowerCase().includes('replace') || value === 'change-me';
  });
  if (missing.length > 0) {
    throw new Error(`Missing or placeholder production configuration: ${missing.join(', ')}`);
  }
  const jwtSecret = process.env.JWT_SECRET || '';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || '';
  if (jwtSecret.length < 32 || refreshSecret.length < 32) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must each be at least 32 characters in production');
  }
  if (jwtSecret === refreshSecret) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different values');
  }
}

export const config = {
  // Server
  nodeEnv,
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || '127.0.0.1',
  trustProxy: process.env.TRUST_PROXY === 'true',
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3001',
  enableDemoToken: !isProd && process.env.ENABLE_DEMO_TOKEN === 'true',

  // Solana
  cluster: process.env.SOLANA_CLUSTER || 'devnet',
  rpcEndpoint: process.env.SOLANA_RPC_ENDPOINT || 'https://api.devnet.solana.com',
  programId: process.env.PROGRAM_ID || '',

  // Database
  databaseUrl: process.env.DATABASE_URL || '',

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // JWT
  jwtSecret: process.env.JWT_SECRET || '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // SIWS
  siwsDomain: process.env.SIWS_DOMAIN || 'localhost',
  siwsStatement: process.env.SIWS_STATEMENT || 'Sign in to LegacyVault',

  // External APIs
  heliusApiKey: process.env.HELIUS_API_KEY,
  birdeyeApiKey: process.env.BIRDEYE_API_KEY,

  // Rate Limiting
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '60000', 10),

  // CORS
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

  // Misc
  isDev: nodeEnv === 'development',
  isProd,
} as const;

// Warn for missing recommended env vars outside production.
if (!isProd) {
  for (const envVar of requiredInProduction) {
    if (!process.env[envVar]) {
      console.warn(`⚠️ Missing recommended environment variable: ${envVar}`);
    }
  }
}
