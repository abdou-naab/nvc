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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RegisterRequest } from "@/data/types";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Loading from "../Loading";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";

const signupFormSchema = z
  .object({
    matricule: z
      .string()
      .length(5, {
        message: "Le matricule doit contenir exactement 5 chiffres.",
      })
      .regex(/^\d{5}$/, {
        message: "Le matricule doit contenir exactement 5 chiffres.",
      }),

    email: z
      .string()
      .trim()
      .email({ message: "Veuillez entrer une adresse e-mail valide." })
      .refine((email) => email.toLowerCase().endsWith("@nvc.dz"), {
        message: "L'adresse e-mail doit appartenir au domaine 'nvc.dz'.",
      }),

    password: z.string().min(6, {
      message: "Le mot de passe doit contenir au moins six caractères.",
    }),
    passwordCheck: z.string().min(6, {
      message: "Le mot de passe doit contenir au moins six caractères.",
    }),
  })
  .refine((data) => data.password === data.passwordCheck, {
    message: "Les mots de passe doivent correspondre.",
    path: ["passwordCheck"],
  });

export function SignUpCard() {
  const { register } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<z.infer<typeof signupFormSchema>>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      matricule: "",
      email: "",
      password: "",
      passwordCheck: "",
    },
    mode: "onChange",
  });

  async function handleSubmit(values: z.infer<typeof signupFormSchema>) {
    const req = {
      matricule: values.matricule,
      email: values.email,
      password: values.password,
    };
    setError("");
    setIsSubmitting(true);
    try {
      await register(req);
      router.push("/projects");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-[calc(100%-1.5rem)] lg:w-[550px] lg:p-3">
      <CardHeader className="relative space-y-1">
        <CardTitle className="pt-10 text-center text-2xl">
          Create an account
        </CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <CardContent className="grid gap-4">
            <FormField
              control={form.control}
              name="matricule"
              render={({ field }) => (
                <FormItem className="grid flex-1">
                  <FormLabel>Matricule</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="XXXXX"
                      maxLength={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="grid flex-1">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="emai"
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
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="passwordCheck"
              render={({ field }) => (
                <FormItem className="grid">
                  <FormLabel>Confirmer le mot de passe</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button
              className="w-full flex items-center"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loading color="white" size={2} text="Chargement..." />
              ) : (
                "S'incrire"
              )}
            </Button>
            <div className="mt-3 text-sm text-muted-foreground">
              Vous avez déjà un compte ?{" "}
              <Link href="/auth/login" className="underline hover:text-primary">
                Se connecter
              </Link>
            </div>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
