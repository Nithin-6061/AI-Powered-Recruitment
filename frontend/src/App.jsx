import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ResultsPage } from './pages/ResultsPage';
import { MockInterviewSetup } from './pages/MockInterviewSetup';
import { MockInterviewActive } from './pages/MockInterviewActive';
import { MockInterviewReport } from './pages/MockInterviewReport';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/mock-interview/setup" element={<MockInterviewSetup />} />
        <Route path="/mock-interview/active" element={<MockInterviewActive />} />
        <Route path="/mock-interview/report" element={<MockInterviewReport />} />
      </Routes>
    </Router>
  );
}

export default App;
