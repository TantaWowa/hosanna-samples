/* eslint-disable no-undef */

export default {
  moduleFileExtensions: ['ts', 'tsx', 'js'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  globals: {
    'ts-jest': {
      tsConfig: 'tsconfig.json',
    },
  },
  testMatch: ['**/?(*.)+(spec|test).(ts|js)?(x)'],
  setupFiles: ['<rootDir>/__test__/jest.polyfills.ts'],
  clearMocks: true,
  moduleNameMapper: {
    '^@hs-platform/PlatformAppInitializer$': '<rootDir>/src/hosanna-ui/targets/web/app/AppInitializer.web.ts',
    '^@hs-platform/PlatformTaskAppInitializer$': '<rootDir>/src/hosanna-ui/targets/web/app/TaskAppInitializer.web.ts',
    '^dashjs$': '<rootDir>/__test__/dash_mock.ts',
    '^@hs-generated-async/(.*)$': '<rootDir>/src-generated/async/$1',
    '^@hs-generated/(.*)$': '<rootDir>/src-generated/types/$1',
    '^@hs-src/(.*)$': '<rootDir>/src/$1',
  },
};
