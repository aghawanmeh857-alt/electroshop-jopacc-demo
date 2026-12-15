import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Product as ProductModel } from '../models/product';

@Injectable({ providedIn: 'root' })
export class Product {
  private readonly http = inject(HttpClient);
  private readonly dataUrl = '/products.json';

  getProducts(): Observable<ProductModel[]> {
    return this.http.get<ProductModel[]>(this.dataUrl);
  }

  getProductById(id: string): Observable<ProductModel | undefined> {
    return this.getProducts().pipe(
      map((products) => products.find((product) => String(product.id) === id))
    );
  }
}
