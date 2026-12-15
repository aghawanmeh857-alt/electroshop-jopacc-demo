import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Product } from '../models/product';
import { Product as ProductService } from '../services/product';

@Component({
    selector: 'app-products',
    standalone: false,
    styleUrl: './products.css',
    templateUrl: './products.html',
})
export class Products {
    readonly products = signal<Product[]>([]);
    readonly searchTerm = signal('');
    readonly sortOrder = signal('default');
    readonly selectedColor = signal('');
    readonly minPrice = signal<number | null>(null);
    readonly maxPrice = signal<number | null>(null);
    readonly availableOnly = signal(false);
    readonly discountedOnly = signal(false);
    readonly category = signal('');

    readonly colors = computed(() =>
        [...new Set(this.products().map(product => product.color))].sort()
    );

    readonly filteredProducts = computed(() => {
        const search = this.searchTerm().trim().toLowerCase();
        const color = this.selectedColor();
        const min = this.minPrice();
        const max = this.maxPrice();
        const category = this.category();

        const result = this.products().filter(product =>
            product.name.toLowerCase().includes(search) &&
            (!category || product.category === category) &&
            (!color || product.color === color) &&
            (min === null || product.price >= min) &&
            (max === null || product.price <= max) &&
            (!this.availableOnly() || product.isAvailable) &&
            (!this.discountedOnly() || product.discount > 0)
        );

        if (this.sortOrder() === 'low') {
            return result.sort((a, b) => a.price - b.price);
        }

        if (this.sortOrder() === 'high') {
            return result.sort((a, b) => b.price - a.price);
        }

        return result;
    });

    constructor(
        private productService: ProductService,
        private route: ActivatedRoute
    ) {
        this.productService.getProducts().subscribe(data => {
            this.products.set(data);
        });

        this.route.queryParamMap.subscribe(params => {
            const requested = params.get('category');
            this.category.set(
                requested === 'Smartphones' || requested === 'Laptops' ? requested : ''
            );
        });
    }

    setMinPrice(value: string): void {
        this.minPrice.set(this.parsePrice(value));
    }

    setMaxPrice(value: string): void {
        this.maxPrice.set(this.parsePrice(value));
    }

    private parsePrice(value: string): number | null {
        if (value.trim() === '') {
            return null;
        }

        const price = Number(value);
        return Number.isFinite(price) && price >= 0 ? price : null;
    }

    getDiscountedPrice(product: Product): number {
        return product.price - (product.price * product.discount / 100);
    }
}
