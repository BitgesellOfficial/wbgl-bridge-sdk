import * as matchers from 'jest-extended';

import { IBridgeHealth, WBGLBridgeSDK } from '../bridge';
import { IBridgeConfig } from '../types';

import { BGL, ChainNames, ChaindIds, WBGL } from '../';
import { ethers } from 'ethers';
import fetch from 'node-fetch';

expect.extend(matchers);
jest.mock('node-fetch');

const mockedFetch = fetch as jest.MockedFunction<typeof fetch>;
const bridgeEndpoint = 'https://bglswap.com/app/';
const dummyEvmPrivateKey =
  '0x0123456789012345678901234567890123456789012345678901234567890123';
const dummyBglPrivateKeyOrSeed = 'dummy-bgl-private-key';

function mockJsonResponse(body: unknown) {
  return {
    json: jest.fn().mockResolvedValue(body),
  } as never;
}

describe('WBGLBridgeSDK base class tests on Ethereum', () => {
  let wBGLBridgeSDK: WBGLBridgeSDK;
  let provider:
    | ethers.providers.JsonRpcProvider
    | ethers.providers.Web3Provider;

  beforeEach(() => {
    mockedFetch.mockImplementation((url) => {
      switch (url) {
        case bridgeEndpoint:
          return Promise.resolve(mockJsonResponse({ status: 'ok' }));
        case `${bridgeEndpoint}balance/bgl`:
          return Promise.resolve(mockJsonResponse(12.5));
        case `${bridgeEndpoint}balance/bnb`:
          return Promise.resolve(mockJsonResponse(21.5));
        case `${bridgeEndpoint}balance/eth`:
          return Promise.resolve(mockJsonResponse(32.5));
        case `${bridgeEndpoint}balance/op`:
          return Promise.resolve(mockJsonResponse(43.5));
        case `${bridgeEndpoint}balance/arb`:
          return Promise.resolve(mockJsonResponse(54.5));
        case `${bridgeEndpoint}/contracts`:
          return Promise.resolve(
            mockJsonResponse({
              bsc: '0x2ba64efb7a4ec8983e22a49c81fa216ac33f383a',
              eth: '0x2ba64efb7a4ec8983e22a49c81fa216ac33f383a',
            }),
          );
        default:
          throw new Error(`Unexpected bridge request: ${url}`);
      }
    });
  });

  beforeAll(() => {
    const bscNodeRPC = 'https://rpc.ankr.com/bsc';
    // const MNEMONIC = process.env.MNEMONIC

    provider = new ethers.providers.JsonRpcProvider(bscNodeRPC);

    const config: IBridgeConfig = {
      evmPrivateKey: dummyEvmPrivateKey, // Arbitrum, BNB chain, Ethereum privateKey etc
      provider: provider,
      chainName: ChainNames.Ethereum,
      chainId: ChaindIds.Ethereum,
      bridgeEndpoint,
      bglPrivateKeyOrSeed: dummyBglPrivateKeyOrSeed,
    };

    wBGLBridgeSDK = new WBGLBridgeSDK(config);
  });

  it('should initiate WBGLBridgeSDK and internal classes correctly', () => {
    expect(wBGLBridgeSDK.bgl).toBeInstanceOf(BGL);
    expect(wBGLBridgeSDK.wbgl).toBeInstanceOf(WBGL);
  });

  it('should get Bridge Health status', async () => {
    const bridgeHealth =
      (await wBGLBridgeSDK.getBridgeHealth()) as IBridgeHealth;

    const { status } = bridgeHealth;
    expect(status).not.toBe(null);
  });

  it('should getBalanceBGL in BGL of the Bridge', async () => {
    const balanceBGL = await wBGLBridgeSDK.getBalanceBGL();
    expect(balanceBGL).toBeDefined();
    expect(balanceBGL).toBeNumber();
  });

  it('should token balance in WBGL  on BNBChain', async () => {
    const wbglBalance = await wBGLBridgeSDK.getBalanceBNBChain();
    expect(wbglBalance).toBeDefined();
    expect(wbglBalance).toBeNumber();
  });

  it('should getBalanceBGL in WBGL on Ethereum network', async () => {
    const wbglBalance = await wBGLBridgeSDK.getBalanceEthereum();
    expect(wbglBalance).toBeDefined();
    expect(wbglBalance).toBeNumber();
  });

  it('should getBalanceBGL in WBGL on Optimism network', async () => {
    const wbglBalance = await wBGLBridgeSDK.getBalanceOptimismChain();
    expect(wbglBalance).toBeDefined();
    expect(wbglBalance).toBeNumber();
  });

  it('should getBalanceBGL in WBGL on Ethereum network', async () => {
    const wbglBalance = await wBGLBridgeSDK.getBalanceArbitrumChain();
    expect(wbglBalance).toBeDefined();
    expect(wbglBalance).toBeNumber();
  });

  it('should getContracts address of WBGL contract on BSC and Ethereum Mainnet', async () => {
    const contracts = await wBGLBridgeSDK.getContracts();

    const { bsc, eth } = contracts;

    expect(bsc).toBe('0x2ba64efb7a4ec8983e22a49c81fa216ac33f383a');
    expect(eth).toBe('0x2ba64efb7a4ec8983e22a49c81fa216ac33f383a');

    // NB: Both WBGL contracts are deployed to same address on the bsc + ethereum, unless this changes in future
    expect(bsc).toEqual(eth);
  });
});
