import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import LiveDashboard from './components/LiveDashboard';
import Analytics from './components/Analytics'; // Import Analytics

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/live-dashboard" element={<LiveDashboard />} />
        <Route path="/analytics" element={<Analytics />} /> {/* Add this route */}
        <Route path="/" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;