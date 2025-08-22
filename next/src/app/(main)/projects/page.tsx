import ProjectsClient from "@/components/projects/ProjectsClient";

export default async function ProjectPage(props: {
  searchParams?: Promise<{ search?: string; page?: number; size?: number }>;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page || 0;
  const search = searchParams?.search || "";
  const size = searchParams?.size || 10;
  return (
    <div className=" gap-4 grid grid-rows-[auto,1fr,auto] h-full w-full">
      <ProjectsClient page={page} search={search} size={size} />
    </div>
  );
}
