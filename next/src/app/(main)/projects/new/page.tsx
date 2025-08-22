import CreateProject from "@/components/projects/CreateProject";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreateProjectPage() {
  return (
    <div className="container max-w-3xl mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>Create New Project</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateProject />
        </CardContent>
      </Card>
    </div>
  );
}
