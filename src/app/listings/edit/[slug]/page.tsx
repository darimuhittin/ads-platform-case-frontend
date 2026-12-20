"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/store";
import ListingForm from "@/components/listings/ListingForm";
import ListingFormSkeleton from "@/components/listings/ListingFormSkeleton";
import RequireAuth from "@/components/auth/RequireAuth";
import { fetchListingRequest } from "@/redux/slices/listingsSlice";

interface EditListingPageProps {
  params: {
    slug: string;
  };
}

function EditListing({ slug }: { slug: string }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { selectedListing } = useSelector((state: RootState) => state.listings);

  // selectedListing may still hold the previously viewed listing.
  const listing = selectedListing?.slug === slug ? selectedListing : null;
  const isOwner = Boolean(listing && user && listing.user.id === user.id);

  useEffect(() => {
    dispatch(fetchListingRequest(slug));
  }, [dispatch, slug]);

  useEffect(() => {
    if (listing && !isOwner) {
      router.replace(`/listings/${slug}`);
    }
  }, [listing, isOwner, slug, router]);

  if (!listing || !isOwner) {
    return <ListingFormSkeleton />;
  }

  return <ListingForm listing={listing} />;
}

export default function EditListingPage({ params }: EditListingPageProps) {
  return (
    <div className="container mx-auto py-10 px-4">
      <RequireAuth fallback={<ListingFormSkeleton />}>
        <EditListing slug={params.slug} />
      </RequireAuth>
    </div>
  );
}
