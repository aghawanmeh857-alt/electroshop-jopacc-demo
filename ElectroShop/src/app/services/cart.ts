import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class Cart {
    readonly items = signal<CartItem[]>([]);

    readonly total = computed(() =>
        this.items().reduce(
            (sum, item) => sum + this.getUnitPrice(item.product) * item.quantity,
            0
        )
    );

    add(product: Product): void {
        if (!product.isAvailable) {
            return;
        }

        this.items.update(items => {
            const existing = items.find(item => item.product.id === product.id);

            if (existing) {
                return items.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...items, { product, quantity: 1 }];
        });
    }

    increase(productId: number): void {
        this.items.update(items =>
            items.map(item =>
                item.product.id === productId
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    }

    decrease(productId: number): void {
        this.items.update(items =>
            items
                .map(item =>
                    item.product.id === productId
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    }

    remove(productId: number): void {
        this.items.update(items =>
            items.filter(item => item.product.id !== productId)
        );
    }

    getUnitPrice(product: Product): number {
        return product.price - (product.price * product.discount / 100);
    }
}
