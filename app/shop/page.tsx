"use client";

import { Suspense, useEffect, useState, type ComponentProps } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import ProductCard from "../../components/ProductCard";
import ProductCardSkeleton from "../../components/ProductCardSkeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Product = ComponentProps<typeof ProductCard>["product"];
type Category = { _id: string; name: string; slug: string };
type Sort = "newest" | "price_asc" | "price_desc" | "name_asc";

type ProductsResponse = {
  success: boolean;
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const SORT_OPTIONS: Record<Sort, string> = {
  newest: "Newest",
  price_asc: "Price low-high",
  price_desc: "Price high-low",
  name_asc: "Name A-Z",
};

function ProductGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {children}
    </div>
  );
}

function LoadingGrid() {
  return (
    <ProductGrid>
      {Array.from({ length: 12 }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </ProductGrid>
  );
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [categories, setCategories] = useState<Category[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<Sort>("newest");
  const [items, setItems] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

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
        setCategories(data.items);
      } catch {
        // Categories are optional for the listing.
      }
    }

    loadCategories();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search) {
        params.set("search", search);
      }
      if (category) {
        params.set("category", category);
      }
      if (minPrice.trim() !== "") {
        params.set("minPrice", minPrice);
      }
      if (maxPrice.trim() !== "") {
        params.set("maxPrice", maxPrice);
      }
      if (inStock) {
        params.set("inStock", "true");
      }
      params.set("sort", sort);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load products");
        }
        const data = (await response.json()) as ProductsResponse;
        setItems(data.items);
        setTotalPages(data.totalPages);
        setError(false);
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

    loadProducts();
    return () => controller.abort();
  }, [page, search, category, minPrice, maxPrice, inStock, sort, retry]);

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    setSort("newest");
    setPage(1);
    router.replace("/shop");
  }

  function renderFilters() {
    return (
      <div className="flex flex-col gap-5">
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-medium">
            Search
            <Input
              placeholder="Search products"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>
          <button type="submit" className="sr-only">
            Search
          </button>
        </form>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Category</span>
          <Button
            variant={category === "" ? "default" : "ghost"}
            className="justify-start"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
          >
            All categories
          </Button>
          {categories.map((item) => (
            <Button
              key={item._id}
              variant={category === item._id ? "default" : "ghost"}
              className="justify-start"
              onClick={() => {
                setCategory(item._id);
                setPage(1);
              }}
            >
              {item.name}
            </Button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Price</span>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              placeholder="Min"
              aria-label="Minimum price"
              value={minPrice}
              onChange={(event) => {
                setMinPrice(event.target.value);
                setPage(1);
              }}
            />
            <Input
              type="number"
              min="0"
              placeholder="Max"
              aria-label="Maximum price"
              value={maxPrice}
              onChange={(event) => {
                setMaxPrice(event.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={inStock}
            onCheckedChange={(checked) => {
              setInStock(checked);
              setPage(1);
            }}
          />
          In stock only
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Sort by</span>
          <Select
            items={SORT_OPTIONS}
            value={sort}
            onValueChange={(value) => {
              setSort(
                typeof value === "string" && value in SORT_OPTIONS
                  ? (value as Sort)
                  : "newest",
              );
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORT_OPTIONS) as Sort[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {SORT_OPTIONS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" onClick={clearFilters}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">
        Shop Fresh Groceries
      </h1>

      <Collapsible className="mb-6 md:hidden">
        <CollapsibleTrigger
          render={<Button variant="outline" className="w-full justify-between" />}
        >
          Filters
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4">
          {renderFilters()}
        </CollapsibleContent>
      </Collapsible>

      <div className="flex flex-col gap-6 md:flex-row">
        <aside className="hidden w-56 shrink-0 md:block">{renderFilters()}</aside>

        <div className="min-w-0 flex-1">
          {loading ? (
            <LoadingGrid />
          ) : error ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
              <p className="text-muted-foreground">Failed to load products.</p>
              <Button
                variant="outline"
                onClick={() => setRetry((value) => value + 1)}
              >
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
              <p className="text-muted-foreground">No products found</p>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <ProductGrid>
              {items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </ProductGrid>
          )}

          {!loading && !error && items.length > 0 && (
          <Pagination className="mt-10">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={page <= 1}
                  className={
                    page <= 1 ? "pointer-events-none opacity-50" : undefined
                  }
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
                    page >= totalPages
                      ? "pointer-events-none opacity-50"
                      : undefined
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
        </div>
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
          <h1 className="mb-8 text-3xl font-bold text-deepgreen">
            Shop Fresh Groceries
          </h1>
          <LoadingGrid />
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
