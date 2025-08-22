"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Loading from "../Loading";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AxiosError } from "axios";

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .email({ message: "Veuillez entrer une adresse e-mail valide." })
    .refine((email) => email.toLowerCase().endsWith("@nvc.dz"), {
      message: "L'adresse e-mail doit appartenir au domaine 'nvc.dz'.",
    }),
  password: z.string().min(6, "Entrer au minimum six caractères").nonempty({
    message: "Le mot de passe ne peut pas être vide",
  }),
});

export function SignInCard() {
  const { login } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });

  async function handleSubmit(values: z.infer<typeof loginFormSchema>) {
    setIsSubmitting(true);
    try {
      await login(values.email, values.password);
      router.push("/projects");
    } catch (err: unknown) {
      const error = err as AxiosError<{ code: string; message: string }>;
      if (error.response?.data?.code == "BAD_CREDENTIALS") {
        form.setError("email", { type: "401", message: "" });
        form.setError("password", { type: "401", message: "" });
        form.setError("root", {
          type: "401",
          message: "Incorrect username or password",
        });
      }
      form.setError("root", {
        message: error.response?.data?.message || "Login failed",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-[calc(100%-1.5rem)] lg:w-[400px] lg:p-3">
      <CardHeader className="relative space-y-1">
        <CardTitle className="text-center text-2xl">Bienvenue</CardTitle>
      </CardHeader>
      {form.formState.errors.root && (
        <div className="mx-6 mb-2 text-sm text-destructive text-center">
          {form.formState.errors.root.message}
        </div>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <CardContent className="grid gap-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="grid flex-1">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="exemple@nvc.dz"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="grid">
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button className="w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loading color="white" size={2} text="Chargement..." />
              ) : (
                "Se connecter"
              )}
            </Button>
            <div className="mt-3 text-sm text-muted-foreground">
              Vous n&apos;avez pas un compte ?{" "}
              <Link
                href="/auth/register"
                className="underline hover:text-primary"
              >
                s&apos;inscrire
              </Link>
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
