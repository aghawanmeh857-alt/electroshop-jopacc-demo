import { Component } from '@angular/core';
import { Cart as CartService } from '../services/cart';

@Component({
    selector: 'app-cart',
    standalone: false,
    styleUrl: './cart.css',
    templateUrl: './cart.html',
})
export class Cart {
    constructor(public cartService: CartService) {}
}
