import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getCitizenToken, setCitizenToken } from '../lib/api';
import type {
  AppointmentRecord,
  CitizenProfilePayload,
  CitizenRegistrationSummary,
  CitizenUser,
  CivilRegistryApplicationSummary,
} from '../types';

export interface CitizenRegisterInput {
  first_names: string;
  last_names: string;
  document_number?: string;
  phone: string;
  email: string;
  password: string;
  password_confirmation: string;
}

interface CitizenAuthContextValue {
  citizen: CitizenUser | null;
  registration: CitizenRegistrationSummary | null;
  appointments: AppointmentRecord[];
  civilApplications: CivilRegistryApplicationSummary[];
  loading: boolean;
  devOtpPreview: string | null;
  register: (input: CitizenRegisterInput) => Promise<{ cooldownSeconds: number }>;
  login: (email: string, password: string) => Promise<void>;
  verifyOtp: (code: string) => Promise<void>;
  resendOtp: () => Promise<{ cooldownSeconds: number }>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const CitizenAuthContext = createContext<CitizenAuthContextValue | undefined>(undefined);

export const CitizenAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [citizen, setCitizen] = useState<CitizenUser | null>(null);
  const [registration, setRegistration] = useState<CitizenRegistrationSummary | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [civilApplications, setCivilApplications] = useState<CivilRegistryApplicationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);

  const applyProfile = useCallback((payload: CitizenProfilePayload) => {
    setCitizen(payload.user);
    setRegistration(payload.consular_registration ?? null);
    setAppointments(payload.appointments ?? []);
    setCivilApplications(payload.civil_registry_applications ?? []);
    if (payload.user.email_verified) {
      setDevOtpPreview(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = getCitizenToken();
    if (!token) {
      setCitizen(null);
      setRegistration(null);
      setAppointments([]);
      return;
    }
    const res = await apiRequest<CitizenProfilePayload>('/auth/me', { auth: 'citizen' });
    applyProfile(res);
  }, [applyProfile]);

  useEffect(() => {
    const token = getCitizenToken();
    if (!token) {
      setLoading(false);
      return;
    }
    refreshProfile()
      .catch(() => {
        setCitizenToken(null);
        setCitizen(null);
        setRegistration(null);
        setAppointments([]);
      })
      .finally(() => setLoading(false));
  }, [refreshProfile]);

  const register = async (input: CitizenRegisterInput) => {
    const res = await apiRequest<
      CitizenProfilePayload & {
        token: string;
        cooldown_seconds?: number;
        dev_otp_preview?: string;
      }
    >('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setCitizenToken(res.token);
    applyProfile(res);
    setDevOtpPreview(res.dev_otp_preview ?? null);
    return { cooldownSeconds: res.cooldown_seconds ?? 60 };
  };

  const login = async (email: string, password: string) => {
    const res = await apiRequest<CitizenProfilePayload & { token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setCitizenToken(res.token);
    applyProfile(res);
    setDevOtpPreview(null);
  };

  const verifyOtp = async (code: string) => {
    const res = await apiRequest<CitizenProfilePayload>('/auth/otp/verify', {
      method: 'POST',
      auth: 'citizen',
      body: JSON.stringify({ code }),
    });
    applyProfile(res);
    setDevOtpPreview(null);
  };

  const resendOtp = async () => {
    const res = await apiRequest<{
      cooldown_seconds?: number;
      dev_otp_preview?: string;
      email_verified?: boolean;
    }>('/auth/otp/resend', {
      method: 'POST',
      auth: 'citizen',
    });
    if (res.email_verified) {
      await refreshProfile();
      return { cooldownSeconds: 0 };
    }
    setDevOtpPreview(res.dev_otp_preview ?? null);
    return { cooldownSeconds: res.cooldown_seconds ?? 60 };
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', auth: 'citizen' });
    } catch {
      // ignore
    }
    setCitizenToken(null);
    setCitizen(null);
    setRegistration(null);
    setAppointments([]);
    setCivilApplications([]);
    setDevOtpPreview(null);
  };

  return (
    <CitizenAuthContext.Provider
      value={{
        citizen,
        registration,
        appointments,
        civilApplications,
        loading,
        devOtpPreview,
        register,
        login,
        verifyOtp,
        resendOtp,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </CitizenAuthContext.Provider>
  );
};

export function useCitizenAuth(): CitizenAuthContextValue {
  const ctx = useContext(CitizenAuthContext);
  if (!ctx) {
    throw new Error('useCitizenAuth must be used within CitizenAuthProvider');
  }
  return ctx;
}
