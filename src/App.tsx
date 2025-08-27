import { useMemo } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import { AMM_PROGRAM_ID } from './utils/constants';
import ProgramTest from './components/ProgramTest';
import PoolInitializer from './components/PoolInitializer';

// Import components
import WalletConnector from './components/WalletConnector';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';
import './App.css';

function App() {
  // Configure for devnet
  const network = WalletAdapterNetwork.Devnet;
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);

  // Configure supported wallets
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="App">
            <header className="App-header">
              <h1>Solana AMM Interface</h1>
              <p>Automated Market Maker on Devnet</p>
            </header>
            <main>
              <WalletConnector />
              <ProgramTest />
                <PoolInitializer />

              {/* Other components will go here */}
            </main>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
console.log('AMM Program ID:', AMM_PROGRAM_ID.toString());

export default App;