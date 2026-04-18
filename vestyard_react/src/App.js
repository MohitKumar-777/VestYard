import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';

import DashboardIn from './pages/dashboard/Dashboard_in';
import DashboardOp from './pages/dashboard/Dashboard_op';
import SignUp from './pages/login+signup/SignUp';
import LogIn from './pages/login+signup/LogIn';
import Otp from './pages/login+signup/Otp';
import Chat from './pages/chat/Chat';
import Home from './pages/home/Home';
// import Unauthorized from './pages/Unauthorized';
import Listing from './pages/listing/Listing';
import ConsultationUI from './pages/consultancy/test-ai';
import Marketplace from './pages/marketplace';
import VestYardLanding from './pages/landing/landing';
import StoreApp from './pages/store/App';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/marketplace/*" element={<StoreApp />} />
          <Route path="/marketplace-standalone" element={<Marketplace />} />
          <Route path="/consultation" element={<ConsultationUI />} />
          <Route path="/otp" element={<Otp />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/listing" element={<Listing />} />
          <Route path="/dashboard-op" element={<DashboardOp />} />
          <Route path="/dashboard-in" element={<DashboardIn />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<LogIn />} />
          {/* <Route path="/unauthorized" element={<Unauthorized />} /> */}
          {/* Add a default route or redirect if needed */}
          <Route path="/" element={<VestYardLanding />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;