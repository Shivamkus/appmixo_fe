export interface IRoom {
  _id: string;
  name: string;
}

export interface IBooking {
  _id: string;
  roomId: string | IRoom;
  userEmail: string;
  startTime: string;
  endTime: string;
  createdAt?: string;
}

export interface IAvailableSlot {
  startTime: string;
  endTime: string;
  startISO: string;
  endISO: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FetchBookingsParams {
  page: number;
  limit: number;
  search?: string;
  roomId?: string;
}

export interface CreateBookingPayload {
  roomId: string;
  userEmail: string;
  startTime: string;
  endTime: string;
}
