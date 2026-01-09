import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  verbose: true,
  coverageDirectory: 'coverage',
  collectCoverage: true,
  testPathIgnorePatterns: ['/node_modules/'],
  transform: {
    '^.+\\.ts?$': 'ts-jest'
  },
  testMatch: ['<rootDir>/src/**/test/*.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/test/*.ts?(x)', '!**/node_modules/**'],
  coverageThreshold: {
    global: {
      branches: 1,
      functions: 1,
      lines: 1,
      statements: 1
    }
  },
  coverageReporters: ['text-summary', 'lcov'],
  moduleNameMapper: {
    '@auth/(.*)': ['<rootDir>/src/feature/auth/$1'],
    '@user/(.*)': ['<rootDir>/src/feature/user/$1'],
    '@post/(.*)': ['<rootDir>/src/feature/post/$1'],
    '@reaction/(.*)': ['<rootDir>/src/feature/reactions/$1'],
    '@comment/(.*)': ['<rootDir>/src/feature/comments/$1'],
    '@follower/(.*)': ['<rootDir>/src/feature/followers/$1'],
    '@notification/(.*)': ['<rootDir>/src/feature/notifications/$1'],
    '@image/(.*)': ['<rootDir>/src/feature/images/$1'],
    '@chat/(.*)': ['<rootDir>/src/feature/chat/$1'],
    '@globals/(.*)': ['<rootDir>/src/shared/globals/$1'],
    '@services/(.*)': ['<rootDir>/src/shared/services/$1'],
    '@socket/(.*)': ['<rootDir>/src/shared/sockets/$1'],
    '@workers/(.*)': ['<rootDir>/src/shared/workers/$1'],
    '@root/(.*)': ['<rootDir>/src/$1'],
  }
};

export default config;
