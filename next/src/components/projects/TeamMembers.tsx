"use client";
import * as z from "zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardHeader,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LightUser } from "@/data/types";
import { getRandomImageSrc } from "@/lib/utils";
import { Crown, UserRoundPen } from "lucide-react";
import Link from "next/link";
import { SimpleTooltip } from "../SimpleTooltip";
import { memo } from "react";
import { Button } from "../ui/button";

import { TriggerProps } from "@/hooks/use-dialog";

export default memo(function TeamMembers({
  creator,
  members,
  className,
  triggerProps,
}: {
  creator: LightUser;
  members: LightUser[];
  projectId: string;
  triggerProps: TriggerProps;
  className?: string;
}) {
  return (
    <>
      <Card className={`border-t-0 border-l-0`}>
        <CardHeader className="pl-2">
          <CardTitle>Project Members</CardTitle>
          <CardDescription className="flex justify-between items-center lex-wrap">
            <p>Invite your team members to collaborate.</p>
            <Button
              {...triggerProps}
              className="text-foreground"
              size={"icon"}
              variant={"outline"}
            >
              <UserRoundPen />
            </Button>
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 p-4 w-full pt-0">
          <ScrollArea className={className}>
            <Member key={creator.matricule} member={creator} isCreator />
            {members.map((member) => (
              <Member key={member.matricule} member={member} />
            ))}
          </ScrollArea>
        </CardContent>
      </Card>
    </>
  );
});

const Member = memo(function _Member({
  member,
  isCreator,
}: {
  member: LightUser;
  isCreator?: boolean;
}) {
  return (
    <div className="flex items-center justify-between space-x-4 my-4 first:mt-0 last:mb-0 p-2 rounded-md hover:bg-accent hover:text-accent-foreground">
      <MemberItem member={member} />
      {isCreator && (
        <SimpleTooltip content="Project Creator">
          <Crown className="w-5 h-5" />
        </SimpleTooltip>
      )}
    </div>
  );
});

const MemberItem = memo(({ member }: { member: LightUser }) => {
  return (
    <Link
      href={`/users?featured=${member.matricule}`}
      className="flex items-center space-x-4 flex-1"
    >
      <Avatar>
        <AvatarImage src={getRandomImageSrc()} />
        <AvatarFallback>U</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm font-medium leading-none">
          {`${member.username}`}
        </p>
        <p className="text-sm text-muted-foreground">
          {member.role.toLowerCase()}
        </p>
      </div>
    </Link>
  );
});
