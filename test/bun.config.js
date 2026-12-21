import plugin from '../src/eslint-plugin-hex-under.js';

export default [
  {
    plugins: {
      'hex-under': plugin,
    },
    rules: {
      'hex-under/binary-under': ['error', { checkBigInt: true, limit: 15 }],
      'hex-under/hex-under': ['error', { checkBigInt: true, limit: 255 }],
      'hex-under/octal-under': ['error', { checkBigInt: true, limit: 511 }],
    },
  },
];
