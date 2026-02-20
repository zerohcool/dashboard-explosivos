import { useState } from 'react';
import { Toaster, toast } from 'sonner';
import FileUploader from './components/FileUploader';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [appState, setAppState] = useState({ data: null, kpis: null });

  const handleDataLoaded = (result) => {
    setAppState({
      data: result.resultadosPozos,
      kpis: result.kpis
    });
  };

  const resetTarget = () => {
    setAppState({ data: null, kpis: null });
  };

  return (
    <div className="container">
      <Toaster position="top-right" richColors />

      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Dashboard de Exploración y Carguío</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Arrastra tu archivo Excel de carguío de explosivos para comenzar el análisis automático.
        </p>
      </header>

      <main>
        {!appState.data ? (
          <FileUploader onDataLoaded={handleDataLoaded} />
        ) : (
          <Dashboard
            data={appState.data}
            kpis={appState.kpis}
            onReset={resetTarget}
          />
        )}
      </main>
    </div>
  );
}

export default App;
