"use client";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import ListingCard from "./ListingCard";
import { IListingFilters, Listing } from "@/types/entities/listing";
import { fetchListingsRequest } from "@/redux/slices/listingsSlice";

import ListPagination from "@/components/shared/ListPagination";
import { fetchCategories } from "@/redux/slices/categoriesSlice";
import { fetchProvinces } from "@/redux/slices/locationsSlice";
import { clearFilters, setFilters } from "@/redux/slices/listingsSlice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useRouter, useSearchParams } from "next/navigation";
import ListingsListSkeleton from "./ListingsListSkeleton";

const FILTER_KEYS = ["search", "category", "province", "page"] as const;

/** Reads the active filters from the URL, which is their single source of truth. */
function filtersFromSearchParams(
  searchParams: URLSearchParams,
): IListingFilters {
  const filters: IListingFilters = { page: 1 };
  const page = Number(searchParams.get("page"));
  if (Number.isInteger(page) && page > 0) filters.page = page;
  for (const key of ["search", "category", "province"] as const) {
    const value = searchParams.get(key);
    if (value) filters[key] = value;
  }
  return filters;
}

const ListingsList: React.FC = () => {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    listings,
    isLoading,
    error,
    filters,
    currentPage,
    totalPages,
    totalListings,
  } = useSelector((state: RootState) => state.listings);

  // Fetch whenever the URL changes; the form fields edit a draft in Redux.
  useEffect(() => {
    const activeFilters = filtersFromSearchParams(searchParams);
    dispatch(setFilters(activeFilters));
    dispatch(fetchListingsRequest(activeFilters));
  }, [searchParams, dispatch]);

  const categories = useSelector(
    (state: RootState) => state.categories.categories,
  );
  const provinces = useSelector(
    (state: RootState) => state.locations.provinces,
  );

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProvinces());
  }, [dispatch]);

  const pushFilters = (next: IListingFilters) => {
    const params = new URLSearchParams();
    for (const key of FILTER_KEYS) {
      const value = next[key];
      if (value) params.set(key, String(value));
    }
    router.push(`/listings?${params.toString()}`);
  };

  const applyFilters = () => pushFilters({ ...filters, page: 1 });

  const handleClearFilters = () => {
    dispatch(clearFilters());
    router.push("/listings");
  };

  const handlePageChange = (pageNumber: number) => {
    pushFilters({ ...filtersFromSearchParams(searchParams), page: pageNumber });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount = (
    ["search", "category", "province"] as const
  ).filter((key) => Boolean(filters[key])).length;

  if (isLoading) {
    return <ListingsListSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6 text-white">
        Browse Advertisements
      </h2>

      {/* Filters */}
      <div className="p-4 rounded-lg shadow-md mb-6 bg-gray-800/60 border border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              type="text"
              placeholder="Search listings..."
              value={filters.search || ""}
              onChange={(e) => {
                dispatch(setFilters({ ...filters, search: e.target.value }));
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyFilters();
              }}
              className="w-full"
            />
          </div>
          <div className="flex-1">
            <Label htmlFor="category">Category</Label>
            <Select
              value={filters.category || ""}
              onValueChange={(value) => {
                dispatch(setFilters({ ...filters, category: value }));
              }}
            >
              <SelectTrigger className="w-full ">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <Label htmlFor="province">Province</Label>
            <Select
              value={filters.province || ""}
              onValueChange={(value) => {
                dispatch(setFilters({ ...filters, province: value }));
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a province" />
              </SelectTrigger>
              <SelectContent>
                {provinces?.map((province) => (
                  <SelectItem key={province.id} value={province.slug}>
                    {province.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-0 self-end">
            <Button onClick={applyFilters} className="ml-2">
              Apply Filters
            </Button>
          </div>

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <div className="flex-0 self-end">
              <Button onClick={handleClearFilters} variant="outline">
                Clear Filters ({activeFilterCount})
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <p>{error}</p>
        </div>
      )}

      <>
        {/* Results count */}
        <p className="text-white mb-4">
          {totalListings}{" "}
          {totalListings === 1 ? "advertisement" : "advertisements"} found
        </p>

        {/* Ads grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {listings.map((listing: Listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>

        {/* Pagination */}
        <ListPagination
          currentPage={currentPage}
          totalPages={totalPages}
          handlePageChange={handlePageChange}
          itemsLength={listings.length}
        />
      </>
    </div>
  );
};

export default ListingsList;
