import { Component, signal } from '@angular/core';
import { Cart as CartService } from '../services/cart';

@Component({
    selector: 'app-checkout',
    standalone: false,
    styleUrl: './checkout.css',
    templateUrl: './checkout.html',
})
export class Checkout {
    readonly testNumber = signal('');
    readonly paymentMessage = signal('');

    constructor(public cartService: CartService) {}

    setTestNumber(value: string): void {
        this.testNumber.set(value.trim());
        this.paymentMessage.set('');
    }

    simulatePayment(): void {
        if (this.cartService.items().length === 0) {
            return;
        }

        if (this.testNumber() === '0790000001') {
            this.paymentMessage.set('Demo successful. No real payment was made.');
        } else if (this.testNumber() === '0790000000') {
            this.paymentMessage.set('Demo failed. No real payment was made.');
        } else {
            this.paymentMessage.set('Enter one of the test numbers shown below.');
        }
    }
}
