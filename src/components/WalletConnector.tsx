import React, { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import './WalletConnector.css';
 
const WalletConnector: React.FC = () => {
  const { connection } = useConnection();
  const { publicKey, connected, disconnect } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch SOL balance when wallet connects
  useEffect(() => {
    const getBalance = async () => {
      if (publicKey && connected) {
        setLoading(true);
        try {
          const balance = await connection.getBalance(publicKey);
          setBalance(balance / LAMPORTS_PER_SOL);
        } catch (error) {
          console.error('Error fetching balance:', error);
          setBalance(null);
        } finally {
          setLoading(false);
        }
      } else {
        setBalance(null);
      }
    };

    getBalance();
  }, [publicKey, connected, connection]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const handleDisconnect = () => {
    disconnect();
    setBalance(null);
  };

  const requestAirdrop = async () => {
    if (!publicKey) return;
    
    setLoading(true);
    try {
      const signature = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
      await connection.confirmTransaction(signature);
      
      // Refresh balance after airdrop
      const newBalance = await connection.getBalance(publicKey);
      setBalance(newBalance / LAMPORTS_PER_SOL);
    } catch (error) {
      console.error('Airdrop failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallet-connector">
      <div className="wallet-section">
        <h2>Wallet Connection</h2>
        
        {!connected ? (
          <div className="connect-section">
            <p>Connect your wallet to start using the AMM</p>
            <WalletMultiButton className="connect-button" />
          </div>
        ) : (
          <div className="connected-section">
            <div className="wallet-info">
              <div className="address-info">
                <span className="label">Address:</span>
                <span className="address">{formatAddress(publicKey!.toString())}</span>
              </div>
              
              <div className="balance-info">
                <span className="label">Balance:</span>
                {loading ? (
                  <span className="balance loading">Loading...</span>
                ) : (
                  <span className="balance">
                    {balance !== null ? `${balance.toFixed(4)} SOL` : 'Unable to fetch'}
                  </span>
                )}
              </div>
            </div>
            
            <div className="wallet-actions">
              <button 
                onClick={requestAirdrop} 
                disabled={loading}
                className="airdrop-button"
                title="Request 1 SOL from devnet faucet"
              >
                {loading ? 'Requesting...' : 'Request Airdrop'}
              </button>
              
              <button 
                onClick={handleDisconnect}
                className="disconnect-button"
              >
                Disconnect
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletConnector;