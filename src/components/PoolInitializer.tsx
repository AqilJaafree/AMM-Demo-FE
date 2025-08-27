import React, { useState } from 'react';
import { useAMM } from '../hooks/useAMM';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from '@solana/spl-token';
import { DEFAULT_FEE } from '../utils/constants';
import BN from 'bn.js';

const PoolInitializer: React.FC = () => {
  const { program, connected, publicKey, derivePDAs } = useAMM();
  const [tokenXMint, setTokenXMint] = useState('');
  const [tokenYMint, setTokenYMint] = useState('');
  const [loading, setLoading] = useState(false);
  const [poolCreated, setPoolCreated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validatePublicKey = (address: string): boolean => {
    if (!address || address.trim().length === 0) return false;
    try {
      new PublicKey(address.trim());
      return true;
    } catch {
      return false;
    }
  };

  const initializePool = async () => {
    if (!program || !publicKey) {
      setError('Program or wallet not connected');
      return;
    }

    // Clear previous error
    setError(null);

    // Check for empty inputs
    if (!tokenXMint.trim()) {
      setError('Please enter Token X mint address');
      return;
    }

    if (!tokenYMint.trim()) {
      setError('Please enter Token Y mint address');
      return;
    }

    // Validate public key formats
    if (!validatePublicKey(tokenXMint)) {
      setError('Invalid Token X mint address format');
      return;
    }

    if (!validatePublicKey(tokenYMint)) {
      setError('Invalid Token Y mint address format');
      return;
    }

    // Check if mints are the same
    if (tokenXMint.trim() === tokenYMint.trim()) {
      setError('Token X and Token Y must be different');
      return;
    }

    setLoading(true);

    try {
      const mintX = new PublicKey(tokenXMint.trim());
      const mintY = new PublicKey(tokenYMint.trim());
      const seed = Date.now() + Math.floor(Math.random() * 1000000);
      
      console.log('Initializing pool with:', {
        mintX: mintX.toString(),
        mintY: mintY.toString(),
        seed
      });
      
      // Derive PDAs
      const { config, lpMint } = derivePDAs(mintX, mintY, seed);
      
      // Get vault addresses
      const vaultX = await getAssociatedTokenAddress(mintX, config, true);
      const vaultY = await getAssociatedTokenAddress(mintY, config, true);

      console.log('Derived addresses:', {
        config: config.toString(),
        lpMint: lpMint.toString(),
        vaultX: vaultX.toString(),
        vaultY: vaultY.toString()
      });

      // Create transaction
      const tx = await program.methods
        .initialize(new BN(seed), DEFAULT_FEE, null)
        .accounts({
          initializer: publicKey,
          mintX,
          mintY,
          mintLp: lpMint,
          vaultX,
          vaultY,
          config,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        })
        .rpc();

      setPoolCreated(config.toString());
      console.log('Pool initialized successfully:', {
        transaction: tx,
        config: config.toString()
      });

    } catch (error: any) {
      console.error('Error initializing pool:', error);
      setError(error?.message || 'Failed to initialize pool. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAddresses = () => {
    // Note: These are example addresses for demo purposes
    // On devnet, you'll need actual token mints that exist
    setTokenXMint('So11111111111111111111111111111111111111112'); // Wrapped SOL
    setTokenYMint('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'); // Example USDC devnet
    setError(null);
    setPoolCreated(null);
  };

  const clearForm = () => {
    setTokenXMint('');
    setTokenYMint('');
    setError(null);
    setPoolCreated(null);
  };

  if (!connected) {
    return (
      <div style={{ 
        padding: '1rem', 
        background: 'rgba(255,255,255,0.1)', 
        borderRadius: '8px', 
        margin: '1rem 0',
        textAlign: 'center' as const
      }}>
        Connect your wallet to initialize pools
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '1rem', 
      background: 'rgba(255,255,255,0.1)', 
      borderRadius: '8px', 
      margin: '1rem 0' 
    }}>
      <h3 style={{ color: 'white', marginBottom: '1rem' }}>
        Initialize New AMM Pool
      </h3>
      
      <div style={{ marginBottom: '1rem' }}>
        <button
          onClick={fillDemoAddresses}
          style={{
            width: '100%',
            padding: '8px',
            marginBottom: '12px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Fill Demo Addresses (WSol & USDC)
        </button>
        
        <input
          type="text"
          placeholder="Token X Mint Address"
          value={tokenXMint}
          onChange={(e) => {
            setTokenXMint(e.target.value);
            setError(null);
          }}
          style={{ 
            width: '100%', 
            padding: '8px', 
            marginBottom: '8px', 
            borderRadius: '4px',
            border: '1px solid #ccc'
          }}
        />
        <input
          type="text"
          placeholder="Token Y Mint Address"
          value={tokenYMint}
          onChange={(e) => {
            setTokenYMint(e.target.value);
            setError(null);
          }}
          style={{ 
            width: '100%', 
            padding: '8px', 
            borderRadius: '4px',
            border: '1px solid #ccc'
          }}
        />
      </div>

      {error && (
        <div style={{ 
          color: '#ff4444', 
          background: 'rgba(255, 68, 68, 0.1)',
          border: '1px solid rgba(255, 68, 68, 0.3)',
          padding: '8px', 
          borderRadius: '4px', 
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={initializePool}
          disabled={loading || !tokenXMint.trim() || !tokenYMint.trim()}
          style={{
            flex: 1,
            padding: '10px 20px',
            background: loading ? '#666' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Initializing...' : 'Initialize Pool'}
        </button>

        <button
          onClick={clearForm}
          disabled={loading}
          style={{
            padding: '10px 20px',
            background: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          Clear
        </button>
      </div>

      {poolCreated && (
        <div style={{ 
          marginTop: '1rem', 
          color: '#4ade80',
          background: 'rgba(74, 222, 128, 0.1)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          padding: '8px', 
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          Pool created successfully! Config: {poolCreated}
        </div>
      )}

      <div style={{ 
        marginTop: '1rem', 
        fontSize: '12px', 
        color: 'rgba(255,255,255,0.6)' 
      }}>
        Note: Enter valid base58-encoded public key addresses for both tokens.
        <br />
        Fee: {DEFAULT_FEE / 100}% • Network: Devnet
      </div>
    </div>
  );
};

export default PoolInitializer;