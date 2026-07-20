import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import SpecialistsPage from '../pages/SpecialistsPage';
import AppointmentsPage from '../pages/AppointmentsPage';
import DashboardPage from '../pages/DashboardPage';
import LoginPage from '../pages/LoginPage';
import SpecialtyPage from '../pages/SpecialtyPage';
import DoctorProfilePage from '../pages/DoctorProfilePage';
import BookAppointmentPage from '../pages/BookAppointmentPage';

const Router: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/specialists" element={<SpecialistsPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/signin" element={<LoginPage />} />
        <Route path="/signup" element={<LoginPage />} />
        <Route path="/specialty/:id" element={<SpecialtyPage />} />
        <Route path="/doctor/:id" element={<DoctorProfilePage />} />
        <Route path="/book-appointment" element={<BookAppointmentPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router;

