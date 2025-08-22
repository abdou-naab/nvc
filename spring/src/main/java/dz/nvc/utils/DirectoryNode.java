package dz.nvc.utils;

import lombok.Data;

import java.util.List;

import dz.nvc.models.NvcDirectory;

@Data
public class DirectoryNode {
    private Long id;
    private String name;
    private List<DirectoryNode> subdirectories;
    private List<FileNode> files;

    public DirectoryNode(
            NvcDirectory directory,
            List<FileNode> files,
            List<DirectoryNode> subdirectories) {
        this.id = directory.getId();
        this.name = directory.getName();
        this.subdirectories = subdirectories;
        this.files = files;
    }
}