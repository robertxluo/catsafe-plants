import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function expectSquarePng(image: Buffer, size: number) {
  expect(image.toString('ascii', 1, 4)).toBe('PNG');
  expect(image.readUInt32BE(16)).toBe(size);
  expect(image.readUInt32BE(20)).toBe(size);
}

describe('Cat Scout icons', () => {
  it.each([
    ['apple-icon.png', 180],
    ['icon-192.png', 192],
    ['icon-512.png', 512],
  ] as const)('packages %s at its intended size', (file, size) => {
    expectSquarePng(readFileSync(`public/${file}`), size);
  });

  it('includes small tab icons alongside the 48px favicon', () => {
    const ico = readFileSync('public/favicon.ico');
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);
    const sizes = [];
    // ICO files have a six-byte header followed by a 16-byte entry per image.
    for (let i = 0; i < count; i++) {
      const entry = 6 + i * 16;
      const length = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      expect(ico[entry + 1]).toBe(ico[entry]);
      expect(offset + length).toBeLessThanOrEqual(ico.length);
      expectSquarePng(ico.subarray(offset, offset + length), ico[entry]);
      sizes.push(ico[entry]);
    }
    expect(sizes).toEqual(expect.arrayContaining([16, 32, 48]));
  });
});
