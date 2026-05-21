import React from 'react';
import { WalletProvider, useWallet } from './context/WalletContext';
import { Navigation } from './components/Navigation';
import { WalletSetupScreen } from './components/WalletSetupScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { ReceivePaymentScreen } from './components/ReceivePaymentScreen';
import { TransactionHistoryScreen } from './components/TransactionHistoryScreen';
import { ExportReportScreen } from './components/ExportReportScreen';
import { Home, Send, History, FileText, Settings } from 'lucide-react';
import './index.css';

const AppContent: React.FC = () => {
  const { keypair } = useWallet();
  const [activeTab, setActiveTab] = React.useState<string>('home');

  const navigation = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'receive', label: 'Receive', icon: Send },
    { id: 'history', label: 'History', icon: History },
    { id: 'export', label: 'Export', icon: FileText },
    { id: 'setup', label: 'Setup', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        {!keypair ? (
          <WalletSetupScreen />
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="flex space-x-4 mb-8 border-b border-gray-200 overflow-x-auto">
              {navigation.map((nav) => {
                const Icon = nav.icon;
                return (
                  <button
                    key={nav.id}
                    onClick={() => setActiveTab(nav.id)}
                    className={`flex items-center space-x-2 px-4 py-3 font-medium transition border-b-2 ${
                      activeTab === nav.id
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{nav.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="max-w-4xl mx-auto">
              {activeTab === 'home' && <DashboardScreen />}
              {activeTab === 'receive' && <ReceivePaymentScreen />}
              {activeTab === 'history' && <TransactionHistoryScreen />}
              {activeTab === 'export' && <ExportReportScreen />}
              {activeTab === 'setup' && <WalletSetupScreen />}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  );
};

export default App;
