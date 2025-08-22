"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LightUser, Project } from "@/data/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { MouseEvent, MouseEventHandler, useState } from "react";
import { DeleteProjectDialog } from "../project/dialogs/DeleteProjectDialog";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { AuthorizationWrapper } from "../wrappers/AuthorizationWrapper";
import { RenameProjectDialog } from "../project/dialogs/RenameProjectDialog";

function ProjectCard({ project }: { project: Project }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);

  const handleDeleteClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setDropdownOpen(false);
    setShowDeleteDialog(true);
  };
  const handleRenameClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setDropdownOpen(false);
    setShowRenameDialog(true);
  };
  return (
    <>
      <Card
        className={cn(
          "relative transform transition-transform duration-200 ease-in-out ",
          { "hover:scale-[1.034]": !dropdownOpen }
        )}
      >
        <Link
          key={project.id}
          href={`/projects/${project.id}`}
          className="absolute inset-0 z-0"
        />

        <CardHeader className="justify-between items-center flex-row z-10">
          <div className="flex flex-col">
            <CardTitle>{project.name}</CardTitle>
            <CardDescription>
              created by {project.creator.username}
            </CardDescription>
          </div>
          <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
            <AuthorizationWrapper
              customCondition={(currentUser) =>
                currentUser?.matricule == project.creator.matricule
              }
            >
              <DropdownMenuTrigger asChild>
                <Button
                  className="p-0 px-2 relative z-20 "
                  variant={"ghost"}
                  onClick={(e) => e.stopPropagation()}
                >
                  <EllipsisVertical className="w-4 h-4 " />
                </Button>
              </DropdownMenuTrigger>
            </AuthorizationWrapper>
            <DropdownMenuContent
              className="w-28 bg-card border border-border rounded-md shadow-md"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenuItem
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "cursor-pointer w-full"
                )}
                onClick={handleRenameClick}
              >
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "cursor-pointer text-destructive w-full hover:bg-destructive hover:text-destructive-foreground"
                )}
                onClick={handleDeleteClick}
              >
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>
        <CardContent>
          <p className="h-8 text-ellipsis text-xs text-muted-foreground">
            {project.description}
          </p>
        </CardContent>
        <CardFooter className="text-muted-foreground justify-end">
          <span>{new Date(project.createdAt).toLocaleDateString()}</span>
        </CardFooter>
      </Card>
      <DeleteProjectDialog
        project={project}
        setShowDeleteDialog={setShowDeleteDialog}
        showDeleteDialog={showDeleteDialog}
      />
      <RenameProjectDialog
        project={project}
        setShowRenameDialog={setShowRenameDialog}
        showRenameDialog={showRenameDialog}
      />
    </>
  );
}

export default ProjectCard;
