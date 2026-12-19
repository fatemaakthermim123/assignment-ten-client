"use client";

import { Suspense, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authClient } from "../../../lib/auth-client";

type Role = "customer" | "manager";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirect = searchParams.get("redirect");

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const longEnough = password.length >= 6;
  const passwordValid = hasUpper && hasLower && longEnough;
  const showPasswordErrors =
    !passwordValid && (attempted || password.length > 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (!passwordValid || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: photoURL,
        accountType: role,
        storeName,
      });

      if (error) {
        toast.error(error.message ?? "Registration failed");
        return;
      }

      toast.success("Account created successfully");
      router.push("/login");
    } catch {
      toast.error("Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect ?? "/",
      });
      if (error) {
        toast.error(error.message ?? "Google sign-in failed");
      }
    } catch {
      toast.error("Google sign-in failed");
    }
  }

  return (
    <main className="my-10 flex w-full items-center justify-center px-4 sm:my-14 sm:px-6 md:my-16 md:px-8">
      {/* Centered framed stage: image stays as background, card sits cleanly on the left */}
      <div className="group relative flex min-h-[680px] w-full max-w-6xl items-center overflow-hidden rounded-3xl border border-primary/25 bg-background/40 shadow-2xl">
        <Image
          src="/login-grocery.png"
          alt="GreenBasket groceries"
          fill
          priority
          className="object-cover object-right transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Light edge scrim so the transparent card stays legible without hiding the artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/25 via-black/10 to-transparent md:w-[62%]"
        />

        <div className="relative z-10 flex w-full items-center justify-start p-4 sm:p-6 md:w-[460px] md:shrink-0 md:p-8 lg:ml-6">
          <Card className="w-full border-white/45 bg-transparent py-0 shadow-xl backdrop-blur-md dark:border-white/20">
            <div className="flex flex-col justify-center px-6 py-7">
              <CardHeader className="px-0 pb-4">
                <CardTitle className="text-2xl text-deepgreen">
                  Create an account
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  Join GreenBasket today.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-3.5 px-0">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      placeholder="Your name"
                      className="border-white/50 bg-white/25 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      className="border-white/50 bg-white/25 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="photo">
                      Photo URL{" "}
                      <span className="font-normal text-foreground/70">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="photo"
                      type="url"
                      placeholder="https://..."
                      className="border-white/50 bg-white/25 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                      value={photoURL}
                      onChange={(event) => setPhotoURL(event.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        className="border-white/50 bg-white/25 pr-10 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-foreground/70 hover:text-foreground"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {showPasswordErrors && (
                      <ul className="space-y-1 text-xs text-destructive">
                        {!hasUpper && <li>At least one uppercase letter</li>}
                        {!hasLower && <li>At least one lowercase letter</li>}
                        {!longEnough && <li>At least 6 characters</li>}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        className="border-white/50 bg-white/25 pr-10 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                      />
                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        onClick={() => setShowConfirmPassword((value) => !value)}
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-foreground/70 hover:text-foreground"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={role}
                      onValueChange={(value) => setRole(value as Role)}
                    >
                      <SelectTrigger
                        id="role"
                        className="w-full border-white/50 bg-white/25 backdrop-blur-sm dark:bg-black/25"
                      >
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer">Normal User</SelectItem>
                        <SelectItem value="manager">Store Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {role === "manager" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="storeName">Store Name</Label>
                      <Input
                        id="storeName"
                        placeholder="Your store name"
                        className="border-white/50 bg-white/25 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                        value={storeName}
                        onChange={(event) => setStoreName(event.target.value)}
                        required
                      />
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account..." : "Create Account"}
                  </Button>

                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-white/40" />
                    <span className="text-xs text-foreground/75">or</span>
                    <span className="h-px flex-1 bg-white/40" />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-white/50 bg-white/20 backdrop-blur-sm hover:bg-white/35 dark:bg-black/25"
                    onClick={handleGoogleSignIn}
                  >
                    Continue with Google
                  </Button>
                </CardContent>

                <CardFooter className="justify-center px-0 pt-4 text-sm text-foreground/80">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="ml-1 font-medium text-primary hover:underline"
                  >
                    Login
                  </Link>
                </CardFooter>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
   
   
   
   
   // "use client";

// import { useState, type FormEvent } from "react";
// import { Eye, EyeOff } from "lucide-react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import toast from "react-hot-toast";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { authClient } from "../../../lib/auth-client";

// type Role = "customer" | "manager";

// export default function RegisterPage() {
//   const router = useRouter();
//   const [role, setRole] = useState<Role>("customer");
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [photoURL, setPhotoURL] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [storeName, setStoreName] = useState("");
//   const [attempted, setAttempted] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const hasUpper = /[A-Z]/.test(password);
//   const hasLower = /[a-z]/.test(password);
//   const longEnough = password.length >= 6;
//   const passwordValid = hasUpper && hasLower && longEnough;
//   const showPasswordErrors =
//     !passwordValid && (attempted || password.length > 0);

//   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setAttempted(true);
//     if (!passwordValid || isSubmitting) {
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const { error } = await authClient.signUp.email({
//         name,
//         email,
//         password,
//         image: photoURL,
//         accountType: role,
//         storeName,
//       });

//       if (error) {
//         toast.error(error.message ?? "Registration failed");
//         return;
//       }

//       toast.success("Account created successfully");
//       router.push("/login");
//     } catch {
//       toast.error("Registration failed");
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <main className="group relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12 md:px-12">
//       <Image
//         src="/login-grocery.png"
//         alt="GreenBasket groceries"
//         fill
//         priority
//         className="object-contain p-12 transition-transform duration-700 ease-out group-hover:scale-105 md:p-20"
//       />

//       <Card className="relative z-10 w-full max-w-md border-primary/40 bg-transparent py-0 shadow-none backdrop-blur-sm">
//         <div className="flex flex-col justify-center px-6 py-8">
//           <CardHeader className="px-0">
//             <CardTitle className="text-2xl text-deepgreen">
//               Create an account
//             </CardTitle>
//             <CardDescription>Join GreenBasket today.</CardDescription>
//           </CardHeader>

//           <form onSubmit={handleSubmit}>
//             <CardContent className="space-y-4 px-0">
//               <div className="space-y-2">
//                 <Label htmlFor="name">Name</Label>
//                 <Input
//                   id="name"
//                   placeholder="Your name"
//                   value={name}
//                   onChange={(event) => setName(event.target.value)}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="you@example.com"
//                   value={email}
//                   onChange={(event) => setEmail(event.target.value)}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="photo">
//                   Photo URL{" "}
//                   <span className="font-normal text-muted-foreground">
//                     (optional)
//                   </span>
//                 </Label>
//                 <Input
//                   id="photo"
//                   type="url"
//                   placeholder="https://..."
//                   value={photoURL}
//                   onChange={(event) => setPhotoURL(event.target.value)}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="password">Password</Label>
//                 <div className="relative">
//                   <Input
//                     id="password"
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Create a password"
//                     className="pr-10"
//                     value={password}
//                     onChange={(event) => setPassword(event.target.value)}
//                   />
//                   <button
//                     type="button"
//                     aria-label={showPassword ? "Hide password" : "Show password"}
//                     onClick={() => setShowPassword((value) => !value)}
//                     className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
//                   >
//                     {showPassword ? (
//                       <EyeOff className="size-4" />
//                     ) : (
//                       <Eye className="size-4" />
//                     )}
//                   </button>
//                 </div>
//                 {showPasswordErrors && (
//                   <ul className="space-y-1 text-xs text-destructive">
//                     {!hasUpper && <li>At least one uppercase letter</li>}
//                     {!hasLower && <li>At least one lowercase letter</li>}
//                     {!longEnough && <li>At least 6 characters</li>}
//                   </ul>
//                 )}
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="confirmPassword">Confirm Password</Label>
//                 <div className="relative">
//                   <Input
//                     id="confirmPassword"
//                     type={showConfirmPassword ? "text" : "password"}
//                     placeholder="Confirm your password"
//                     className="pr-10"
//                     value={confirmPassword}
//                     onChange={(event) => setConfirmPassword(event.target.value)}
//                   />
//                   <button
//                     type="button"
//                     aria-label={
//                       showConfirmPassword ? "Hide password" : "Show password"
//                     }
//                     onClick={() => setShowConfirmPassword((value) => !value)}
//                     className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
//                   >
//                     {showConfirmPassword ? (
//                       <EyeOff className="size-4" />
//                     ) : (
//                       <Eye className="size-4" />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="role">Role</Label>
//                 <Select
//                   value={role}
//                   onValueChange={(value) => setRole(value as Role)}
//                 >
//                   <SelectTrigger id="role" className="w-full">
//                     <SelectValue placeholder="Select a role" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="customer">Normal User</SelectItem>
//                     <SelectItem value="manager">Store Manager</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               {role === "manager" && (
//                 <div className="space-y-2">
//                   <Label htmlFor="storeName">Store Name</Label>
//                   <Input
//                     id="storeName"
//                     placeholder="Your store name"
//                     value={storeName}
//                     onChange={(event) => setStoreName(event.target.value)}
//                     required
//                   />
//                 </div>
//               )}

//               <Button type="submit" className="w-full" disabled={isSubmitting}>
//                 {isSubmitting ? "Creating account..." : "Create Account"}
//               </Button>

//               <div className="flex items-center gap-3">
//                 <span className="h-px flex-1 bg-border" />
//                 <span className="text-xs text-muted-foreground">or</span>
//                 <span className="h-px flex-1 bg-border" />
//               </div>

//               <Button type="button" variant="outline" className="w-full">
//                 Continue with Google
//               </Button>
//             </CardContent>

//             <CardFooter className="justify-center px-0 text-sm text-muted-foreground">
//               Already have an account?{" "}
//               <Link
//                 href="/login"
//                 className="font-medium text-primary hover:underline"
//               >
//                 Login
//               </Link>
//             </CardFooter>
//           </form>
//         </div>
//       </Card>
//     </main>
//   );
// }
