import React from 'react';
import { useAMM } from '../hooks/useAMM';

const ProgramTest: React.FC = () => {
  const { program, connected, publicKey } = useAMM();

  if (!connected) {
    return <div>Please connect your wallet first</div>;
  }

  return (
    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', margin: '1rem 0' }}>
      <h3>Program Connection Test</h3>
      <p>Wallet: {publicKey?.toString()}</p>
      <p>Program loaded: {program ? '✅ Yes' : '❌ No'}</p>
      <p>Program ID: {program?.programId.toString() || 'Not loaded'}</p>
    </div>
  );
};

export default ProgramTest;