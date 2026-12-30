
import api from './api';

export interface GenerateQrResponse {
  success: boolean;
  message: string;
  data: {
    bookingId: string;
    status: string;
    qrCode: string;
    qrExpiresAt: string;
    verificationPayload: {
      v: number;
      b: string;
      t: string;
    };
  };
}

export interface VerifyQrResponse {
  success: boolean;
  message: string;
  data?: {
    booking?: unknown;
  };
}

export const qrService = {
  generate: async (bookingMongoId: string) => {
    const response = await api.post<GenerateQrResponse>(
      `/bookings/${bookingMongoId}/qr`
    );
    return response.data.data;
  },

  verify: async (qrData: string) => {
    const response = await api.post<VerifyQrResponse>(
      '/qr/verify',
      { qrData }
    );
    return response.data;
  },
};