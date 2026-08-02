import assert from 'node:assert/strict';
import test from 'node:test';
import { contractsVersion } from '@medica/contracts';

test('contracts package runtime import resolves', () => {
  assert.equal(contractsVersion, '0.1.0');
});
