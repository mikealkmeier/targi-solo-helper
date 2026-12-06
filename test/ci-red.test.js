import { expect, test } from 'vitest';

// Deliberately red, to show the CI job fails (#21). Removed again in the next commit.
test('CI fails on a red test', () => {
  expect(1).toBe(2);
});
