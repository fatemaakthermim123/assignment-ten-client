"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "../../../../../context/AuthContext";
import { authFetch } from "../../../../../lib/api";

type Category = { _id: string; name: string };

type Product = {
  _id: string;
  name: string;
  description: string;
  image: string;
  categoryId: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
};

const UNITS = ["kg", "gram", "litre", "ml", "piece", "dozen", "pack"] as const;

function EditProductForm({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as {
          success: boolean;
          items: Category[];
        };
        if (!controller.signal.aborted) {
          setCategories(data.items);
        }
      } catch {
        // Leave the category selector empty when categories cannot load.
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      try {
        const response = await authFetch(`/api/manager/products/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load product");
        }
        const data = (await response.json()) as {
          success: boolean;
          product: Product;
        };
        if (!controller.signal.aborted) {
          const product = data.product;
          setName(product.name);
          setDescription(product.description);
          setCategoryId(product.categoryId);
          setPrice(String(product.price));
          setDiscountPrice(
            product.discountPrice === null ? "" : String(product.discountPrice),
          );
          setUnit(product.unit);
          setStock(String(product.stock));
          setImageUrl(product.image);
        }
      } catch {
        if (!controller.signal.aborted) {
          toast.error("Failed to load product");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [id]);

  async function handleSubmit(): Promise<void> {
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedDiscount = discountPrice.trim() === "" ? null : Number(discountPrice);

    if (
      !name.trim() ||
      !description.trim() ||
      !categoryId ||
      !unit ||
      price.trim() === "" ||
      stock.trim() === "" ||
      !imageUrl
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      toast.error("Price must be a number of 0 or more");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      toast.error("Stock Quantity must be a whole number of 0 or more");
      return;
    }
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) || parsedDiscount < 0 || parsedDiscount >= parsedPrice)
    ) {
      toast.error("Discount Price must be less than Price");
      return;
    }

    setStatus(imageDataUrl ? "Uploading..." : "Saving...");
    try {
      let finalImageUrl = imageUrl;
      if (imageDataUrl) {
        const uploadResponse = await authFetch("/api/upload", {
          method: "POST",
          body: JSON.stringify({ image: imageDataUrl }),
        });
        const uploadData = (await uploadResponse.json().catch(() => ({}))) as {
          url?: string;
          message?: string;
        };
        if (!uploadResponse.ok || !uploadData.url) {
          throw new Error(uploadData.message ?? "Image upload failed");
        }
        finalImageUrl = uploadData.url;
      }

      setStatus("Saving...");
      const response = await authFetch(`/api/manager/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          image: finalImageUrl,
          categoryId,
          price: parsedPrice,
          discountPrice: parsedDiscount,
          unit,
          stock: parsedStock,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "Failed to update product");
      }

      toast.success("Product updated successfully");
      router.push("/manager/products");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update product");
    } finally {
      setStatus("");
    }
  }

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center py-20">
        <Spinner className="size-8" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-deepgreen">Edit Product</h1>

      <Card>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <CardContent className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  readOnly
                  value={user?.storeName ?? ""}
                  placeholder="No store assigned"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Product name"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Product description"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={categoryId}
                  onValueChange={(value) =>
                    setCategoryId(typeof value === "string" ? value : "")
                  }
                >
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue placeholder="Select a category">
                      {categories.find((category) => category._id === categoryId)?.name ??
                        "Select a category"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="unit">Unit</Label>
                <Select
                  value={unit}
                  onValueChange={(value) => setUnit(typeof value === "string" ? value : "")}
                >
                  <SelectTrigger id="unit" className="w-full">
                    <SelectValue placeholder="Select a unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="discountPrice">Discount Price (optional)</Label>
                <Input
                  id="discountPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountPrice}
                  onChange={(event) => setDiscountPrice(event.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="stock">Stock Quantity</Label>
              <Input
                id="stock"
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="0"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="image">Product Image</Label>
              <Input
                id="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) {
                    setImageDataUrl(null);
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    setImageDataUrl(
                      typeof reader.result === "string" ? reader.result : null,
                    );
                  };
                  reader.readAsDataURL(file);
                }}
              />
              {(imageDataUrl ?? imageUrl) ? (
                <Image
                  src={imageDataUrl ?? imageUrl}
                  alt="Product preview"
                  width={160}
                  height={160}
                  unoptimized
                  className="rounded-lg object-cover"
                />
              ) : (
                <p className="text-sm text-muted-foreground">No image</p>
              )}
            </div>
          </CardContent>

          <CardFooter>
            <Button type="submit" disabled={status !== ""}>
              {status || "Save Changes"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}

function EditProduct() {
  const params = useParams<{ id: string }>();
  const rawId = params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  return <EditProductForm id={id} />;
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-20">
          <Spinner className="size-8" />
        </div>
      }
    >
      <EditProduct />
    </Suspense>
  );
}
