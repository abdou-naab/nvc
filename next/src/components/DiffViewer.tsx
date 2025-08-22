import { DiffEditor } from "@monaco-editor/react";
import { useIsMobile } from "@/hooks/use-mobile";

const DiffViewer = ({
  v1,
  v2,
  language = "plaintext",
}: {
  v1: string;
  v2: string;
  language?: string;
}) => {
  const isMobile = useIsMobile(920);

  return (
    <div className="h-full batata border rounded-md overflow-hidden bg-muted p-4 font-mono ">
      <DiffEditor
        height="100%"
        original={v1}
        modified={v2}
        language={language}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: false },
          renderSideBySide: !isMobile,
          scrollBeyondLastLine: false,
          folding: false,
          lineNumbers: "on",
          renderOverviewRuler: false,
          wordWrap: "on",
        }}
      />
    </div>
  );
};

export default DiffViewer;
