module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/?(*.)+(spec|test).ts'
  ],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: {
        target: 'ES2022',
        module: 'commonjs',
        esModuleInterop: true,
        skipLibCheck: true
      }
    }]
  },
  moduleNameMapper: {
    '^@types/(.*)$': '<rootDir>/src/types/$1',
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@entities/(.*)$': '<rootDir>/src/entities/$1',
    '^@stages/(.*)$': '<rootDir>/src/stages/$1',
    '^@queues/(.*)$': '<rootDir>/src/queues/$1',
    '^@resources/(.*)$': '<rootDir>/src/resources/$1',
    '^@preemption/(.*)$': '<rootDir>/src/preemption/$1',
    '^@reprioritization/(.*)$': '<rootDir>/src/reprioritization/$1',
    '^@distributions/(.*)$': '<rootDir>/src/distributions/$1',
    '^@flows/(.*)$': '<rootDir>/src/flows/$1',
    '^@toc/(.*)$': '<rootDir>/src/toc/$1',
    '^@metrics/(.*)$': '<rootDir>/src/metrics/$1',
    '^@validation/(.*)$': '<rootDir>/src/validation/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@io/(.*)$': '<rootDir>/src/io/$1'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
    '!src/**/index.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  coverageReporters: ['text', 'lcov', 'html'],
  verbose: true,
  testTimeout: 30000
};
