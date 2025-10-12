import { ethers } from 'ethers';

export function createInstitutionWallet() {
  const wallet:any = ethers.Wallet.createRandom();
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic.phrase,
  };
}
