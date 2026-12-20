import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ApiResponseMultiple } from "@/types/api";
import { Category } from "@/types/entities/category";
import { CategoriesState } from "@/types/redux/categories";

const initialState: CategoriesState = {
  categories: [],
  isLoading: false,
  error: null,
};

// Categories are read-only reference data served by the API.
const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    fetchCategories: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchCategoriesSuccess: (
      state,
      action: PayloadAction<ApiResponseMultiple<Category>>,
    ) => {
      state.categories = action.payload.items;
      state.isLoading = false;
    },
    fetchCategoriesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchCategories,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
} = categoriesSlice.actions;

export default categoriesSlice.reducer;
