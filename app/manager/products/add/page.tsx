"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "../../../../context/AuthContext";
import { authFetch } from "../../../../lib/api";

type Category = { _id: string; name: string };

const UNITS = ["kg", "gram", "litre", "ml", "piece", "dozen", "pack"] as const;

function sanitizeDecimal(value: string): string {
  const [integerPart, ...fractionParts] = value.replace(/[^0-9.]/g, "").split(".");
  return fractionParts.length === 0
    ? integerPart
    : `${integerPart}.${fractionParts.join("")}`;
}

export default function AddProductPage() {
  const { user } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceText, setPriceText] = useState("");
  const [discountPriceText, setDiscountPriceText] = useState("");
  const [unit, setUnit] = useState("");
  const [stock, setStock] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("");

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

  async function handleSubmit(): Promise<void> {
    const parsedPrice = Number(priceText);
    const parsedStock = Number(stock);
    const parsedDiscount =
      discountPriceText.trim() === "" ? null : Number(discountPriceText);

    if (
      !name.trim() ||
      !description.trim() ||
      !categoryId ||
      !unit ||
      priceText.trim() === "" ||
      stock.trim() === "" ||
      !imageDataUrl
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

    setStatus("Uploading...");
    try {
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

      setStatus("Saving...");
      const response = await authFetch("/api/manager/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          image: uploadData.url,
          categoryId,
          price: parsedPrice,
          ...(parsedDiscount === null ? {} : { discountPrice: parsedDiscount }),
          unit,
          stock: parsedStock,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "Failed to add product");
      }

      toast.success("Product added successfully");
      setName("");
      setDescription("");
      setCategoryId("");
      setPriceText("");
      setDiscountPriceText("");
      setUnit("");
      setStock("");
      setImageDataUrl(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add product");
    } finally {
      setStatus("");
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-deepgreen">Add New Product</h1>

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
                  type="text"
                  inputMode="decimal"
                  value={priceText}
                  onChange={(event) => setPriceText(sanitizeDecimal(event.target.value))}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="discountPrice">Discount Price (optional)</Label>
                <Input
                  id="discountPrice"
                  type="text"
                  inputMode="decimal"
                  value={discountPriceText}
                  onChange={(event) =>
                    setDiscountPriceText(sanitizeDecimal(event.target.value))
                  }
                  placeholder="0.00"
                />
                {discountPriceText.trim() !== "" &&
                priceText.trim() !== "" &&
                Number(discountPriceText) >= Number(priceText) ? (
                  <p className="text-sm text-destructive">
                    Discount price must be less than price
                  </p>
                ) : null}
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
              {imageDataUrl ? (
                <Image
                  src={imageDataUrl}
                  alt="Product preview"
                  width={160}
                  height={160}
                  unoptimized
                  className="rounded-lg object-cover"
                />
              ) : null}
            </div>
          </CardContent>

          <CardFooter>
            <Button type="submit" disabled={status !== ""}>
              {status || "Add Product"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
