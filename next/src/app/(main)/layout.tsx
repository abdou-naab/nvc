export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="h-full flex flex-col gap-1 row-start-2 items-center sm:items-start">
      {children}
    </main>
  );
}
