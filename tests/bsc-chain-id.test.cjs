"use strict";
// Regression tests execute the exact TypeScript method body from WBGL.ts.
// No live RPC, keys, dependencies or network is required.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { stripTypeScriptTypes } = require("node:module");

const file = path.join(__dirname, "..", "src", "bridge", "WBGL.ts");
const source = fs.readFileSync(file, "utf8");
const re = /private isChainBsc\(chainId: string \| number\): boolean \{([\s\S]*?)\r?\n  \}/g;
const matches = [...source.matchAll(re)];
assert.equal(matches.length, 1, "Expected precisely one production isChainBsc method");
const methodText = "function isChainBsc(chainId: string | number): boolean {" + matches[0][1] + "\n}";
const executable = stripTypeScriptTypes(methodText, { mode: "strip" });
const isChainBsc = new Function('"use strict"; return (' + executable + ');')();

// Exercise the production token-selector method too, using fake addresses.
// This checks the incorrect contract choice that downstream transfer would use.
const addressMethod = [...source.matchAll(/private _getWBGLTokenAddress\(\): string \{([\s\S]*?)\r?\n  \}/g)];
assert.equal(addressMethod.length, 1, "Expected one production token-address selector");
const selectToken = new Function(
  "WBGL_CONTRACT_ADDRESS_BNB", "WBGL_CONTRACT_ADDRESS_ETH",
  "return function() {" + addressMethod[0][1] + "\n};"
)("BSC_WBGL_ADDRESS", "ETH_WBGL_ADDRESS");

test("numeric BSC mainnet routes to the BSC token address", () => {
  assert.equal(selectToken.call({ chainId: 56, isChainBsc }), "BSC_WBGL_ADDRESS");
});
test("Ethereum numeric and hexadecimal IDs route to the Ethereum address", () => {
  for (const chainId of [1, "0x1"]) {
    assert.equal(selectToken.call({ chainId, isChainBsc }), "ETH_WBGL_ADDRESS");
  }
});

test("BSC mainnet numeric ID 56 is recognized", () => {
  assert.equal(isChainBsc(56), true);
});
test("BSC testnet numeric ID 97 is recognized", () => {
  assert.equal(isChainBsc(97), true);
});
test("BSC hexadecimal string IDs stay supported", () => {
  for (const id of ["0x38", "0x61", "0X38", "0X61"]) assert.equal(isChainBsc(id), true, id);
});
test("BSC decimal string IDs are recognized", () => {
  for (const id of ["56", "97", " 56 "]) assert.equal(isChainBsc(id), true, id);
});
test("Ethereum and unrelated chain IDs are not BSC", () => {
  for (const id of [1, "1", "0x1", "0x5", 11155111, 8453, "0x2105", 10, 42161]) {
    assert.equal(isChainBsc(id), false, String(id));
  }
});
test("invalid, fractional and noninteger strings are not BSC", () => {
  for (const id of ["", "  ", "not a chain", "0x", "56garbage", "5.6e1", "56.0", NaN, Infinity, 56.5, null]) {
    assert.equal(isChainBsc(id), false, String(id));
  }
});
