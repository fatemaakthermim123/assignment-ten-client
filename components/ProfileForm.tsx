"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Mail, ShieldCheck, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "../context/AuthContext";
import { authFetch } from "../lib/api";
import { authClient } from "../lib/auth-client";

const CARD_HOVER =
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md";
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read the selected image"));
      }
    };
    reader.onerror = () => reject(new Error("Could not read the selected image"));
    reader.readAsDataURL(file);
  });
}

export default function ProfileForm() {
  const { user, loading, refresh } = useAuth();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setImage(user.image ?? "");
    }
  }, [user]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Unsupported image type. Choose a JPEG, PNG or WebP image.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image is too large. Choose a file of 2 MB or smaller.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!user || saving) {
      return;
    }

    setSaving(true);
    try {
      let finalImage = image.trim() || null;
      if (selectedFile) {
        const dataUrl = await readFileAsDataUrl(selectedFile);
        const uploadResponse = await authFetch("/api/upload", {
          method: "POST",
          body: JSON.stringify({ image: dataUrl }),
        });
        const uploadData = (await uploadResponse.json().catch(() => ({}))) as {
          url?: string;
          message?: string;
        };
        if (!uploadResponse.ok || !uploadData.url) {
          throw new Error(uploadData.message ?? "Image upload failed");
        }
        finalImage = uploadData.url;
      }

      const result = await authClient.updateUser({
        name,
        image: finalImage,
      });
      if (result.error) {
        throw new Error(result.error.message ?? "Failed to update profile");
      }

      toast.success("Profile updated");
      setSelectedFile(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user) {
    return (
      <Card className={`w-full max-w-4xl ${CARD_HOVER}`}>
        <CardContent className="flex justify-center py-12">
          <Spinner className="size-8" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl space-y-6">
      <Card className={`overflow-hidden py-0 ${CARD_HOVER}`}>
        <div className="relative h-[140px] w-full overflow-hidden md:h-[200px]">
          <Image
            src="/profile-banner.png"
            alt="GreenBasket"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-deepgreen/40" />
          <span className="absolute left-6 top-5 text-xl font-bold tracking-tight text-white drop-shadow-sm">
            GreenBasket
          </span>
        </div>
        <CardContent className="relative px-6 pb-6">
          <div className="relative z-10 -mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="relative size-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-muted shadow-lg">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center bg-gradient-to-br from-deepgreen to-primary text-4xl font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="pb-1">
                <h2 className="text-2xl font-bold text-deepgreen">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Badge
              variant="outline"
              className="w-fit border-primary/30 bg-primary/10 capitalize text-primary sm:mb-1"
            >
              {user.role}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className={CARD_HOVER}>
          <CardContent className="flex items-center gap-4 py-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <User className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Name
              </p>
              <p className="truncate font-semibold">{user.name}</p>
            </div>
          </CardContent>
        </Card>

        <Card className={CARD_HOVER}>
          <CardContent className="flex items-center gap-4 py-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Email
              </p>
              <p className="truncate font-semibold">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card className={CARD_HOVER}>
          <CardContent className="flex items-center gap-4 py-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Role
              </p>
              <p className="truncate font-semibold capitalize">{user.role}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className={CARD_HOVER}>
        <CardHeader>
          <CardTitle className="text-deepgreen">Edit Profile</CardTitle>
          <CardDescription>Update your name and profile photo URL.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Name</Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-image">Photo URL</Label>
                <Input
                  id="profile-image"
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  placeholder="https://..."
                />
                <Input
                  id="profile-image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Upload profile photo"
                  onChange={handleFileChange}
                  className="text-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
