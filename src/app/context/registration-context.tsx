"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import type {
  RegistrationItem,
  RegistrationStats,
} from "@/app/types/registration";

type RegisterPayload = {
  firstName: string;
  lastName: string;
  phone: string;
};

type RegistrationContextValue = {
  registrations: RegistrationItem[];
  stats: RegistrationStats;
  loading: boolean;
  actionLoading: boolean;
  errorMessage: string | null;
  refresh: () => Promise<void>;
  registerUser: (payload: RegisterPayload) => Promise<void>;
  updateSeat: (id: string, seatNo: string) => Promise<void>;
  updateTotalSeats: (totalSeats: number) => Promise<void>;
  clearError: () => void;
};

const DEFAULT_STATS: RegistrationStats = {
  totalSeats: 50,
  totalRegistered: 0,
  remainingSeats: 50,
};

const RegistrationContext = createContext<RegistrationContextValue | undefined>(
  undefined,
);

async function parseJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

type RegistrationProviderProps = PropsWithChildren<{
  initialRegistrations: RegistrationItem[];
  initialStats: RegistrationStats;
}>;

export function RegistrationProvider({
  children,
  initialRegistrations,
  initialStats,
}: RegistrationProviderProps) {
  const [registrations, setRegistrations] =
    useState<RegistrationItem[]>(initialRegistrations);
  const [stats, setStats] = useState<RegistrationStats>(initialStats);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/registrations", {
        method: "GET",
        cache: "no-store",
      });

      const payload = await parseJson<{
        data?: RegistrationItem[];
        stats?: RegistrationStats;
        error?: string;
      }>(response);

      if (!response.ok) {
        throw new Error(payload.error || "โหลดข้อมูลผู้ลงทะเบียนไม่สำเร็จ");
      }

      setRegistrations(payload.data ?? []);
      setStats(payload.stats ?? DEFAULT_STATS);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const registerUser = useCallback(
    async (payload: RegisterPayload) => {
      setActionLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch("/api/registrations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await parseJson<{ error?: string }>(response);

        if (!response.ok) {
          throw new Error(data.error || "ลงทะเบียนไม่สำเร็จ");
        }

        await refresh();
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ";
        setErrorMessage(message);
        throw error;
      } finally {
        setActionLoading(false);
      }
    },
    [refresh],
  );

  const updateSeat = useCallback(
    async (id: string, seatNo: string) => {
      setActionLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch(`/api/registrations/${id}/seat`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ seatNo }),
        });

        const data = await parseJson<{ error?: string }>(response);

        if (!response.ok) {
          throw new Error(data.error || "อัปเดตหมายเลขที่นั่งไม่สำเร็จ");
        }

        await refresh();
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ";
        setErrorMessage(message);
        throw error;
      } finally {
        setActionLoading(false);
      }
    },
    [refresh],
  );

  const updateTotalSeats = useCallback(
    async (totalSeats: number) => {
      setActionLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch("/api/settings/seats", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ totalSeats }),
        });

        const data = await parseJson<{ error?: string }>(response);

        if (!response.ok) {
          throw new Error(data.error || "อัปเดตจำนวนที่นั่งไม่สำเร็จ");
        }

        await refresh();
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ";
        setErrorMessage(message);
        throw error;
      } finally {
        setActionLoading(false);
      }
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      registrations,
      stats,
      loading,
      actionLoading,
      errorMessage,
      refresh,
      registerUser,
      updateSeat,
      updateTotalSeats,
      clearError,
    }),
    [
      registrations,
      stats,
      loading,
      actionLoading,
      errorMessage,
      refresh,
      registerUser,
      updateSeat,
      updateTotalSeats,
      clearError,
    ],
  );

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistrationContext() {
  const context = useContext(RegistrationContext);

  if (!context) {
    throw new Error(
      "useRegistrationContext must be used within RegistrationProvider",
    );
  }

  return context;
}
