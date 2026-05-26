import { Transaction } from '../bridge/Transaction';

jest.mock('@naftalimurgor/jsbgl', () => ({
  asyncInit: jest.fn().mockResolvedValue(undefined),
}));

describe('Transaction factory', () => {
  const originalTransaction = globalThis.Transaction;

  afterEach(() => {
    globalThis.Transaction = originalTransaction;
  });

  it('returns a transaction object every time it is called', () => {
    let transactionId = 0;

    globalThis.Transaction = class {
      public readonly id = ++transactionId;
    } as typeof globalThis.Transaction;

    const firstTxObject = Transaction.makeTxObject();
    const secondTxObject = Transaction.makeTxObject();

    expect(firstTxObject).toBeDefined();
    expect(secondTxObject).toBeDefined();
    expect(secondTxObject).not.toBe(firstTxObject);
  });
});
