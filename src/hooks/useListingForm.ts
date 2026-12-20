import {
  createListingRequest,
  updateListingRequest,
} from "@/redux/slices/listingsSlice";
import { ListingFormValues, listingSchema } from "../schemas/listing";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, UseFormReturn } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { Listing } from "@/types/entities/listing";
import { fetchCategories } from "../redux/slices/categoriesSlice";
import { fetchProvinces } from "../redux/slices/locationsSlice";

const MAX_IMAGES = 5;
// Must match the backend upload limit.
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const useListingForm = (
  listing?: Listing,
): {
  form: UseFormReturn<ListingFormValues>;
  onSubmit: (values: ListingFormValues) => void;
  handleImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  removeImage: (image: string) => void;
  imagePreviews: string[];
} => {
  const [imagePreviews, setImagePreviews] = useState<string[]>(
    listing?.images || [],
  );
  const [addedImages, setAddedImages] = useState<{ file: File; url: string }[]>(
    [],
  );
  const [removedImages, setRemovedImages] = useState<string[]>([]);
  // Blob URLs created for previews; revoked when the form unmounts.
  const objectUrls = useRef<Set<string>>(new Set());

  const dispatch = useDispatch();

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: listing?.title || "",
      description: listing?.description || "",
      price: listing?.price ? listing.price.toString() : "",
      categoryId: listing?.category?.id || "",
      provinceId: listing?.province?.id || "",
      districtId: listing?.district?.id || "",
      images: listing?.images || [],
    },
  });

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  form.watch("provinceId");
  form.watch("districtId");

  const onSubmit = (values: ListingFormValues) => {
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("price", values.price);
    formData.append("categoryId", values.categoryId);
    formData.append("provinceId", values.provinceId);
    formData.append("districtId", values.districtId);

    if (addedImages.length > 0) {
      addedImages.forEach(({ file }) => {
        formData.append("newImages", file);
      });
    }

    if (removedImages.length > 0) {
      formData.append("imagesToDelete", removedImages.join(","));
    }

    if (listing) {
      dispatch(updateListingRequest({ id: listing.id, data: formData }));
    } else {
      dispatch(createListingRequest(formData));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: { file: File; url: string }[] = [];
    const newPreviews: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) {
        alert(`File ${file.name} is too large. Max size is 5 MB.`);
        continue;
      }

      if (imagePreviews.length + newPreviews.length >= MAX_IMAGES) {
        alert(`You can only upload a maximum of ${MAX_IMAGES} images.`);
        break;
      }

      const url = URL.createObjectURL(file);
      newFiles.push({ file, url });
      objectUrls.current.add(url);
      newPreviews.push(url);
    }

    setAddedImages((old) => [...old, ...newFiles]);
    setImagePreviews((old) => [...old, ...newFiles.map((file) => file.url)]);
  };

  const removeImage = (image: string) => {
    setImagePreviews((old) => old.filter((preview) => preview !== image));

    if (image.startsWith("blob:")) {
      // A new, not yet uploaded file: just drop it.
      URL.revokeObjectURL(image);
      objectUrls.current.delete(image);
      setAddedImages((old) => old.filter(({ url }) => url !== image));
    } else {
      // An image already saved on the listing: ask the API to delete it.
      setRemovedImages((old) => [...old, image]);
    }
  };

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchProvinces());
  }, [dispatch]);

  return { form, onSubmit, handleImageChange, removeImage, imagePreviews };
};

export default useListingForm;
