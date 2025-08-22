"use client";

import { useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getRandomImageSrc } from "@/lib/utils";
import { LightUser } from "@/data/types";

export const CachedAvatar = ({ user }: { user: LightUser }) => {
  const imageCache = useRef<Map<string, string>>(new Map());

  if (!imageCache.current.has(user.matricule)) {
    imageCache.current.set(user.matricule, getRandomImageSrc());
  }

  return (
    <Avatar className="h-6 w-6 mr-2">
      <AvatarImage
        src={imageCache.current.get(user.matricule)}
        alt={user.email}
      />
      <AvatarFallback>{user.email[0]}</AvatarFallback>
    </Avatar>
  );
};
