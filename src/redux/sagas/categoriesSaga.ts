import { call, put, takeLatest } from "redux-saga/effects";
import { AxiosError } from "axios";
import apiClient from "@/services/apiClient";
import { ApiResponseMultiple } from "@/types/api";
import { Category } from "@/types/entities/category";
import {
  fetchCategories,
  fetchCategoriesFailure,
  fetchCategoriesSuccess,
} from "../slices/categoriesSlice";

function* fetchCategoriesWorker() {
  try {
    const response: ApiResponseMultiple<Category> = yield call(
      apiClient.getCategories,
    );
    yield put(fetchCategoriesSuccess(response));
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      fetchCategoriesFailure(
        axiosError.response?.data?.message || "Failed to fetch categories",
      ),
    );
  }
}

export function* categoriesSaga() {
  yield takeLatest(fetchCategories.type, fetchCategoriesWorker);
}
