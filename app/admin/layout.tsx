import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Админ-панель — МастерТут",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
