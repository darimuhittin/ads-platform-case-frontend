import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { API_URL } from "./config";

const UPLOADED_IMAGE_PREFIX = "real:";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Listings store uploaded photos as "real:<file>" (served by the API) and
 * seeded photos as absolute URLs.
 */
export function getImageUrl(image: string) {
  if (image.startsWith(UPLOADED_IMAGE_PREFIX)) {
    return `${API_URL}/uploads/${image.slice(UPLOADED_IMAGE_PREFIX.length)}`;
  }
  return image;
}
