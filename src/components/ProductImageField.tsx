"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import toast from "react-hot-toast";
import { managerApi } from "@/lib/manager-api";

type UploadResult = {
  url?: string;
  imageUrl?: string;
  image?: string | { url?: string };
};

export default function ProductImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const upload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WebP image");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be 3 MB or smaller");
      return;
    }
    setUploading(true);
    const data = new FormData();
    data.append("file", file);
    try {
      const result = await managerApi<UploadResult>("/upload/image", {
        method: "POST",
        body: data,
      });
      const imageUrl =
        result.imageUrl ??
        result.url ??
        (typeof result.image === "string" ? result.image : result.image?.url);
      if (!imageUrl) throw new Error("Upload did not return an image URL");
      onChange(imageUrl);
      toast.success("Image uploaded");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not upload image",
      );
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) void upload(file);
    event.currentTarget.value = "";
  };
  const onFileDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void upload(file);
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-light-outline-variant bg-white p-5 md:p-6">
      <h2 className="font-headline text-headline-md">Product Image</h2>
      <div className="aspect-[4/3] overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container">
        {value ? (
          <img
            src={value}
            alt="Product preview"
            className="size-full object-cover"
          />
        ) : (
          <div className="grid size-full place-items-center text-light-on-surface-variant">
            <span className="flex flex-col items-center gap-2 text-center">
              {
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-4xl"
                >
                  image
                </span>
              }
              <span className="text-label-md">
                Product preview will appear here
              </span>
            </span>
          </div>
        )}
      </div>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onFileDrop}
        className={`flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-5 text-center transition-colors ${dragging ? "border-light-primary bg-botanical-tint" : "border-light-outline-variant bg-light-surface hover:border-light-primary"}`}
      >
        <span className="grid size-10 place-items-center rounded-full bg-botanical-tint text-on-botanical-tint">
          {
            <span aria-hidden="true" className="material-symbols-outlined">
              cloud_upload
            </span>
          }
        </span>
        <span className="text-label-lg">
          {uploading ? "Uploading image…" : "Drop image here or browse"}
        </span>
        <span className="text-body-md text-light-on-surface-variant">
          JPG, PNG or WebP up to 3 MB
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={onFileChange}
          className="sr-only"
          aria-label="Choose a product image"
        />
      </label>
      <div className="border-t border-light-outline-variant pt-4">
        <label
          htmlFor="product-image-url"
          className="mb-2 block text-label-md text-light-on-surface-variant"
        >
          Or paste an image URL
        </label>
        <input
          id="product-image-url"
          type="url"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://images.example.com/produce.jpg"
          className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
        />
      </div>
    </section>
  );
}
