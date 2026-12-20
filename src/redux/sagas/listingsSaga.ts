import { takeLatest, put, call, all } from "redux-saga/effects";
import { PayloadAction } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import apiClient from "@/services/apiClient";
import {
  fetchListingsRequest,
  fetchListingsSuccess,
  fetchListingsFailure,
  fetchListingRequest,
  fetchListingSuccess,
  fetchListingFailure,
  createListingRequest,
  createListingSuccess,
  createListingFailure,
  updateListingRequest,
  updateListingSuccess,
  updateListingFailure,
  deleteListingRequest,
  deleteListingSuccess,
  deleteListingFailure,
  fetchMyListingsRequest,
  fetchMyListingsSuccess,
  fetchMyListingsFailure,
} from "../slices/listingsSlice";
import { navigate } from "@/services/navigationHelper";

// Workers
function* fetchListingsWorker(
  action: PayloadAction<{
    page?: number;
    categoryId?: string;
    provinceId?: string;
    districtId?: string;
    search?: string;
    userId?: string;
  }>,
) {
  try {
    const response = yield call(apiClient.getListings, action.payload);
    yield put(fetchListingsSuccess(response));
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      fetchListingsFailure(
        axiosError.response?.data?.message || "Failed to fetch listings",
      ),
    );
  }
}

function* fetchListingWorker(action: PayloadAction<string>) {
  try {
    const response = yield call(apiClient.getListingBySlug, action.payload);
    yield put(fetchListingSuccess(response));
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      fetchListingFailure(
        axiosError.response?.data?.message || "Failed to fetch listing",
      ),
    );
  }
}

function* createListingWorker(action: PayloadAction<FormData>) {
  try {
    const response = yield call(apiClient.createListing, action.payload);
    yield put(createListingSuccess(response));
    yield call(navigate, `/listings/${response.slug}`);
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      createListingFailure(
        axiosError.response?.data?.message || "Failed to create listing",
      ),
    );
  }
}

function* updateListingWorker(
  action: PayloadAction<{
    id: string;
    data: FormData;
  }>,
) {
  try {
    const { id, data }: { id: string; data: FormData } = action.payload;
    const response = yield call(apiClient.updateListing, id, data);
    yield put(updateListingSuccess(response));
    yield call(navigate, `/listings/${response.slug}`);
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      updateListingFailure(
        axiosError.response?.data?.message || "Failed to update listing",
      ),
    );
  }
}

function* deleteListingWorker(
  action: PayloadAction<{ id: string; redirectTo?: string }>,
) {
  try {
    const { id, redirectTo } = action.payload;
    yield call(apiClient.deleteListing, id);
    yield put(deleteListingSuccess(id));
    if (redirectTo) {
      yield call(navigate, redirectTo);
    }
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      deleteListingFailure(
        axiosError.response?.data?.message || "Failed to delete listing",
      ),
    );
  }
}

function* fetchMyListingsWorker() {
  try {
    const response = yield call(apiClient.getMyListings);
    yield put(fetchMyListingsSuccess(response.items));
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      fetchMyListingsFailure(
        axiosError.response?.data?.message || "Failed to fetch my listings",
      ),
    );
  }
}

// Watchers
export function* listingsSaga() {
  yield all([
    takeLatest(fetchListingsRequest.type, fetchListingsWorker),
    takeLatest(fetchListingRequest.type, fetchListingWorker),
    takeLatest(createListingRequest.type, createListingWorker),
    takeLatest(updateListingRequest.type, updateListingWorker),
    takeLatest(deleteListingRequest.type, deleteListingWorker),
    takeLatest(fetchMyListingsRequest.type, fetchMyListingsWorker),
  ]);
}
