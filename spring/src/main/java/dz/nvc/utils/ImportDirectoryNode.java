package dz.nvc.utils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import lombok.Data;

@Data
public class ImportDirectoryNode {
    private final String name;
    private final Map<String, ImportDirectoryNode> subdirectories = new HashMap<>();
    private final List<ImportFileNode> files = new ArrayList<>();

    public ImportDirectoryNode(String name) {
        this.name = name;
    }

    public ImportDirectoryNode getOrCreateSubdirectory(String subDirName) {
        return subdirectories.computeIfAbsent(subDirName, ImportDirectoryNode::new);
    }

    public void addFile(ImportFileNode file) {
        files.add(file);
    }

}
