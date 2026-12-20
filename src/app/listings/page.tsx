import React, { Suspense } from "react";
import ListingsList from "@/components/listings/ListingsList";
import ListingsListSkeleton from "@/components/listings/ListingsListSkeleton";

export default function ListingsPage() {
  return (
    <div className="py-8">
      {/* ListingsList reads its filters from the URL (useSearchParams). */}
      <Suspense fallback={<ListingsListSkeleton />}>
        <ListingsList />
      </Suspense>
    </div>
  );
}
