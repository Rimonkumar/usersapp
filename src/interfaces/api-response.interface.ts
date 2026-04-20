/**
 * Standard API response interface.
 * All endpoints return responses in this format.
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
