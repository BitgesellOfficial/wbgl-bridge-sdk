import fs from 'fs'
import path from 'path'

describe('secret handling examples', () => {
  it('does not print EVM private keys in tests or documentation', () => {
    const repoRoot = path.resolve(__dirname, '..', '..')
    const filesToCheck = [
      'README.md',
      path.join('src', '__tests__', 'WBGL.test.ts')
    ]

    for (const file of filesToCheck) {
      const source = fs.readFileSync(path.join(repoRoot, file), 'utf8')
      expect(source).not.toMatch(/console\.log\([^)]*EVM_PRIVATE_KEY/i)
      expect(source).not.toMatch(/console\.log\([^)]*evmPrivateKey/i)
    }
  })
})
