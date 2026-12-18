import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../service/axiosInstance";
import type {
  IBooking,
  IRoom,
  IAvailableSlot,
  PaginationMeta,
  FetchBookingsParams,
  CreateBookingPayload,
} from "../types/booking.types";

interface BookingState {
  bookings: IBooking[];
  rooms: IRoom[];
  availableSlots: IAvailableSlot[];
  pagination: PaginationMeta;
  loading: boolean;
  slotsLoading: boolean;
  submitting: boolean;
}

const initialState: BookingState = {
  bookings: [],
  rooms: [],
  availableSlots: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  loading: false,
  slotsLoading: false,
  submitting: false,
};

export const fetchBookings = createAsyncThunk(
  "bookings/fetchAll",
  async (params: FetchBookingsParams, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/bookings", { params });
      return response.data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const fetchRooms = createAsyncThunk(
  "bookings/fetchRooms",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/rooms");
      return response.data.data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const fetchAvailableSlots = createAsyncThunk(
  "bookings/fetchAvailableSlots",
  async (
    params: { roomId: string; date: string; duration: string },
    { rejectWithValue },
  ) => {
    try {
      const response = await axiosInstance.get("/available-slots", {
        params,
      });
      return response.data.data as IAvailableSlot[];
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

export const createBooking = createAsyncThunk(
  "bookings/create",
  async (payload: CreateBookingPayload, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/book-room", payload);
      return response.data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

const bookingSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    clearAvailableSlots: (state) => {
      state.availableSlots = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload?.data?.bookings ?? [];
        state.pagination =
          action.payload?.data?.pagination ?? initialState.pagination;
      })

      .addCase(fetchBookings.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.rooms = action.payload;
      })
      .addCase(fetchAvailableSlots.pending, (state) => {
        state.slotsLoading = true;
      })
      .addCase(fetchAvailableSlots.fulfilled, (state, action) => {
        state.slotsLoading = false;
        state.availableSlots = action.payload;
      })
      .addCase(fetchAvailableSlots.rejected, (state) => {
        state.slotsLoading = false;
        state.availableSlots = [];
      })
      .addCase(createBooking.pending, (state) => {
        state.submitting = true;
      })
      .addCase(createBooking.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(createBooking.rejected, (state) => {
        state.submitting = false;
      });
  },
});

export const { clearAvailableSlots } = bookingSlice.actions;
export default bookingSlice.reducer;
