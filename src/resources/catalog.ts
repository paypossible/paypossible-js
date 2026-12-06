/** The public product catalog, and carts. */
import type { PagePromise } from '../core/pagination.ts';
import { listPage } from '../core/pagination.ts';
import type { QueryParams, RequestOptions } from '../core/types.ts';
import type {
  Cart,
  CartCreate,
  CartReplace,
  CartUpdate,
  Category,
  Product,
} from '../generated/schemas.ts';
import { Resource } from './resource.ts';

export type ListProductsParams = QueryParams<'listProducts'>;
export type ListCategoriesParams = QueryParams<'listCategories'>;

/** Products. The catalog is public: credentials aren't sent. Responses may be cached for 5 minutes. */
export class Products extends Resource {
  /**
   * List active products; filter by `business` or `merchant` for one catalog.
   * Await for the first page, or `for await` over every product.
   * @see listProducts
   */
  list(params?: ListProductsParams, options?: RequestOptions): PagePromise<Product> {
    return listPage(this.http, 'listProducts', { query: params, options });
  }

  /**
   * Get a product.
   * @see getProduct
   */
  get(id: string, options?: RequestOptions): Promise<Product> {
    return this.data('getProduct', { path: { id }, options });
  }
}

/** Product categories. Public: credentials aren't sent. */
export class Categories extends Resource {
  /**
   * List categories. Await for the first page, or `for await` over every category.
   * @see listCategories
   */
  list(params?: ListCategoriesParams, options?: RequestOptions): PagePromise<Category> {
    return listPage(this.http, 'listCategories', { query: params, options });
  }

  /**
   * Get a category.
   * @see getCategory
   */
  get(id: string, options?: RequestOptions): Promise<Category> {
    return this.data('getCategory', { path: { id }, options });
  }
}

/** Shopping carts to finance, e.g. from a store checkout. */
export class Carts extends Resource {
  /**
   * Create a cart. Anonymous callers may create carts.
   * @see createCart
   */
  create(body: CartCreate, options?: RequestOptions): Promise<Cart> {
    return this.data('createCart', { body, options });
  }

  /**
   * Get a cart. Once a lead uses it, only callers who can see that lead can.
   * @see getCart
   */
  get(id: string, options?: RequestOptions): Promise<Cart> {
    return this.data('getCart', { path: { id }, options });
  }

  /**
   * Replace a cart. `items` is the complete list: items are matched by `id`,
   * items without one are added, and items left out are removed.
   * @see replaceCart
   */
  replace(id: string, body: CartReplace, options?: RequestOptions): Promise<Cart> {
    return this.data('replaceCart', { path: { id }, body, options });
  }

  /**
   * Update a cart. Only the fields sent change. Without `items` the items are
   * kept; with it, it is the complete list, matched by item `id`.
   * @see updateCart
   */
  update(id: string, body: CartUpdate, options?: RequestOptions): Promise<Cart> {
    return this.data('updateCart', { path: { id }, body, options });
  }
}
