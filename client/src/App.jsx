import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/common/Navbar'
import ErrorBoundary from './components/common/ErrorBoundary'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import AirQualityDetailsPage from './pages/AirQualityDetailsPage'
import AssistantPage from './pages/AssistantPage'
import PlannerPage from './pages/PlannerPage'
import IndoorGuidePage from './pages/IndoorGuidePage'
import SustainablePage from './pages/SustainablePage'
import TrackerPage from './pages/TrackerPage'
import CommunityPage from './pages/CommunityPage'
import ProfilePage from './pages/ProfilePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

const PrivateRoute = ({ children }) => {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <ErrorBoundary>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <div id="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/air-quality" element={<AirQualityDetailsPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/planner" element={<PrivateRoute><PlannerPage /></PrivateRoute>} />
          <Route path="/indoor" element={<IndoorGuidePage />} />
          <Route path="/sustainable" element={<SustainablePage />} />
          <Route path="/tracker" element={<PrivateRoute><TrackerPage /></PrivateRoute>} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ErrorBoundary>
  )
}
