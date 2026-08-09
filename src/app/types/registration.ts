export type RegistrationItem = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  seatNo: string | null;
  createdAt: string;
};

export type RegistrationStats = {
  totalSeats: number;
  totalRegistered: number;
  remainingSeats: number;
};

export type RegistrationResponse = {
  data: RegistrationItem[];
  stats: RegistrationStats;
};
