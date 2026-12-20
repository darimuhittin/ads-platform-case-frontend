import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiResponseMultiple } from "@/types/api";
import { Province } from "@/types/entities/province";
import { ILocationsState } from "@/types/redux/locations";

const initialState: ILocationsState = {
  provinces: [],
  isLoading: false,
  error: null,
};

// Provinces (with their districts) are read-only reference data served by the API.
const locationsSlice = createSlice({
  name: "locations",
  initialState,
  reducers: {
    fetchProvinces: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchProvincesSuccess: (
      state,
      action: PayloadAction<ApiResponseMultiple<Province>>,
    ) => {
      state.provinces = action.payload.items;
      state.isLoading = false;
    },
    fetchProvincesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const { fetchProvinces, fetchProvincesSuccess, fetchProvincesFailure } =
  locationsSlice.actions;

export default locationsSlice.reducer;
