"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authFetch } from "../../../lib/api";

type Product = {
  _id: string;
  name: string;
  image: string;
  categoryName: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
};

type ProductsResponse = {
  success: boolean;
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function AvailabilityBadge({ stock }: { stock: number }) {
  return stock > 0 ? (
    <Badge variant="default">In stock</Badge>
  ) : (
    <Badge variant="destructive">Out of stock</Badge>
  );
}

function ProductImage({ src, name }: { src: string; name: string }) {
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
      {src ? (
        <Image src={src} alt={name} fill unoptimized sizes="48px" className="object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
          No image
        </span>
      )}
    </div>
  );
}

function ProductActions({ id, onDelete }: { id: string; onDelete: () => void }) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        render={<Link href={`/manager/products/edit/${id}`} />}
      >
        Edit
      </Button>
      <Button variant="destructive" size="sm" type="button" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}

function LoadingTable() {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Discount</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Availability</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }, (_, index) => (
            <TableRow key={index}>
              {Array.from({ length: 9 }, (_, cell) => (
                <TableCell key={cell}>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function LoadingCards() {
  return (
    <div className="space-y-3 md:hidden">
      {Array.from({ length: 5 }, (_, index) => (
        <Card key={index}>
          <CardContent className="flex gap-3 py-4">
            <Skeleton className="size-12 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ManagerProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page) });
      if (search.trim() !== "") {
        params.set("search", search.trim());
      }

      try {
        const response = await authFetch(
          `/api/manager/products?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load products");
        }
        const data = (await response.json()) as ProductsResponse;
        if (!controller.signal.aborted) {
          setItems(data.items);
          setTotalPages(data.totalPages);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setItems([]);
          setTotalPages(0);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();
    return () => controller.abort();
  }, [page, search, retry]);

  async function confirmDelete(): Promise<void> {
    if (!deleting || isDeleting) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await authFetch(`/api/manager/products/${deleting._id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message ?? "Failed to delete product");
      }

      toast.success("Product deleted successfully");
      setDeleting(null);
      setRetry((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-deepgreen">My Products</h1>
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search products"
          aria-label="Search products"
          className="sm:w-64"
        />
      </div>

      {loading ? (
        <>
          <LoadingTable />
          <LoadingCards />
        </>
      ) : error ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Failed to load products.
        </p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
          <p className="text-muted-foreground">No products found.</p>
          <Button render={<Link href="/manager/products/add" />}>Add Product</Button>
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Availability</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <ProductImage src={product.image} name={product.name} />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.categoryName}</TableCell>
                    <TableCell>{product.price.toFixed(2)}</TableCell>
                    <TableCell>
                      {product.discountPrice !== null &&
                      product.discountPrice < product.price
                        ? product.discountPrice.toFixed(2)
                        : "—"}
                    </TableCell>
                    <TableCell>{product.unit}</TableCell>
                    <TableCell>{product.stock}</TableCell>
                    <TableCell>
                      <AvailabilityBadge stock={product.stock} />
                    </TableCell>
                    <TableCell>
                      <ProductActions
                      id={product._id}
                      onDelete={() => setDeleting(product)}
                    />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((product) => (
              <Card key={product._id}>
                <CardContent className="flex flex-col gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <ProductImage src={product.image} name={product.name} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {product.categoryName}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span>Price: {product.price.toFixed(2)}</span>
                    <span>
                      Discount:{" "}
                      {product.discountPrice !== null &&
                      product.discountPrice < product.price
                        ? product.discountPrice.toFixed(2)
                        : "—"}
                    </span>
                    <span>Unit: {product.unit}</span>
                    <span>Stock: {product.stock}</span>
                  </div>
                  <AvailabilityBadge stock={product.stock} />
                  <ProductActions
                      id={product._id}
                      onDelete={() => setDeleting(product)}
                    />
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {!loading && !error && totalPages > 1 && (
        <Pagination className="mt-10">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (page > 1) {
                    setPage(page - 1);
                  }
                }}
              />
            </PaginationItem>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (number) => (
                <PaginationItem key={number}>
                  <PaginationLink
                    href="#"
                    isActive={number === page}
                    onClick={(event) => {
                      event.preventDefault();
                      setPage(number);
                    }}
                  >
                    {number}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages ? "pointer-events-none opacity-50" : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  if (page < totalPages) {
                    setPage(page + 1);
                  }
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleting(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleting?.name}&quot;? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void confirmDelete()}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
