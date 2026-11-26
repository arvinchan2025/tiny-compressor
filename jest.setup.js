/**
 * Jest 测试设置文件
 */

import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter() {
    return {
      route: '/',
      pathname: '/',
      query: {},
      asPath: '/',
      push: jest.fn(),
      pop: jest.fn(),
      reload: jest.fn(),
      back: jest.fn(),
      prefetch: jest.fn(),
      beforePopState: jest.fn(),
      events: {
        on: jest.fn(),
        off: jest.fn(),
        emit: jest.fn(),
      },
    }
  },
}))

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return '/'
  },
}))

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: 'div',
    section: 'section',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    p: 'p',
    button: 'button',
    img: 'img',
  },
  AnimatePresence: ({ children }) => children,
}))

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Mock performance
global.performance = {
  now: jest.fn(() => Date.now()),
  mark: jest.fn(),
  measure: jest.fn(),
  getEntriesByType: jest.fn(() => []),
  getEntriesByName: jest.fn(() => []),
  clearMarks: jest.fn(),
  clearMeasures: jest.fn(),
}

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-object-url')
global.URL.revokeObjectURL = jest.fn()

// Mock Blob/File API.
// These stubs preserve the underlying byte content and implement enough of the
// Blob interface (slice, arrayBuffer, text) for tests that read bytes — e.g.
// the R-15 pre-decode header reader. Existing tests that only use size/type
// continue to work.
function toBytes(part) {
  if (part == null) return new Uint8Array(0)
  if (typeof part === 'string') {
    const enc = new TextEncoder()
    return enc.encode(part)
  }
  if (part instanceof Uint8Array) return new Uint8Array(part.buffer, part.byteOffset, part.byteLength)
  if (ArrayBuffer.isView(part)) {
    return new Uint8Array(part.buffer, part.byteOffset, part.byteLength)
  }
  if (part instanceof ArrayBuffer) return new Uint8Array(part)
  // Nested Blob/File
  if (typeof part.arrayBuffer === 'function') return part
  return new Uint8Array(0)
}

class MockBlob {
  constructor(parts = [], options = {}) {
    this._chunks = []
    for (const part of parts) this._chunks.push(part)
    this.type = options.type || ''
    this.size = this._computeSize()
  }

  _computeSize() {
    let total = 0
    for (const c of this._chunks) {
      if (c == null) continue
      if (typeof c === 'string') total += c.length
      else if (typeof c.arrayBuffer === 'function') total += c.size || 0
      else if (typeof c.byteLength === 'number') total += c.byteLength
    }
    return total
  }

  slice(start = 0, end = this.size) {
    const s = Math.max(0, start)
    const e = Math.min(this.size, end)
    const full = this._toByteArray()
    const slice = full.slice(s, e)
    return new MockBlob([slice], { type: this.type })
  }

  arrayBuffer() {
    return Promise.resolve(this._toByteArray().buffer.slice(0))
  }

  text() {
    return Promise.resolve(new TextDecoder().decode(this._toByteArray()))
  }

  stream() {
    throw new Error('Blob.stream is not implemented in the test stub')
  }

  _toByteArray() {
    const parts = []
    for (const c of this._chunks) {
      if (c == null) continue
      if (c instanceof MockBlob) {
        parts.push(c._toByteArray())
      } else if (typeof c === 'string') {
        parts.push(new TextEncoder().encode(c))
      } else if (c instanceof Uint8Array) {
        parts.push(new Uint8Array(c.buffer, c.byteOffset, c.byteLength))
      } else if (ArrayBuffer.isView(c)) {
        parts.push(new Uint8Array(c.buffer, c.byteOffset, c.byteLength))
      } else if (c instanceof ArrayBuffer) {
        parts.push(new Uint8Array(c))
      }
    }
    const total = parts.reduce((n, p) => n + p.length, 0)
    const out = new Uint8Array(total)
    let o = 0
    for (const p of parts) {
      out.set(p, o)
      o += p.length
    }
    return out
  }
}

global.Blob = MockBlob

class MockFile extends MockBlob {
  constructor(parts, filename, options = {}) {
    super(parts, options)
    this.name = filename
    this.lastModified = options.lastModified || Date.now()
  }
}

global.File = MockFile

// Mock fetch
global.fetch = jest.fn()

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}