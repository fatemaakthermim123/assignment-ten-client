import { Leaf } from "lucide-react";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

const socials = [
  { label: "Facebook", Icon: FaFacebookF },
  { label: "Instagram", Icon: FaInstagram },
  { label: "X", Icon: FaXTwitter },
];

export default function Footer() {
  return (
    <footer className="bg-linear-to-r from-secondary to-primary text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex size-6 items-center justify-center">
                <Leaf className="absolute left-0 size-4 rotate-[-35deg] fill-[#8BC34A] text-[#8BC34A]" />
                <Leaf className="absolute right-0 size-4 rotate-[35deg] fill-[#2E7D32] text-[#2E7D32]" />
              </span>
              <span className="text-xl font-bold tracking-tight">GreenBasket</span>
            </div>
            <p className="mt-3 text-sm text-foreground/70">
              Fresh groceries delivered to your door.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-sm text-foreground/70">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold">Contact</h3>
            <address className="mt-3 space-y-2 text-sm not-italic text-foreground/70">
              <p>123 Green Street, Dhaka</p>
              <p>+880 1XXX-XXXXXX</p>
              <p>hello@greenbasket.com</p>
            </address>
          </div>

          <div>
            <h3 className="font-semibold">Follow Us</h3>
            <div className="mt-3 flex gap-3">
              {socials.map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-foreground/30 transition-colors hover:bg-foreground/10"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-foreground/20 pt-6 text-center text-sm text-foreground/70">
          (c) 2026 GreenBasket
        </div>
      </div>
    </footer>
  );
}
