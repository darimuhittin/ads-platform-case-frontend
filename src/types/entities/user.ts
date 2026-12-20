import { Listing } from "./listing";

export interface User {
  id: string;
  email: string;
  name?: string;
  isEmailVerified: boolean;
  listings: Listing[];
  createdAt: string;
  updatedAt: string;
}
