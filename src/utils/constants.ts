import { PublicKey } from '@solana/web3.js';

// Your deployed AMM program ID
export const AMM_PROGRAM_ID = new PublicKey('3JUiQaVvV8UUovaGMuCTLawPiFo8z1NNkLnhkZWwDGXk');

// Devnet RPC endpoint
export const DEVNET_RPC = 'https://api.devnet.solana.com';

// Token decimals
export const TOKEN_X_DECIMALS = 6;
export const TOKEN_Y_DECIMALS = 9;
export const LP_TOKEN_DECIMALS = 6;

// Default fee (3% = 300 basis points)
export const DEFAULT_FEE = 300;

// PDA seeds
export const CONFIG_SEED = 'config';
export const LP_SEED = 'lp';

// Transaction confirmation settings
export const COMMITMENT = 'confirmed';
export const PREFLIGHT_COMMITMENT = 'processed';