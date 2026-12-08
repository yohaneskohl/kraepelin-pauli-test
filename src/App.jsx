import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Dashboard from '../pages/Dashboard';
import TestSession from '../pages/TestSession';
import TestResult from '../pages/TestResult';
import TestHistory from '../pages/TestHistory';
import './App.css';

const HISTORY_STORAGE_KEY = 'kraepelin-test-history';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [testSettings, setTestSettings] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [history, setHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch {
      return [];
    }
  });
  const [resultReturnPage, setResultReturnPage] = useState('dashboard');

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  function toggleSidebar() {
    setSidebarOpen((current) => !current);
  }

  function handleNavigate(page) {
    setCurrentPage(page);
  }

  function handleStartTest(settings) {
    setTestSettings(settings);
    setTestResult(null);
    setCurrentPage('test-session');
  }

  function handleFinishTest(result) {
    const completedResult = {
      ...result,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      completedAt: new Date().toISOString(),
    };

    setTestResult(completedResult);
    setResultReturnPage('dashboard');

    setHistory((previous) => [completedResult, ...previous]);
    setCurrentPage('test-result');
  }

  function handleBackFromResult() {
    setCurrentPage(resultReturnPage);
  }

  function handleRetryTest() {
    setTestResult(null);
    setCurrentPage('dashboard');
  }

  function handleViewHistory(item) {
    setTestResult(item);
    setResultReturnPage('history');
    setCurrentPage('test-result');
  }

  function handleDeleteHistory(id) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus riwayat tes ini?'
    );

    if (!confirmed) return;

    setHistory((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  const pageTitle = {
    dashboard: 'Dashboard',
    'test-session': 'Pengerjaan Tes',
    'test-result': 'Hasil Tes',
    history: 'Riwayat Tes',
    settings: 'Pengaturan',
  };

  return (
    <div
      className={`app-layout ${
        sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'
      } ${currentPage === 'test-session' ? 'test-mode' : ''}`}
    >
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      <div className="main-layout">
        {currentPage !== 'test-session' && (
          <Navbar title={pageTitle[currentPage]} />
        )}

        {currentPage === 'dashboard' && (
          <Dashboard onStart={handleStartTest} />
        )}

        {currentPage === 'test-session' && testSettings && (
          <TestSession
            settings={testSettings}
            onFinish={handleFinishTest}
          />
        )}

        {currentPage === 'test-result' && testResult && (
          <TestResult
            result={testResult}
            onBack={handleBackFromResult}
            onRetry={handleRetryTest}
          />
        )}

        {currentPage === 'history' && (
          <TestHistory
            history={history}
            onView={handleViewHistory}
            onDelete={handleDeleteHistory}
          />
        )}

        {currentPage === 'settings' && (
          <main className="history-page">
            <header className="history-header">
              <span className="history-eyebrow">PREFERENSI APLIKASI</span>
              <h1>Pengaturan</h1>
              <p>Halaman pengaturan akan dikembangkan selanjutnya.</p>
            </header>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;