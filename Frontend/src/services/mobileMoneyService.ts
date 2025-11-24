import apiClient from './api';

// Types
export interface MobileMoneyProvider {
  name: string;
  shortCode: string;
  color: string;
  charges: number;
  minAmount: number;
  maxAmount: number;
}

export interface PaymentRequest {
  provider: 'mtn' | 'airtel' | 'mula';
  phoneNumber: string;
  amount: number;
  reference?: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  data?: {
    transactionId: string;
    amount: number;
    transactionFee: number;
    totalAmount: number;
    provider: string;
    phoneNumber: string;
    reference: string;
  };
  timestamp: string;
}

export interface TransactionStatus {
  transactionId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  message: string;
  provider: string;
  amount: number;
  fee: number;
  total: number;
  createdAt: string;
}

export interface PhoneValidation {
  phoneNumber: string;
  isValid: boolean;
  formatted: string;
  operator: string;
}

// Mobile Money API endpoints
export const mobileMoneyService = {
  // Get available mobile money providers
  async getProviders(): Promise<Record<string, MobileMoneyProvider>> {
    const response = await apiClient.get('/mobile-money/providers');
    return response.data.data;
  },

  // Initiate mobile money payment
  async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    const response = await apiClient.post('/mobile-money/payment', request);
    return response.data;
  },

  // Get transaction status
  async getTransactionStatus(transactionId: string): Promise<TransactionStatus> {
    const response = await apiClient.get(`/mobile-money/transaction/${transactionId}`);
    return response.data.data;
  },

  // Validate phone number
  async validatePhoneNumber(phoneNumber: string): Promise<PhoneValidation> {
    const response = await apiClient.get(`/mobile-money/validate-phone/${phoneNumber}`);
    return response.data.data;
  },

  // Format Uganda phone number
  formatUgandaPhone(phone: string): string {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    if (cleaned.startsWith('256')) {
      return `+${cleaned.substring(0, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6)}`;
    } else if (cleaned.startsWith('0')) {
      return `+256 ${cleaned.substring(1, 4)} ${cleaned.substring(4)}`;
    }
    return phone;
  },

  // Get operator from phone number
  getOperator(phone: string): string {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    if (cleaned.startsWith('+25670') || cleaned.startsWith('070') || 
        cleaned.startsWith('+25675') || cleaned.startsWith('075')) {
      return 'MTN';
    } else if (cleaned.startsWith('+25671') || cleaned.startsWith('071') ||
               cleaned.startsWith('+25678') || cleaned.startsWith('078')) {
      return 'Airtel';
    } else if (cleaned.startsWith('+25673') || cleaned.startsWith('073') ||
               cleaned.startsWith('+25674') || cleaned.startsWith('074')) {
      return 'UTL';
    }
    return 'Unknown';
  },

  // Check if phone number is valid Uganda format
  isValidUgandaPhone(phone: string): boolean {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    return /^(\+256|0)(7[0-9]{8}|3[0-9]{8})$/.test(cleaned);
  },

  // Format currency for Uganda (UGX)
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  },

  // Calculate transaction fee
  calculateFee(amount: number, provider: string, providers: Record<string, MobileMoneyProvider>): number {
    const providerInfo = providers[provider];
    if (!providerInfo) return 0;
    
    return Math.round(amount * providerInfo.charges);
  },

  // Calculate total amount including fee
  calculateTotal(amount: number, fee: number): number {
    return amount + fee;
  },
};