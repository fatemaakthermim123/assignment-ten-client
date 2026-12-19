"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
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
import { useAuth } from "../../../context/AuthContext";
import { authFetch } from "../../../lib/api";
import { authClient } from "../../../lib/auth-client";

type Role = "customer" | "manager" | "admin";
type MeResponse = { success: true; user: { role: Role } };

function dashboardFor(role: string): string {
  return role === "manager" || role === "admin"
    ? `/${role}/dashboard`
    : "/customer/dashboard";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: sessionLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirect = searchParams.get("redirect");

  useEffect(() => {
    if (!sessionLoading && user) {
      router.replace(dashboardFor(user.role));
    }
  }, [sessionLoading, user, router]);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        toast.error(error.message ?? "Login failed");
        return;
      }

      const response = await authFetch("/api/me");
      if (response.status === 403) {
        await authClient.signOut();
        toast.error("Your account is deactivated");
        return;
      }

      const data = (await response.json()) as MeResponse;
      toast.success("Logged in successfully");
      router.replace(redirect ?? dashboardFor(data.user.role));
    } catch {
      toast.error("Login failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="my-10 flex w-full items-center justify-center px-4 sm:my-14 sm:px-6 md:my-16 md:px-8">
      {/* Centered framed stage: image stays as background, card sits cleanly on the left */}
      <div className="group relative flex min-h-[580px] w-full max-w-6xl items-center overflow-hidden rounded-3xl border border-primary/25 bg-background/40 shadow-2xl">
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
                  Welcome back
                </CardTitle>
                <CardDescription className="text-foreground/80">
                  Log in to your GreenBasket account.
                </CardDescription>
              </CardHeader>

              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4 px-0">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="border-white/50 bg-white/25 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link
                        href="/forgot-password"
                        className="text-xs text-primary hover:underline"
                        onClick={(event) => {
                          event.preventDefault();
                          toast.error("Password reset is not available yet");
                        }}
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className="border-white/50 bg-white/25 pr-10 backdrop-blur-sm placeholder:text-foreground/60 dark:bg-black/25"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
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
                  </div>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Logging in..." : "Login"}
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
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="ml-1 font-medium text-primary hover:underline"
                  >
                    Register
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

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}








// "use client";

// import { Suspense, useEffect, useState, type FormEvent } from "react";
// import { Eye, EyeOff } from "lucide-react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter, useSearchParams } from "next/navigation";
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
// import { useAuth } from "../../../context/AuthContext";
// import { authFetch } from "../../../lib/api";
// import { authClient } from "../../../lib/auth-client";

// type Role = "customer" | "manager" | "admin";
// type MeResponse = { success: true; user: { role: Role } };

// function dashboardFor(role: string): string {
//   return role === "manager" || role === "admin"
//     ? `/${role}/dashboard`
//     : "/customer/dashboard";
// }

// function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const { user, loading: sessionLoading } = useAuth();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const redirect = searchParams.get("redirect");

//   useEffect(() => {
//     if (!sessionLoading && user) {
//       router.replace(dashboardFor(user.role));
//     }
//   }, [sessionLoading, user, router]);

//   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (isSubmitting) {
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const { error } = await authClient.signIn.email({ email, password });
//       if (error) {
//         toast.error(error.message ?? "Login failed");
//         return;
//       }

//       const response = await authFetch("/api/me");
//       if (response.status === 403) {
//         await authClient.signOut();
//         toast.error("Your account is deactivated");
//         return;
//       }

//       const data = (await response.json()) as MeResponse;
//       toast.success("Logged in successfully");
//       router.replace(redirect ?? dashboardFor(data.user.role));
//     } catch {
//       toast.error("Login failed");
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
//               Welcome back
//             </CardTitle>
//             <CardDescription>
//               Log in to your GreenBasket account.
//             </CardDescription>
//           </CardHeader>

//           <form onSubmit={handleSubmit}>
//             <CardContent className="space-y-4 px-0">
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="you@example.com"
//                   autoComplete="email"
//                   value={email}
//                   onChange={(event) => setEmail(event.target.value)}
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <div className="flex items-center justify-between">
//                   <Label htmlFor="password">Password</Label>
//                   <Link
//                     href="/forgot-password"
//                     className="text-xs text-primary hover:underline"
//                   >
//                     Forgot Password?
//                   </Link>
//                 </div>
//                 <div className="relative">
//                   <Input
//                     id="password"
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Enter your password"
//                     autoComplete="current-password"
//                     className="pr-10"
//                     value={password}
//                     onChange={(event) => setPassword(event.target.value)}
//                     required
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
//               </div>

//               <Button type="submit" className="w-full" disabled={isSubmitting}>
//                 {isSubmitting ? "Logging in..." : "Login"}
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
//               Don&apos;t have an account?{" "}
//               <Link
//                 href="/register"
//                 className="font-medium text-primary hover:underline"
//               >
//                 Register
//               </Link>
//             </CardFooter>
//           </form>
//         </div>
//       </Card>
//     </main>
//   );
// }

// export default function LoginPage() {
//   return (
//     <Suspense fallback={null}>
//       <LoginForm />
//     </Suspense>
//   );
// }
