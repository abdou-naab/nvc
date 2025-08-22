"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LightUser } from "@/data/types";

export function UserStatsDialog({
  user,
  open,
  onOpenChange,
}: {
  user: LightUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>User Stats - {user.matricule}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          <p>
            <strong>Role:</strong> {user.role}
          </p>
          <p>
            <strong>Created:</strong> {<>{user.createdAt}</>}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
