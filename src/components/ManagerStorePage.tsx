"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { EmptyState, formatBDT, StatusBadge } from "@/components/CatalogUI";
import { managerApi, type ManagerProduct } from "@/lib/manager-api";

function ProductRowsSkeleton() {
  return (
    <div aria-label="Loading products" className="animate-pulse space-y-3 p-4">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-2 gap-4 rounded-md bg-light-surface-container p-4 sm:grid-cols-5"
        >
          <div className="col-span-2 h-10 rounded bg-white sm:col-span-1" />
          <div className="h-10 rounded bg-white" />
          <div className="h-10 rounded bg-white" />
          <div className="h-10 rounded bg-white" />
          <div className="h-10 rounded bg-white" />
        </div>
      ))}
    </div>
  );
}

export default function ManagerStorePage() {
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<ManagerProduct | null>(null);
  const [removing, setRemoving] = useState<ManagerProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await managerApi<{ items: ManagerProduct[] }>(
        "/manager/products",
      );
      setProducts(result.items);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load your products",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const price = Number(form.get("price"));
    const discountText = String(form.get("discountPrice") ?? "").trim();
    const stock = Number(form.get("stock"));
    if (
      !name ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      toast.error("Enter a valid name, price, and whole stock quantity");
      return;
    }
    const discountPrice = discountText ? Number(discountText) : null;
    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice >= price)
    ) {
      toast.error("Discount price must be lower than the regular price");
      return;
    }
    setSaving(true);
    try {
      await managerApi(`/manager/products/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, price, discountPrice, stock }),
      });
      toast.success("Product updated");
      setEditing(null);
      await refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not update the product",
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async () => {
    if (!removing) return;
    setSaving(true);
    try {
      await managerApi(`/manager/products/${removing._id}`, {
        method: "DELETE",
      });
      toast.success("Product deleted");
      setRemoving(null);
      await refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not delete the product",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-label-md uppercase text-light-on-surface-variant">
            Catalog inventory
          </p>
          <h2 className="mt-1 font-headline text-headline-lg">
            Store Products
          </h2>
        </div>
        <Link
          href="/dashboard/manager/add-product"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white transition-colors hover:bg-light-primary-container"
        >
          {
            <span aria-hidden="true" className="material-symbols-outlined">
              add
            </span>
          }
          Add Product
        </Link>
      </div>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-white p-8 text-center"
        >
          <p className="text-label-lg text-light-error">{error}</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-4 rounded-full border border-light-outline-variant px-5 py-2 text-label-md hover:bg-botanical-tint"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="overflow-hidden rounded-lg border border-light-outline-variant bg-white">
          <ProductRowsSkeleton />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="Your catalog is empty"
          description="Add your first product to start building your store catalog."
          action={
            <Link
              href="/dashboard/manager/add-product"
              className="rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
            >
              Add a product
            </Link>
          }
        />
      ) : (
        <section
          aria-label="Store products"
          className="overflow-hidden rounded-lg border border-light-outline-variant bg-white"
        >
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead className="bg-light-surface">
                <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="hover:bg-light-surface-container-low"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="size-12 shrink-0 rounded-md bg-light-surface-container object-cover"
                        />
                        <span className="max-w-64 truncate text-title-md">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-body-md text-light-on-surface-variant">
                      {product.category?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col tabular-nums">
                        <span className="text-label-lg">
                          {formatBDT(product.discountPrice ?? product.price)}
                        </span>
                        {product.discountPrice != null && (
                          <del className="text-body-md text-light-on-surface-variant">
                            {formatBDT(product.price)}
                          </del>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={product.availability} />
                        <span className="text-label-md tabular-nums text-light-on-surface-variant">
                          {product.stock} units
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(product)}
                          className="min-h-10 rounded-full border border-light-outline-variant px-4 text-label-md hover:bg-botanical-tint"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoving(product)}
                          className="min-h-10 rounded-full border border-light-error/50 px-4 text-label-md text-light-error hover:bg-tangerine-tint"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-light-outline-variant md:hidden">
            {products.map((product) => (
              <article key={product._id} className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="size-14 shrink-0 rounded-md bg-light-surface-container object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-title-md">{product.name}</h3>
                    <p className="text-label-md text-light-on-surface-variant">
                      {product.category?.name ?? "Uncategorized"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-label-lg">
                        {formatBDT(product.discountPrice ?? product.price)}
                      </span>
                      {product.discountPrice != null && (
                        <del className="text-label-md text-light-on-surface-variant">
                          {formatBDT(product.price)}
                        </del>
                      )}
                    </div>
                    <StatusBadge status={product.availability} />
                    <span className="text-label-md text-light-on-surface-variant">
                      {product.stock} units
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(product)}
                      className="min-h-10 rounded-full border border-light-outline-variant px-4 text-label-md hover:bg-botanical-tint"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setRemoving(product)}
                      className="min-h-10 rounded-full border border-light-error/50 px-4 text-label-md text-light-error hover:bg-tangerine-tint"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {editing && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving)
              setEditing(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
            className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-white p-6 shadow-2xl"
          >
            <h2
              id="edit-product-title"
              className="font-headline text-headline-md"
            >
              Edit product
            </h2>
            <p className="mt-1 text-body-md text-light-on-surface-variant">
              Update your catalog details.
            </p>
            <form
              onSubmit={(event) => void saveProduct(event)}
              className="mt-5 space-y-4"
            >
              <label className="block space-y-2 text-label-lg">
                Product name
                <input
                  name="name"
                  required
                  defaultValue={editing.name}
                  className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-2 text-label-lg">
                  Price
                  <input
                    name="price"
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    defaultValue={editing.price}
                    className="w-full rounded-md border border-light-outline-variant bg-white px-3 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-2 text-label-lg">
                  Discount
                  <input
                    name="discountPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editing.discountPrice ?? ""}
                    placeholder="None"
                    className="w-full rounded-md border border-light-outline-variant bg-white px-3 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-2 text-label-lg">
                  Stock
                  <input
                    name="stock"
                    required
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={editing.stock}
                    className="w-full rounded-md border border-light-outline-variant bg-white px-3 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditing(null)}
                  className="min-h-11 rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 rounded-full bg-light-primary px-6 text-label-lg text-white hover:bg-light-primary-container disabled:cursor-wait disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {removing && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving)
              setRemoving(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="w-full max-w-md rounded-xl border border-light-outline-variant bg-white p-6 shadow-2xl"
          >
            <span className="grid size-12 place-items-center rounded-full bg-tangerine-tint text-light-error">
              {
                <span aria-hidden="true" className="material-symbols-outlined">
                  delete
                </span>
              }
            </span>
            <h2
              id="delete-product-title"
              className="mt-4 font-headline text-headline-md"
            >
              Delete this product?
            </h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              <strong>{removing.name}</strong> will be removed from your store
              catalog.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setRemoving(null)}
                className="min-h-11 rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint disabled:opacity-40"
              >
                Keep product
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void deleteProduct()}
                className="min-h-11 rounded-full bg-light-error px-5 text-label-lg text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-50"
              >
                {saving ? "Deleting…" : "Delete product"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
