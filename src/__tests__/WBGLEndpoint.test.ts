import fetch from 'node-fetch';
import { ethers } from 'ethers';

import { ChaindIds, ChainNames } from '../chains';
import { WBGL } from '../bridge/WBGL';

jest.mock('node-fetch', () => jest.fn());

const mockedFetch = fetch as unknown as jest.Mock;

describe('WBGL bridge endpoint configuration', () => {
  beforeEach(() => {
    mockedFetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        address: '0x0000000000000000000000000000000000000001',
      }),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ['https://bridge.example.test/app/'],
    ['https://bridge.example.test/app'],
  ])('submits WBGL swaps to the configured bridge endpoint %s', async (bridgeEndpoint) => {
    const wbgl = new WBGL({
      evmPrivateKey: `0x${'1'.repeat(64)}`,
      provider: new ethers.providers.JsonRpcProvider(),
      chainName: ChainNames.BNBSmartChain,
      chainId: ChaindIds.BNBSmartChain,
      bridgeEndpoint,
      bglPrivateKeyOrSeed: 'unused-for-wbgl',
    });

    jest
      .spyOn(
        wbgl as unknown as { _sendWbgl: () => Promise<unknown> },
        '_sendWbgl',
      )
      .mockResolvedValue({
        transactionHash: '0xabc',
        wbglBalance: '10',
        balance: '1',
      });

    await wbgl.swapWBGLforBGL({
      bglAddress: 'bgl1qh3tsz3a7l3m49xaq4xcdx8aefthchuqagmspcn',
      to: '0x0000000000000000000000000000000000000001',
      wbglAmount: 5,
    });

    expect(mockedFetch).toHaveBeenCalledWith(
      'https://bridge.example.test/app/submit/wbgl',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
