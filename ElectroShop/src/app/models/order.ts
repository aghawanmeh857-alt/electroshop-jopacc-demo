import { Customer } from './customer';
import { CartItem } from './cart-item';

export interface Order {
  id: number;
  customer: Customer;
  items: CartItem[];
  totalPrice: number;
  orderDate: Date;
  paymentMethod: string;
  paymentStatus: string;
}