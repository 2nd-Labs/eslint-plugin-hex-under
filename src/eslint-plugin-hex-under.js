import binaryUnder from './rules/binary-under.js';
import hexUnderRule from './rules/hex-under.js';
import octalUnder from './rules/octal-under.js';

const plugin = {
  meta: {
    name: 'hex-under',
  },
  rules: {
    'hex-under': hexUnderRule,
    'octal-under': octalUnder,
    'binary-under': binaryUnder,
  },
};

export const configs = {
  recommended: {
    rules: {
      'hex-under/hex-under': ['warn', { limit: 255, checkBigInt: true }],
      'hex-under/octal-under': ['warn', { limit: 511, checkBigInt: true }],
      'hex-under/binary-under': ['warn', { limit: 255, checkBigInt: true }],
    },
  },
  all: {
    rules: {
      'hex-under/hex-under': ['error', { limit: 255, checkBigInt: true }],
      'hex-under/octal-under': ['error', { limit: 511, checkBigInt: true }],
      'hex-under/binary-under': ['error', { limit: 15, checkBigInt: true }],
    },
  },
};

export default plugin;
