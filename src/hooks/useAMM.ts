import { useMemo } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { PublicKey } from '@solana/web3.js';
import { AMM_PROGRAM_ID, COMMITMENT, PREFLIGHT_COMMITMENT } from '../utils/constants';
import AmmIDL from '../idl/amm.json';

export const useAMM = () => {
  const { connection } = useConnection();
  const wallet = useWallet();

  const provider = useMemo(() => {
    if (!wallet.publicKey) return null;
    
    return new AnchorProvider(
      connection,
      wallet as any, // Cast wallet properly
      {
        commitment: COMMITMENT,
        preflightCommitment: PREFLIGHT_COMMITMENT,
      }
    );
  }, [connection, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    return new Program(AmmIDL as any, provider); // Remove AMM_PROGRAM_ID from here
  }, [provider]);

  const derivePDAs = (mintX: PublicKey, mintY: PublicKey, seed: number) => {
    const seedBuffer = Buffer.alloc(8);
    seedBuffer.writeBigUInt64LE(BigInt(seed), 0);

    const [config] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('config'),
        mintX.toBuffer(),
        mintY.toBuffer(),
        seedBuffer,
      ],
      AMM_PROGRAM_ID
    );

    const [lpMint] = PublicKey.findProgramAddressSync(
      [Buffer.from('lp'), config.toBuffer()],
      AMM_PROGRAM_ID
    );

    return { config, lpMint };
  };

  return {
    program,
    provider,
    connected: !!wallet.publicKey,
    publicKey: wallet.publicKey,
    derivePDAs,
  };
};