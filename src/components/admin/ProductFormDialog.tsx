import { useEffect, useState, type ChangeEvent } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCategoriesSync } from "@/services/api";
import type { Product, ProductSpecification, ProductVariant } from "@/types";

export interface ProductFormValues {
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number | undefined;
  categoryId: string;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  status: Product["status"];
  featured: boolean;
  bestSeller: boolean;
  specifications: ProductSpecification[];
  variants: ProductVariant[];
}

const emptyValues: ProductFormValues = {
  name: "",
  shortDescription: "",
  description: "",
  price: 0,
  compareAtPrice: undefined,
  categoryId: getCategoriesSync()[0]?.id ?? "cat_home",
  images: [],
  rating: 0,
  reviewCount: 0,
  stock: 0,
  status: "draft",
  featured: false,
  bestSeller: false,
  specifications: [],
  variants: [],
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}

export function ProductFormDialog({ open, onOpenChange, product, onSubmit }: Props) {
  const categories = getCategoriesSync();
  const [values, setValues] = useState<ProductFormValues>(emptyValues);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (product) {
      setValues({
        name: product.name,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        categoryId: product.categoryId,
        images: product.images,
        rating: product.rating,
        reviewCount: product.reviewCount,
        stock: product.stock,
        status: product.status,
        featured: product.featured,
        bestSeller: product.bestSeller,
        specifications: product.specifications,
        variants: product.variants,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, product]);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    files.forEach((file) => {
      if (file.size > 2_000_000) {
        toast.error(`${file.name} is larger than 2 MB`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => set("images", [...values.images, String(reader.result)]);
      reader.readAsDataURL(file);
    });
    event.target.value = "";
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next["name"] = "Name is required";
    if (values.shortDescription.trim().length < 5) next["shortDescription"] = "Add a short description";
    if (values.price <= 0) next["price"] = "Price must be greater than 0";
    if (values.stock < 0) next["stock"] = "Stock cannot be negative";
    if (values.images.length === 0) next["images"] = "Add at least one image";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSubmit(values);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "New product"}</DialogTitle>
          <DialogDescription>
            Everything here is editable without touching code — images, pricing, stock and visibility.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-name">Name</Label>
              <Input id="p-name" value={values.name} onChange={(e) => set("name", e.target.value)} />
              {errors["name"] ? <p className="text-xs text-destructive">{errors["name"]}</p> : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-short">Short description</Label>
              <Input
                id="p-short"
                value={values.shortDescription}
                onChange={(e) => set("shortDescription", e.target.value)}
              />
              {errors["shortDescription"] ? (
                <p className="text-xs text-destructive">{errors["shortDescription"]}</p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-desc">Full description</Label>
              <Textarea
                id="p-desc"
                rows={4}
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-price">Price</Label>
              <Input
                id="p-price"
                type="number"
                min={0}
                step="0.01"
                value={values.price}
                onChange={(e) => set("price", Number(e.target.value))}
              />
              {errors["price"] ? <p className="text-xs text-destructive">{errors["price"]}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-compare">Compare-at price (optional)</Label>
              <Input
                id="p-compare"
                type="number"
                min={0}
                step="0.01"
                value={values.compareAtPrice ?? ""}
                onChange={(e) =>
                  set("compareAtPrice", e.target.value === "" ? undefined : Number(e.target.value))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-category">Category</Label>
              <Select value={values.categoryId} onValueChange={(v) => set("categoryId", v)}>
                <SelectTrigger id="p-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-stock">Stock</Label>
              <Input
                id="p-stock"
                type="number"
                min={0}
                value={values.stock}
                onChange={(e) => set("stock", Number(e.target.value))}
              />
              {errors["stock"] ? <p className="text-xs text-destructive">{errors["stock"]}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-rating">Rating (0–5)</Label>
              <Input
                id="p-rating"
                type="number"
                min={0}
                max={5}
                step="0.1"
                value={values.rating}
                onChange={(e) => set("rating", Number(e.target.value))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-reviews">Review count</Label>
              <Input
                id="p-reviews"
                type="number"
                min={0}
                value={values.reviewCount}
                onChange={(e) => set("reviewCount", Number(e.target.value))}
              />
            </div>
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Images</Label>
            <div className="flex flex-wrap gap-3">
              {values.images.map((image, index) => (
                <div key={index} className="relative">
                  <img src={image} alt="" className="size-20 rounded-lg border border-border object-cover" />
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() =>
                      set(
                        "images",
                        values.images.filter((_, i) => i !== index),
                      )
                    }
                    className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
              <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:border-primary">
                <Upload className="size-4" />
                Upload
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
              </label>
            </div>
            {errors["images"] ? <p className="text-xs text-destructive">{errors["images"]}</p> : null}
            <div className="flex gap-2">
              <Input
                placeholder="…or paste an image URL and press Add"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const input = e.currentTarget;
                    if (input.value.trim()) {
                      set("images", [...values.images, input.value.trim()]);
                      input.value = "";
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* Specifications */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Specifications</Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => set("specifications", [...values.specifications, { label: "", value: "" }])}
              >
                <Plus className="size-4" /> Add
              </Button>
            </div>
            {values.specifications.map((spec, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder="Label"
                  value={spec.label}
                  onChange={(e) =>
                    set(
                      "specifications",
                      values.specifications.map((s, i) =>
                        i === index ? { ...s, label: e.target.value } : s,
                      ),
                    )
                  }
                />
                <Input
                  placeholder="Value"
                  value={spec.value}
                  onChange={(e) =>
                    set(
                      "specifications",
                      values.specifications.map((s, i) =>
                        i === index ? { ...s, value: e.target.value } : s,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove specification"
                  onClick={() =>
                    set(
                      "specifications",
                      values.specifications.filter((_, i) => i !== index),
                    )
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Variants */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Variants</Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  set("variants", [
                    ...values.variants,
                    { id: `var_${Date.now()}`, name: "", options: [] },
                  ])
                }
              >
                <Plus className="size-4" /> Add
              </Button>
            </div>
            {values.variants.map((variant, index) => (
              <div key={variant.id} className="flex gap-2">
                <Input
                  placeholder="Name (e.g. Color)"
                  value={variant.name}
                  onChange={(e) =>
                    set(
                      "variants",
                      values.variants.map((v, i) => (i === index ? { ...v, name: e.target.value } : v)),
                    )
                  }
                />
                <Input
                  placeholder="Options, comma separated"
                  value={variant.options.join(", ")}
                  onChange={(e) =>
                    set(
                      "variants",
                      values.variants.map((v, i) =>
                        i === index
                          ? { ...v, options: e.target.value.split(",").map((o) => o.trim()).filter(Boolean) }
                          : v,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove variant"
                  onClick={() =>
                    set(
                      "variants",
                      values.variants.filter((_, i) => i !== index),
                    )
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Flags */}
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
              Published
              <Switch
                checked={values.status === "published"}
                onCheckedChange={(checked) => set("status", checked ? "published" : "draft")}
              />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
              Featured
              <Switch checked={values.featured} onCheckedChange={(v) => set("featured", v)} />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
              Best seller
              <Switch checked={values.bestSeller} onCheckedChange={(v) => set("bestSeller", v)} />
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {product ? "Save changes" : "Create product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
