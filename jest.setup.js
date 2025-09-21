// Jest setup file for global test configuration

// Set test timeout
jest.setTimeout(10000);

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.KEY = 'test-secret-key';

// Global test utilities
global.testUtils = {
  // Helper function to create valid test data
  createValidPostData: () => ({
    name: 'testuser'
  }),
  
  // Helper function to create invalid test data
  createInvalidPostData: (type) => {
    switch (type) {
      case 'empty':
        return { name: '' };
      case 'too-long':
        return { name: '12345678901' }; // 11 characters
      case 'not-string':
        return { name: 123 };
      case 'missing':
        return {};
      default:
        return {};
    }
  }
};

// Console suppression for cleaner test output
const originalConsole = console;

beforeAll(() => {
  // Suppress console.log during tests unless explicitly needed
  global.console = {
    ...originalConsole,
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
});

afterAll(() => {
  // Restore console after tests
  global.console = originalConsole;
});

// Global cleanup
afterEach(() => {
  // Clean up any global state between tests
  jest.clearAllTimers();
});
