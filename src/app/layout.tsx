import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "BotoProof",
  description: "Transparent election voting records on Stellar testnet.",
};

const navItems = [
  ["Home", "/"],
  ["Group", "/group"],
  ["Proposals", "/proposals"],
  ["Vote", "/vote"],
  ["Results", "/results"],
  ["Audit", "/audit"]
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="text-xl font-bold text-slate-950">
              BotoProof
            </Link>
            <nav className="flex flex-wrap gap-2 text-sm text-slate-600">
              {navItems.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-slate-950"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
      </body>
    </html>
  );
}
