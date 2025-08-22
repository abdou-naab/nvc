export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className=" flex h-full items-center justify-center">
      <div className="w-full max-w-lg space-y-8 p-8">{children}</div>
    </div>
  );
}
