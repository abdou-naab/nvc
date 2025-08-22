import type { Project } from "@/data/types";
import ProjectCard from "./ProjectCard";

function ProjectsList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center">No projects found</div>
    );
  }

  return (
    <section>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3  xl:grid-cols-4 gap-6 items-center">
        {projects.map((p) => (
          <ProjectCard project={p} />
        ))}
      </div>
    </section>
  );
}

export default ProjectsList;
