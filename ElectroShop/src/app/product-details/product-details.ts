import { Component, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Product } from '../models/product';
import { Product as ProductService } from '../services/product';
import { Cart as CartService } from '../services/cart';

@Component({
    selector: 'app-product-details',
    standalone: false,
    styleUrl: './product-details.css',
    templateUrl: './product-details.html',
})
export class ProductDetails {
    readonly product = signal<Product | undefined>(undefined);

    constructor(
        private route: ActivatedRoute,
        private productService: ProductService,
        private cartService: CartService
    ) {
        const id = this.route.snapshot.paramMap.get('id');

        if (id) {
            this.productService.getProductById(id).subscribe(data => {
                this.product.set(data);
            });
        }
    }

    addToCart(product: Product): void {
        this.cartService.add(product);
    }
}
