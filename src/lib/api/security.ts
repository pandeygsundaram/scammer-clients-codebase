import apiClient from "@/lib/api-client";

/**
 * Security-settings API: email OTP verification, active sessions, and the DPDP
 * account lifecycle (deactivate / request deletion / cancel).
 */

export interface UserSession {
  id: string;
  device_name: string | null;
  browser: string | null;
  os: string | null;
  ip_address: string | null;
  last_seen: string | null;
  is_current: boolean;
}

function messageFrom(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string; error?: string } } };
  return e?.response?.data?.message || e?.response?.data?.error || fallback;
}

export const securityAPI = {
  async sendEmailOtp(email: string): Promise<void> {
    try {
      await apiClient.post("/api/security/email-otp/send/", { email });
    } catch (error) {
      throw new Error(messageFrom(error, "Could not send the verification code."));
    }
  },

  async verifyEmailOtp(email: string, otp: string): Promise<void> {
    try {
      await apiClient.post("/api/security/email-otp/verify/", { email, otp });
    } catch (error) {
      throw new Error(messageFrom(error, "Could not verify the code."));
    }
  },

  async listSessions(currentKey?: string | null): Promise<UserSession[]> {
    try {
      const q = currentKey ? `?current=${encodeURIComponent(currentKey)}` : "";
      const res = (await apiClient.get(`/api/security/sessions/${q}`)) as { data?: UserSession[] };
      return Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      console.error("Failed to load sessions:", error);
      return [];
    }
  },

  async revokeSession(id: string): Promise<void> {
    try {
      await apiClient.delete(`/api/security/sessions/${id}/`);
    } catch (error) {
      throw new Error(messageFrom(error, "Could not sign out this device."));
    }
  },

  async revokeOtherSessions(currentKey?: string | null): Promise<number> {
    try {
      const res = (await apiClient.post("/api/security/sessions/revoke-others/", {
        current: currentKey ?? null,
      })) as { data?: { revoked?: number } };
      return res?.data?.revoked ?? 0;
    } catch (error) {
      throw new Error(messageFrom(error, "Could not sign out other devices."));
    }
  },

  async deactivateAccount(reason?: string): Promise<void> {
    try {
      await apiClient.post("/api/security/account/deactivate/", { reason });
    } catch (error) {
      throw new Error(messageFrom(error, "Could not deactivate your account."));
    }
  },

  /** Returns the scheduled anonymisation date (ISO) from the grace window. */
  async requestDeletion(reason?: string): Promise<{ scheduled_at?: string; grace_days?: number }> {
    try {
      const res = (await apiClient.post("/api/security/account/request-deletion/", {
        reason,
      })) as { data?: { scheduled_at?: string; grace_days?: number } };
      return res?.data ?? {};
    } catch (error) {
      throw new Error(messageFrom(error, "Could not schedule account deletion."));
    }
  },

  async cancelDeletion(): Promise<void> {
    try {
      await apiClient.post("/api/security/account/cancel-deletion/", {});
    } catch (error) {
      throw new Error(messageFrom(error, "Could not cancel the deletion."));
    }
  },
};
