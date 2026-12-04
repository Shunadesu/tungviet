import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import EstimatePage from './pages/EstimatePage';
import EstimateDetailPage from './pages/EstimateDetailPage';

function App() {
  return (
    <AuthProvider>
      <SiteConfigProvider>
        <BrowserRouter>
          <AnimatePresence mode="sync">
            <Routes>
              <Route path="/" element={<EstimatePage />} />
              <Route path="/estimate/:id" element={<EstimateDetailPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </BrowserRouter>
      </SiteConfigProvider>
    </AuthProvider>
  );
}

export default App;
