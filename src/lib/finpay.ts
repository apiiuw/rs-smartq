export interface MockPaymentResponse {
  transactionId: string;
  finpayReference: string;
  paymentMethod: string;
  amount: number;
  qrCodeUrl?: string;
  virtualAccountNumber?: string;
  expiredAt: Date;
}

export function generateMockFinpayPayment(
  billId: string,
  amount: number,
  paymentMethod: string
): MockPaymentResponse {
  const transactionId = "TX-FINPAY-" + Math.floor(100000 + Math.random() * 900000);
  const finpayReference = "FINPAY-" + paymentMethod + "-REF-" + Math.floor(1000 + Math.random() * 9000);
  
  // Timeout in 15 minutes
  const expiredAt = new Date(Date.now() + 15 * 60 * 1000);

  let qrCodeUrl: string | undefined;
  let virtualAccountNumber: string | undefined;

  if (paymentMethod === "QRIS") {
    // Generate a standard dummy QRIS string
    const qrisData = `00020101021226540022ID.CO.FINPAY.WWW011893600000000001020351123456789012345204581253033605410${amount}5802ID5918HospitalPayment6007Jakarta6304abcd`;
    qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrisData)}`;
  } else if (paymentMethod === "VA") {
    // Generate a fake Virtual Account number (BNI prefix 98888 + random digits)
    virtualAccountNumber = "98888" + Math.floor(1000000000 + Math.random() * 9000000000);
  } else if (paymentMethod === "EWALLET") {
    // EWalle nomor OVO/DANA/LinkAja
    virtualAccountNumber = "08" + Math.floor(1000000000 + Math.random() * 9000000000);
  } else if (paymentMethod === "CARD") {
    virtualAccountNumber = "411111111111" + Math.floor(1000 + Math.random() * 9000);
  }

  return {
    transactionId,
    finpayReference,
    paymentMethod,
    amount,
    qrCodeUrl,
    virtualAccountNumber,
    expiredAt,
  };
}

export function verifyMockFinpaySignature(
  transactionId: string,
  amount: number,
  merchantCode: string,
  signature: string
): boolean {
  // Simple validation for mock environment
  return signature === Buffer.from(`${transactionId}${amount}${merchantCode}MOCK_SECRET`).toString("base64");
}

export function generateMockFinpaySignature(
  transactionId: string,
  amount: number,
  merchantCode: string
): string {
  return Buffer.from(`${transactionId}${amount}${merchantCode}MOCK_SECRET`).toString("base64");
}
