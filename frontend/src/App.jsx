import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import RestaurantsPage from './pages/RestaurantsPage';
import OrderPage from './pages/OrderPage';

// Task 2 requirement: Lazy-loaded route for Admin Panel using React.lazy + Suspense
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Suspense fallback={
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading view with React Suspense...</p>
              </div>
            }>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/restaurants" element={<RestaurantsPage />} />
                <Route
                  path="/order"
                  element={
                    <ProtectedRoute>
                      <OrderPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin" element={<AdminPanel />} />
              </Routes>
            </Suspense>
          </main>
          <footer className="footer">
            <p>ITUE301: AWDF Exam Submission - QuickBite Food Ordering System</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
