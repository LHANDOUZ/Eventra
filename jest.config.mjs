export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/.jest-build'],
  testMatch: ['**/*.spec.js', '**/*.e2e-spec.js'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {},
};
