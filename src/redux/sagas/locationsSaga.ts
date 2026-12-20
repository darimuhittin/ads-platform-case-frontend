import { call, put, takeLatest } from "redux-saga/effects";
import { AxiosError } from "axios";
import apiClient from "@/services/apiClient";
import { ApiResponseMultiple } from "@/types/api";
import { Province } from "@/types/entities/province";
import {
  fetchProvinces,
  fetchProvincesFailure,
  fetchProvincesSuccess,
} from "../slices/locationsSlice";

function* fetchProvincesWorker() {
  try {
    const response: ApiResponseMultiple<Province> = yield call(
      apiClient.getProvinces,
    );
    yield put(fetchProvincesSuccess(response));
  } catch (error) {
    const axiosError = error as AxiosError<{ message: string }>;
    yield put(
      fetchProvincesFailure(
        axiosError.response?.data?.message || "Failed to fetch provinces",
      ),
    );
  }
}

export function* locationsSaga() {
  yield takeLatest(fetchProvinces.type, fetchProvincesWorker);
}
