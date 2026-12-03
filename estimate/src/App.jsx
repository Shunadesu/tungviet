import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import EstimatePage from './pages/EstimatePage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnimatePresence mode="sync">
          <Routes>
            <Route path="/" element={<EstimatePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
