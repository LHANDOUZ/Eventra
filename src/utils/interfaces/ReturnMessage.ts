export interface ReturnMessage<T = unknown> {
  message: string;
  success: boolean;
  data?: T[] | T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  token?: string;
}
