import QRCode from 'qrcode';

export const getBaseAppUrl = (): string => {
  if (typeof window !== 'undefined') {
    return window.location.origin + window.location.pathname;
  }
  return 'https://math-escape.edu';
};

export const generateMissionUrl = (roomCode: string, missionOrder: number): string => {
  const base = getBaseAppUrl();
  return `${base}?game=${encodeURIComponent(roomCode)}&mission=${missionOrder}`;
};

export const generateRoomUrl = (roomCode: string): string => {
  const base = getBaseAppUrl();
  return `${base}?game=${encodeURIComponent(roomCode)}`;
};

export const generateQrDataUrl = async (text: string): Promise<string> => {
  try {
    return await QRCode.toDataURL(text, {
      width: 400,
      margin: 2,
      color: {
        dark: '#030712',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    });
  } catch (err) {
    console.error('Error generating QR code:', err);
    return '';
  }
};
