import { ColumnDef } from "@tanstack/react-table";
import { LightUser } from "@/data/types";
import { Badge } from "@/components/ui/badge";
import { UserActionsDropdown } from "./UserActionsDropdown";
import Link from "next/link";

export const userColumns: ColumnDef<LightUser>[] = [
  {
    accessorKey: "matricule",
    header: "Matricule",
  },
  {
    accessorKey: "username",
    header: "Nom d'utilisateur",
    cell: ({ row }) => (
      <Link
        href={`/users/${row.original.matricule}`}
        className="font-medium hover:text-sky-500"
      >
        {row.original.username}
      </Link>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => <Badge>{row.original.role}</Badge>,
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <UserActionsDropdown user={row.original} />,
  },
];
