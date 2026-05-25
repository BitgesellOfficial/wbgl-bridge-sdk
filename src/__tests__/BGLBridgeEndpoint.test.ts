import { BGL, ChainNames, ChaindIds } from '../'

type BGLHarness = {
  _post: jest.Mock
  _submitToBridge: (receivingAddress: string, chainName: string) => Promise<unknown>
}

const baseConfig = {
  evmPrivateKey: '0x0000000000000000000000000000000000000000000000000000000000000001',
  provider: {},
  chainName: ChainNames.BNBSmartChain,
  chainId: ChaindIds.BNBSmartChain,
  bglPrivateKeyOrSeed: 'test-seed'
}

const createBGL = (bridgeEndpoint: string): BGLHarness => new BGL({
  ...baseConfig,
  bridgeEndpoint
} as never) as unknown as BGLHarness

describe('BGL bridge endpoint construction', () => {
  it('does not add a double slash when bridgeEndpoint has a trailing slash', async () => {
    const bgl = createBGL('https://bglswap.com/app/')

    const post = jest.spyOn(bgl, '_post').mockResolvedValue({
      status: 'ok',
      id: '1',
      bglAddress: 'bgl-address',
      balance: '1',
      feePercentage: '1%'
    })

    await bgl._submitToBridge('0x0000000000000000000000000000000000000001', ChainNames.BNBSmartChain)

    expect(post).toHaveBeenCalledWith(
      'https://bglswap.com/app/submit/bgl',
      { 'Content-Type': 'application/json' },
      {
        address: '0x0000000000000000000000000000000000000001',
        chain: ChainNames.BNBSmartChain
      }
    )
  })

  it('keeps bridgeEndpoint without a trailing slash valid', async () => {
    const bgl = createBGL('https://bglswap.com/app')

    const post = jest.spyOn(bgl, '_post').mockResolvedValue({
      status: 'ok',
      id: '1',
      bglAddress: 'bgl-address',
      balance: '1',
      feePercentage: '1%'
    })

    await bgl._submitToBridge('0x0000000000000000000000000000000000000001', ChainNames.BNBSmartChain)

    expect(post).toHaveBeenCalledWith(
      'https://bglswap.com/app/submit/bgl',
      { 'Content-Type': 'application/json' },
      {
        address: '0x0000000000000000000000000000000000000001',
        chain: ChainNames.BNBSmartChain
      }
    )
  })
})
