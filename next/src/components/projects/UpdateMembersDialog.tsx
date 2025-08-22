"use client";
import { useEffect, useState, useCallback, memo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown, UserPlus, X } from "lucide-react";
import { LightUser } from "@/data/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { DialogProps } from "@radix-ui/react-dialog";
import { getRandomImageSrc } from "@/lib/utils";
import { useDebouncedCallback } from "use-debounce";

interface UpdateMembersDialogProps {
  projectId: string;
  currentMembers: LightUser[];
  creator: LightUser;
  dialogProps: DialogProps;
}

export default function UpdateMembersDialog({
  projectId,
  currentMembers,
  creator,
  dialogProps,
}: UpdateMembersDialogProps) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<LightUser[]>([]);
  const [suggestions, setSuggestions] = useState<LightUser[]>([]);

  useEffect(() => {
    if (dialogProps.open) {
      setSelectedMembers([creator, ...currentMembers]);
    }
  }, [dialogProps.open, currentMembers, creator]);

  useEffect(() => {
    if (!dialogProps.open) {
      setSelectedMembers([]);
    }
  }, [dialogProps.open]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (membersMatricules: string[]) => {
      const response = await api.patch(
        `/projects/${projectId}/update-members`,
        membersMatricules
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      toast.success("Project members updated successfully");
      dialogProps.onOpenChange?.(false);
    },
    onError: (error) => {
      toast.error("Failed to update members");
      console.error("Update members error:", error);
    },
  });

  const fetchSuggestions = useCallback(
    async (query: string) => {
      if (!query) {
        setSuggestions([]);
        return;
      }
      try {
        const response = await api.get<LightUser[]>(
          `/users/search?query=${query}`
        );
        setSuggestions(
          response.data.filter(
            (user) =>
              !selectedMembers.some((m) => m.matricule === user.matricule) &&
              user.matricule !== creator.matricule
          )
        );
      } catch (error) {
        console.error("Search error:", error);
      }
    },
    [selectedMembers, creator]
  );
  const debouncedFetchSuggestions = useDebouncedCallback((query: string) => {
    fetchSuggestions(query);
  }, 400);

  const handleAddMember = (member: LightUser) => {
    setSelectedMembers((prev) => [...prev, member]);
    setSearchQuery("");
    setSuggestions([]);
  };

  const handleRemoveMember = (matricule: string) => {
    setSelectedMembers((prev) => prev.filter((m) => m.matricule !== matricule));
  };

  const handleSubmit = () => {
    const membersMatricules = selectedMembers
      .filter((m) => m.matricule !== creator.matricule)
      .map((m) => m.matricule);
    mutate(membersMatricules);
  };

  return (
    <Dialog {...dialogProps}>
      <DialogContent className="max-h-[80vh] ">
        <DialogHeader>
          <DialogTitle>Manage Team Members</DialogTitle>
          <DialogDescription>
            Add or remove members from this project
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                debouncedFetchSuggestions(e.target.value);
              }}
              placeholder="Search users by email..."
            />

            {suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-2 bg-popover shadow-lg rounded-md border">
                {suggestions.map((user) => (
                  <button
                    key={user.matricule}
                    onClick={() => handleAddMember(user)}
                    className="w-full p-2 flex items-center gap-3 hover:bg-accent transition-colors"
                  >
                    <UserPlus className="h-4 w-4 text-muted-foreground" />
                    <span>{user.email}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[50vh]">
            {selectedMembers.map((member) => (
              <MemberItem
                key={member.matricule}
                creator={creator}
                member={member}
                handleRemoveMember={handleRemoveMember}
              />
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => dialogProps.onOpenChange?.(false)}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const MemberItem = memo(
  ({
    member,
    creator,
    handleRemoveMember,
  }: {
    member: LightUser;
    creator: LightUser;
    handleRemoveMember: (matricule: string) => void;
  }) => {
    return (
      <div
        key={member.matricule}
        className="flex items-center justify-between p-2 rounded-lg bg-accent/50"
      >
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src="/temp/test" />
            <AvatarFallback>{member.email[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{member.username}</p>
            <p className="text-xs text-muted-foreground">
              {member.role.toLowerCase()}
            </p>
          </div>
          {member.matricule === creator.matricule && (
            <Crown className="h-4 w-4 text-yellow-500" />
          )}
        </div>

        {member.matricule !== creator.matricule && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleRemoveMember(member.matricule)}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }
);
