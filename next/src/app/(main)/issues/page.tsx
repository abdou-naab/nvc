import IssuesClient from "@/components/issues/IssuesClient";

export default async function IssuesPage({
  searchParams,
}: {
  searchParams?: Promise<{
    search?: string;
    projectId?: string;
    date?: string;
    page?: number;
    size?: number;
  }>;
}) {
  const params = await searchParams;
  const page = params?.page ? Number(params.page) : 0;
  const search = params?.search || "";
  const projectId = params?.projectId || "";
  const size = params?.size ? Number(params.size) : 10;

  return (
    <div className="h-full w-full p-8">
      <IssuesClient
        page={page}
        size={size}
        search={search}
        projectId={projectId}
      />
    </div>
  );
}
