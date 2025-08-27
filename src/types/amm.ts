import { PublicKey } from '@solana/web3.js';
import BN from 'bn.js';

export interface PoolConfig {
  seed: BN;
  authority: PublicKey | null;
  mintX: PublicKey;
  mintY: PublicKey;
  fee: number;
  locked: boolean;
  configBump: number;
  lpBump: number;
}

export interface TokenInfo {
  mint: PublicKey;
  decimals: number;
  symbol: string;
  name: string;
}

export interface PoolState {
  config: PublicKey;
  lpMint: PublicKey;
  vaultX: PublicKey;
  vaultY: PublicKey;
  reserveX: number;
  reserveY: number;
  lpSupply: number;
}