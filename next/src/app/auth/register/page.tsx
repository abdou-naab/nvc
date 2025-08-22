"use client";
import { SignUpCard } from "@/components/auth/SignUpCard";
import { RegisterRequest } from "@/data/types";
import { useRegister } from "@/hooks/auth-queries";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function RegisterPage() {
  return <SignUpCard />;
}
