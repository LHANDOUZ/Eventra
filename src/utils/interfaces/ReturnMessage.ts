export interface ReturnMessage<T = unknown> {
  message: string;
  success: boolean;
  data?: T[] | T;
}
