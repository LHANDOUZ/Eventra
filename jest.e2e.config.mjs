import config from './jest.config.mjs';

export default {
  ...config,
  testMatch: ['**/*.e2e-spec.js'],
};
