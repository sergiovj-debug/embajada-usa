import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { BootstrapProvider } from './contexts/BootstrapContext';
import { AuthProvider } from './contexts/AuthContext';
import { CitizenAuthProvider } from './contexts/CitizenAuthContext';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/AdminLayout';
import { HomePage } from './pages/HomePage';
import { ProceduresPage } from './pages/ProceduresPage';
import { ProcedureDetailPage } from './pages/ProcedureDetailPage';
import { ConsularRegistrationPage } from './pages/ConsularRegistrationPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { CitizenAccountPage } from './pages/CitizenAccountPage';
import { CivilRegistryFormPage } from './pages/CivilRegistryFormPage';
import { VerifyDocumentPage } from './pages/VerifyDocumentPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { CommunityUsaPage } from './pages/CommunityUsaPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminProceduresPage } from './pages/admin/AdminProceduresPage';
import { AdminProcedureEditorPage } from './pages/admin/AdminProcedureEditorPage';
import { AdminRegistrationsPage } from './pages/admin/AdminRegistrationsPage';
import { AdminAppointmentsPage } from './pages/admin/AdminAppointmentsPage';
import { AdminFaqsPage, AdminLegalBasesPage } from './pages/admin/AdminFaqsAndLegalPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export function App() {
  return (
    <LanguageProvider>
      <BootstrapProvider>
        <AuthProvider>
          <CitizenAuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Portal Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tramites" element={<ProceduresPage />} />
                  <Route path="/tramites/:slug" element={<ProcedureDetailPage />} />
                  <Route path="/registro-consular" element={<ConsularRegistrationPage />} />
                  <Route path="/citas" element={<AppointmentsPage />} />
                  <Route path="/mi-cuenta" element={<CitizenAccountPage />} />
                  <Route path="/tramites-civiles/:type" element={<CivilRegistryFormPage />} />
                  <Route path="/verificar" element={<VerifyDocumentPage />} />
                  <Route path="/verificar/:code" element={<VerifyDocumentPage />} />
                  <Route path="/ayuda" element={<HelpCenterPage />} />
                  <Route path="/comunidad-usa" element={<CommunityUsaPage />} />
                </Route>

              {/* Separated Admin CMS Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="reportes" element={<AdminReportsPage />} />
                <Route path="tramites" element={<AdminProceduresPage />} />
                <Route path="tramites/nuevo" element={<AdminProcedureEditorPage />} />
                <Route path="tramites/:id" element={<AdminProcedureEditorPage />} />
                <Route path="registros" element={<AdminRegistrationsPage />} />
                <Route path="citas" element={<AdminAppointmentsPage />} />
                <Route path="faqs" element={<AdminFaqsPage />} />
                <Route path="bases-legales" element={<AdminLegalBasesPage />} />
                <Route path="configuracion" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CitizenAuthProvider>
        </AuthProvider>
      </BootstrapProvider>
    </LanguageProvider>
  );
}

export default App;
