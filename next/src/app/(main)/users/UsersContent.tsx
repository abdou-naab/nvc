import { userColumns } from "@/components/users/UsersColumns";
import { UsersTable } from "@/components/users/UsersTable";
import { LightUser } from "@/data/types";
import { useHighlight } from "@/hooks/useHighlight";

export function UsersContent({ users }: { users: LightUser[] }) {
  const highlightId = useHighlight("user");

  return (
    <UsersTable columns={userColumns} data={users} highlightId={highlightId} />
  );
}
