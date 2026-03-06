import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <header>Business Admin Header</header>

      <main>{children}</main>

      <footer>Footer</footer>
    </div>
  );
}
