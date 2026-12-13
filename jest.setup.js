import '@testing-library/jest-dom'
import crypto from 'crypto'

// Polyfill setImmediate for Node.js environments (required by Pino logger)
if (typeof global.setImmediate === 'undefined') {
  global.setImmediate = (callback, ...args) => setTimeout(callback, 0, ...args)
  global.clearImmediate = (id) => clearTimeout(id)
}

// Mock environment variables for tests
process.env.DATABASE_URL = 'postgresql://localhost:5498/chegou_test'
process.env.JWT_SECRET = 'test-secret-key-64-chars-long-test-secret-key-64-chars'
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-64-chars-test-refresh-secret-64-chars'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'

// Mock nanoid to return random strings for testing
jest.mock('nanoid', () => {
  return {
    nanoid: (length = 21) => {
      const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
      let result = ''
      const randomBytes = crypto.randomBytes(length)
      for (let i = 0; i < length; i++) {
        result += chars[randomBytes[i] % chars.length]
      }
      return result
    },
  }
})

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    }
  },
  usePathname() {
    return '/'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

// Mock next/headers
jest.mock('next/headers', () => ({
  headers() {
    return {
      get: jest.fn(),
    }
  },
  cookies() {
    return {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
    }
  },
}))
