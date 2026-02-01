
export interface PassportData {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  passportNumber: string;
  expiryDate: string;
  nationality: string;
  sex: string;
  mrz: string;
  uploadDate: string;
  imageUrl?: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
}

export interface DashboardStats {
  totalScans: number;
  dailyScans: number;
  verificationRate: number;
  recentUploads: PassportData[];
}
