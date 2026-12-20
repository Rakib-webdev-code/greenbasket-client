"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import toast from "react-hot-toast";
import { z } from "zod";
import ProductImageField from "@/components/ProductImageField";
import {
  managerApi,
  type CategoryOption,
  type ManagerStore,
} from "@/lib/manager-api";

const productSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a product name").max(160),
    description: z.string().trim().min(1, "Enter a description").max(4000),
    image: z.url("Enter an image URL or upload an image"),
    category: z.string().min(1, "Choose a category"),
    price: z.coerce.number().positive("Price must be greater than zero"),
    discountPrice: z.union([
      z.literal(""),
      z.coerce.number().nonnegative("Discount cannot be negative"),
    ]),
    unit: z.string().trim().min(1, "Enter a unit").max(40),
    stock: z.coerce
      .number()
      .int("Stock must be a whole number")
      .nonnegative("Stock cannot be negative"),
  })
  .superRefine((value, context) => {
    if (value.discountPrice !== "" && value.discountPrice >= value.price) {
      context.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "Discount price must be lower than price",
      });
    }
  });

function FormSkeleton() {
  return (
    <div
      aria-label="Loading store details"
      className="grid animate-pulse grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div className="space-y-4 rounded-lg border border-light-outline-variant bg-white p-6 lg:col-span-5">
        <div className="h-7 w-44 rounded bg-light-surface-container" />
        <div className="aspect-[4/3] rounded-md bg-light-surface-container" />
        <div className="h-28 rounded-lg bg-light-surface-container" />
        <div className="h-12 rounded-md bg-light-surface-container" />
      </div>
      <div className="space-y-5 rounded-lg border border-light-outline-variant bg-white p-6 lg:col-span-7">
        <div className="h-7 w-52 rounded bg-light-surface-container" />
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-12 rounded-md bg-light-surface-container"
          />
        ))}
      </div>
    </div>
  );
}

export default function ManagerAddProductPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [store, setStore] = useState<ManagerStore | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadFormData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [storeResult, categoryResult] = await Promise.all([
        managerApi<{ store: ManagerStore }>("/manager/store"),
        managerApi<{ items: CategoryOption[] }>("/categories"),
      ]);
      setStore(storeResult.store);
      setCategories(categoryResult.items);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load store details",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadFormData();
  }, [loadFormData]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("image", imageUrl);
    const parsed = productSchema.safeParse(
      Object.fromEntries(formData.entries()),
    );
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ?? "Check the product details",
      );
      return;
    }
    const value = parsed.data;
    setSubmitting(true);
    try {
      await managerApi("/manager/products", {
        method: "POST",
        body: JSON.stringify({
          name: value.name,
          description: value.description,
          image: value.image,
          category: value.category,
          price: value.price,
          ...(value.discountPrice === ""
            ? {}
            : { discountPrice: value.discountPrice }),
          unit: value.unit,
          stock: value.stock,
        }),
      });
      toast.success("Product added to your store");
      formRef.current?.reset();
      setImageUrl("");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not add the product",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-8">
      {loading ? (
        <FormSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-white p-8 text-center"
        >
          <p className="text-label-lg text-light-error">{error}</p>
          <button
            type="button"
            onClick={() => void loadFormData()}
            className="mt-4 rounded-full border border-light-outline-variant px-5 py-2 text-label-md hover:bg-botanical-tint"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div>
            <p className="text-label-md uppercase text-light-on-surface-variant">
              Expand your catalog
            </p>
            <h2 className="mt-1 font-headline text-headline-lg">Add Product</h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Add a fresh item to{" "}
              <span className="font-semibold text-light-on-surface">
                {store?.name}
              </span>
              .
            </p>
          </div>
          <form
            ref={formRef}
            onSubmit={(event) => void submit(event)}
            className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <ProductImageField value={imageUrl} onChange={setImageUrl} />
            </div>
            <section className="flex flex-col gap-5 rounded-lg border border-light-outline-variant bg-white p-5 md:p-6 lg:col-span-7">
              <h3 className="border-b border-light-outline-variant pb-4 font-headline text-headline-md">
                Product Details
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-2 text-label-lg">
                  Category
                  <select
                    name="category"
                    required
                    defaultValue=""
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2 text-label-lg">
                  Store name
                  <input
                    value={store?.name ?? ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md text-light-on-surface-variant"
                  />
                </label>
              </div>
              <label className="block space-y-2 text-label-lg">
                Product name
                <input
                  name="name"
                  required
                  maxLength={160}
                  placeholder="Sweet oranges"
                  className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="block space-y-2 text-label-lg">
                Description
                <textarea
                  name="description"
                  required
                  maxLength={4000}
                  rows={3}
                  placeholder="Describe this fresh product…"
                  className="w-full resize-y rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-2 text-label-lg">
                  Price (৳)
                  <input
                    name="price"
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="320"
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-2 text-label-lg">
                  Discount price (৳)
                  <input
                    name="discountPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                  <span className="block text-label-md text-light-on-surface-variant">
                    Must be lower than the regular price.
                  </span>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-2 text-label-lg">
                  Unit
                  <input
                    name="unit"
                    required
                    maxLength={40}
                    placeholder="kg, dozen, piece…"
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-2 text-label-lg">
                  Stock quantity
                  <input
                    name="stock"
                    required
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-light-outline-variant pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href="/dashboard/manager/store"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint"
                >
                  Back to My Store
                </Link>
                <button
                  type="submit"
                  disabled={submitting || !imageUrl}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-light-primary px-7 text-label-lg text-white transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {
                    <span
                      aria-hidden="true"
                      className={`material-symbols-outlined ${submitting ? "animate-spin" : ""}`}
                    >
                      {submitting ? "progress_activity" : "add_circle"}
                    </span>
                  }
                  {submitting ? "Adding product…" : "Add Product"}
                </button>
              </div>
            </section>
          </form>
        </>
      )}
    </div>
  );
}
