package dz.nvc.services;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import dz.nvc.erros.BadRequestException;
import dz.nvc.erros.FileProcessingException;
import dz.nvc.erros.NvcFileNotFoundException;
import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcDirectory;
import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileLock;
import dz.nvc.models.NvcPrChanges;
import dz.nvc.models.NvcProject;
import dz.nvc.models.NvcPullRequest;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.DirectoryRepository;
import dz.nvc.repositories.FileLockRepository;
import dz.nvc.repositories.FileRepository;
import dz.nvc.repositories.ProjectRepository;
import dz.nvc.utils.AdvancedMimeTypeDetector;
import dz.nvc.utils.DirectoryNode;
import dz.nvc.utils.FileNode;
import dz.nvc.utils.FilesManager;
import dz.nvc.utils.ImportDirectoryNode;
import dz.nvc.utils.ImportFileNode;
import dz.nvc.utils.ReactArboristNode;

@Service
public class DirectoryService {

    @Autowired
    private ProjectRepository projectRepository;
    @Autowired
    private DirectoryRepository directoryRepository;
    @Autowired
    private FileRepository fileRepository;
    @Autowired
    private FileLockRepository fileLockRepository;
    @Autowired
    private FileService fileService;
    @Autowired
    private FilesManager fm;
    @Autowired
    private PrChangesService prChangesService;

    public void acceptAddDir(NvcPrChanges change) {
        var dir = change.getDirectory();
        dir.setIsPrDir(false);
        directoryRepository.save(dir);
    }

    public void acceptUpdateSubDir(NvcPrChanges change) {
        var dir = change.getDirectory();
        dir.setIsPrDir(false);
        directoryRepository.save(dir);
    }

    @Transactional
    public NvcPullRequest directoryAdditionPrChange(
            NvcPullRequest pr, Long parentId, MultipartFile zipFile, Boolean forPr, NvcUser user) {
        var parent = directoryRepository.findByIdAndIsDeletedFalseAndIsPrDirFalse(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent directory not found"));
        boolean childDirWithSameNameExists = directoryRepository
                .existsByNameIgnoreCaseAndParent_IdAndIsDeletedFalseAndIsPrDirFalse(zipFile.getOriginalFilename(),
                        parentId);
        if (childDirWithSameNameExists) {
            throw new BadRequestException("Directory already exists in this level");
        }
        var importTree = importZipFile(zipFile);
        return createNewDirectoryDueToPrChange(null, pr, importTree, parent, true, user);
    }

    @Transactional
    public NvcPullRequest fileAdditionPrChange(NvcPullRequest pr, Long parentId, MultipartFile file, NvcUser user) {
        var parent = directoryRepository.findById(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent directory not found"));

        try {
            String fileName = file.getOriginalFilename();
            byte[] fileBytes = file.getBytes();
            String fileHash = fm.computeHash(fileBytes);

            boolean fileNameAlreadyExistsInDir = fileRepository.existsByNameIgnoreCaseAndDirectory(fileName, parent);
            boolean fileHashAlreadyExistsInDir = fileRepository.existsByHashIgnoreCaseAndDirectory(fileName, parent);

            if (fileNameAlreadyExistsInDir) {
                throw new BadRequestException("file name already exists in this directory");
            }
            if (fileHashAlreadyExistsInDir) {
                throw new BadRequestException("file with the exact content already exists in this directory");
            }

            fm.storeFile(fileHash, fileBytes);
            if (fileName == null) {
                fileName = "new-" + new Date().toInstant().toString();
            }

            var mimeType = AdvancedMimeTypeDetector.detectMimeType(fileName, fileBytes);
            var fileSize = file.getSize();
            var newFile = NvcFile.builder()
                    .name(fileName)
                    .fileSize(fileSize)
                    .mimeType(mimeType)
                    .hash(fileHash)
                    .directory(parent)
                    .isPrFile(true)
                    .build();
            newFile = fileRepository.save(newFile);
            var fileVersion = fileService.saveVersion(newFile, fileHash, fileSize, false, 1, true, user);
            return prChangesService.createFileAddPrChange(pr, newFile, fileVersion);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to process ZIP file", e);
        }
    }

    @Transactional
    public NvcPullRequest directoryUpdatePrChange(
            NvcPullRequest pr,
            Long dirId,
            MultipartFile multipartFile,
            NvcUser user,
            Boolean isBase) {
        NvcDirectory dir;

        if (dirId == null) {
            NvcProject project = pr.getProject();
            dir = createRootDirectory(project);
            project.setRootDir(dir);
            projectRepository.save(project);
        } else {
            var dirOptional = directoryRepository.findById(dirId);
            if (dirOptional.isEmpty()) {
                throw new NvcFileNotFoundException("Directory with ID " + dirId + " was not found");
            }
            dir = dirOptional.get();
        }

        var importTree = importZipFile(multipartFile);
        return syncDirChanges(pr, importTree.getName(), dir, importTree, user, isBase);
    }

    private NvcPullRequest syncDirChanges(NvcPullRequest pr,
            String newDirName,
            NvcDirectory existingDir,
            ImportDirectoryNode importedTree,
            NvcUser user, Boolean isBase) {

        Map<String, NvcFile> existingFiles = fileRepository
                .findByDirectory_IdAndIsDeletedFalseAndIsPrFileFalse(existingDir.getId())
                .stream()
                .collect(Collectors.toMap(NvcFile::getName, file -> file));

        for (var newFile : importedTree.getFiles()) {
            var existingFile = existingFiles.get(newFile.getName());
            if (existingFile != null) {
                pr = fileService.fileUpdatePrChange(
                        pr,
                        existingFile.getId(),
                        newFile.getName(),
                        newFile.getFileData(),
                        user,
                        isBase);
            } else {
                pr = saveNewFileDueToPrChange(pr, newFile, existingDir, isBase, user);
            }
            existingFiles.remove(newFile.getName());
        }
        for (var missingFile : existingFiles.values()) {
            pr = prChangesService.createFileDeletePrChange(pr, missingFile);
        }

        Map<String, NvcDirectory> existingDirs = directoryRepository
                .findByParent_IdAndParent_IsDeletedFalseAndIsPrDirFalse(
                        existingDir.getId())
                .stream().collect(Collectors.toMap(NvcDirectory::getName, d -> d));

        for (Map.Entry<String, ImportDirectoryNode> entry : importedTree.getSubdirectories().entrySet()) {
            String subDirName = entry.getKey();
            ImportDirectoryNode importSubDir = entry.getValue();
            NvcDirectory existingSubDir = existingDirs.get(subDirName);

            if (existingSubDir != null) {
                pr = syncDirChanges(pr, subDirName, existingSubDir, importSubDir, user, isBase);
            } else {
                pr = createNewDirectoryDueToPrChange(existingDir, pr, importSubDir, existingDir, isBase, user);
            }
            existingDirs.remove(subDirName);
        }

        for (var missingDir : existingDirs.values()) {
            pr = prChangesService.createDirDeletePrChange(pr, missingDir);
        }

        if (newDirName != null && !newDirName.isEmpty() && !newDirName.equals(existingDir.getName())) {
            pr = prChangesService.createDirRenamePrChange(pr, existingDir, newDirName);
        }
        return prChangesService.createDirUpdatePrChange(pr, existingDir);
    }

    private NvcPullRequest createNewDirectoryDueToPrChange(NvcDirectory originalDir, NvcPullRequest pr,
            ImportDirectoryNode importDir, NvcDirectory parent, Boolean isBase, NvcUser user) {
        var newDir = NvcDirectory.builder()
                .name(importDir.getName())
                .parent(parent)
                .project(parent.getProject())
                .isPrDir(true)
                .build();
        newDir = directoryRepository.save(newDir);

        for (ImportFileNode fileNode : importDir.getFiles()) {
            saveNewFileDueToPrChange(pr, fileNode, newDir, isBase, user);
        }
        for (ImportDirectoryNode subDir : importDir.getSubdirectories().values()) {
            createNewDirectoryDueToPrChange(originalDir, pr, subDir, newDir, isBase, user);
        }
        return prChangesService.createDirAddPrChange(pr, newDir);
    }

    private NvcPullRequest saveNewFileDueToPrChange(NvcPullRequest pr, ImportFileNode newFile, NvcDirectory parentDir,
            Boolean isBase, NvcUser user) {
        byte[] fileBytes = newFile.getFileData();
        String fileHash = fm.computeHash(fileBytes);
        fm.storeFile(fileHash, fileBytes);
        var savedFile = fileRepository.save(
                NvcFile.builder()
                        .name(newFile.getName())
                        .fileSize(newFile.getSize())
                        .mimeType(newFile.getMimeType())
                        .hash(fileHash)
                        .isPrFile(true)
                        .directory(parentDir)
                        .build());

        var fileAndVersion = fileService.saveFileAndVersion(newFile.getName(), savedFile, fileHash, newFile.getSize(),
                false, 1, isBase, user);
        return prChangesService.createFileAddPrChange(pr, fileAndVersion.getFile(), fileAndVersion.getVersion());
    }

    public Optional<NvcDirectory> findFileById(Long id, boolean includeDeleted) {
        if (includeDeleted) {
            return directoryRepository.findByIdAndIsPrDirFalse(id);
        } else {
            return directoryRepository.findByIdAndIsDeletedFalseAndIsPrDirFalse(id);
        }
    }

    public DirectoryNode getDirectoryTreeByProject(Long projectId) {
        List<NvcDirectory> directories = directoryRepository
                .findByProject_IdAndIsDeletedFalseAndIsPrDirFalse(projectId);
        List<Long> dirIds = directories.stream()
                .map(NvcDirectory::getId)
                .collect(Collectors.toList());
        List<NvcFile> files = fileRepository.findByDirectoryIdIn(dirIds);

        Map<Long, List<NvcFile>> filesByDirectory = files.stream()
                .collect(Collectors.groupingBy(file -> file.getDirectory().getId()));

        NvcDirectory rootDir = directories.stream()
                .filter(dir -> dir.getParent() == null)
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Root directory not found"));

        return buildDirectoryTree(rootDir, directories, filesByDirectory);
    }

    private DirectoryNode buildDirectoryTree(NvcDirectory currentDir,
            List<NvcDirectory> allDirs,
            Map<Long, List<NvcFile>> filesByDirectory) {

        List<NvcDirectory> childDirs = allDirs.stream()
                .filter(dir -> dir.getParent() != null &&
                        dir.getParent().getId().equals(currentDir.getId()))
                .collect(Collectors.toList());

        List<DirectoryNode> subdirectoryNodes = childDirs.stream()
                .map(dir -> buildDirectoryTree(dir, allDirs, filesByDirectory))
                .collect(Collectors.toList());

        List<FileNode> fileNodes = filesByDirectory.getOrDefault(currentDir.getId(), new ArrayList<>())
                .stream()
                .map(file -> {
                    NvcFileLock lock = fileLockRepository.findByFile_Id(file.getId()).orElse(null);
                    return new FileNode(file, lock);
                })
                .collect(Collectors.toList());

        return new DirectoryNode(currentDir, fileNodes, subdirectoryNodes);
    }

    /**
     * Recursively persists the imported directory tree into the database.
     *
     * @param importNode The in-memory import tree (root node).
     * @param project    The project to which this tree belongs.
     * @param parent     The parent NvcDirectory (null for root).
     * @return The persisted NvcDirectory corresponding to importNode.
     */

    public NvcDirectory persistDirectoryTree(
            ImportDirectoryNode importNode,
            NvcProject project,
            NvcDirectory parent,
            NvcUser user) {

        NvcDirectory newDir = new NvcDirectory();
        newDir.setName(importNode.getName());
        newDir.setProject(project);
        newDir.setParent(parent);
        var savedDir = directoryRepository.save(newDir);

        for (var importFile : importNode.getFiles()) {
            NvcFile newFile = NvcFile.builder()
                    .name(importFile.getName())
                    .fileSize(importFile.getSize())
                    .mimeType(importFile.getMimeType())
                    .hash(importFile.getHash())
                    .directory(savedDir)
                    .build();
            NvcFile savedFile = fileRepository.save(newFile);

            var version = fileService.saveVersion(
                    savedFile,
                    importFile.getHash(),
                    importFile.getSize(),
                    false,
                    1,
                    true,
                    user);

            savedFile.setLastVersion(version);
            fileRepository.save(savedFile);
            fm.storeFile(importFile.getHash(), importFile.getFileData());
        }

        for (var childNode : importNode.getSubdirectories().values()) {
            persistDirectoryTree(childNode, project, savedDir, user);
        }
        return savedDir;
    }

    public ImportDirectoryNode importZipFile(MultipartFile zipFile) {

        String zipFileName = zipFile.getOriginalFilename();
        if (zipFileName != null) {
            zipFileName = zipFileName.substring(0, zipFileName.lastIndexOf("."));
        } else {
            // TODO: project-root
            zipFileName = "";
        }
        var root = new ImportDirectoryNode(zipFileName);
        try (ZipInputStream zis = new ZipInputStream(zipFile.getInputStream())) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                String entryName = entry.getName();
                if (entry.isDirectory()) {
                    addDirectory(root, entryName);
                } else {
                    byte[] fileData = readFileData(zis);
                    String hash = fm.computeHash(fileData);
                    long size = fileData.length;
                    addFile(root, entryName, hash, size, fileData);
                }
                zis.closeEntry();
            }
        } catch (IOException e) {
            throw new FileProcessingException("Failed to process ZIP file", e);
        }
        if (root.getSubdirectories().size() == 1 && root.getFiles().isEmpty()) {
            return root.getSubdirectories().values().iterator().next();
        }
        return root;
    }

    private void addFile(ImportDirectoryNode root, String entryName, String hash, long size, byte[] fileData) {
        String[] parts = entryName.split("/");
        var current = root;
        for (int i = 0; i < parts.length - 1; i++) {
            String part = parts[i];
            if (!part.isEmpty()) {
                current = current.getOrCreateSubdirectory(part);
            }
        }
        String fileName = parts[parts.length - 1];
        String mimeType = AdvancedMimeTypeDetector.detectMimeType(fileName, fileData);
        var fileNode = new ImportFileNode(fileName, hash, size, mimeType, fileData);
        current.addFile(fileNode);
    }

    private byte[] readFileData(ZipInputStream zis) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int len;
            while ((len = zis.read(buffer)) != -1) {
                baos.write(buffer, 0, len);
            }
            return baos.toByteArray();
        } catch (IOException e) {
            throw new FileProcessingException("Failed to read file data from ZIP stream", e);
        }
    }

    private void addDirectory(ImportDirectoryNode root, String entryName) {
        String[] parts = entryName.split("/");
        var current = root;
        for (String part : parts) {
            if (!part.isEmpty()) {
                current = current.getOrCreateSubdirectory(part);
            }
        }
    }

    public ReactArboristNode getArboristTreeByProject(Long projectId) {
        List<NvcDirectory> directories = directoryRepository
                .findByProject_IdAndIsDeletedFalseAndIsPrDirFalse(projectId);
        List<Object[]> filesWithLocks = fileRepository.findFilesWithLocksByProjectId(projectId);

        Map<Long, List<ReactArboristNode>> fileNodesByDirId = new HashMap<>();
        for (Object[] row : filesWithLocks) {
            NvcFile file = (NvcFile) row[0];
            NvcFileLock lock = (NvcFileLock) row[1];

            ReactArboristNode fileNode = ReactArboristNode.builder()
                    .id(String.valueOf(file.getId() * -1))
                    .name(file.getName())
                    .fileSize(file.getFileSize())
                    .mimeType(file.getMimeType())
                    .lockedBy(lock != null ? lock.getLocker().getMatricule() : null)
                    .lockedAt(lock != null ? lock.getCreatedAt() : null)
                    .isDirectory(false)
                    .children(new ReactArboristNode[0])
                    .build();

            fileNodesByDirId
                    .computeIfAbsent(file.getDirectory().getId(), k -> new ArrayList<>())
                    .add(fileNode);
        }

        Map<Long, ReactArboristNode> dirNodesMap = new HashMap<>();
        for (NvcDirectory dir : directories) {
            List<ReactArboristNode> fileNodes = fileNodesByDirId.getOrDefault(dir.getId(), new ArrayList<>());

            ReactArboristNode dirNode = ReactArboristNode.builder()
                    .id(String.valueOf(dir.getId()))
                    .name(dir.getName())
                    .isDirectory(true)
                    .children(new ReactArboristNode[fileNodes.size()])
                    .build();

            for (int i = 0; i < fileNodes.size(); i++) {
                dirNode.getChildren()[i] = fileNodes.get(i);
            }

            dirNodesMap.put(dir.getId(), dirNode);
        }

        ReactArboristNode root = null;
        for (NvcDirectory dir : directories) {
            ReactArboristNode dirNode = dirNodesMap.get(dir.getId());

            if (dir.getParent() == null) {
                root = dirNode;
            } else {
                ReactArboristNode parentNode = dirNodesMap.get(dir.getParent().getId());
                if (parentNode != null) {
                    ReactArboristNode[] currentChildren = parentNode.getChildren();
                    ReactArboristNode[] newChildren;
                    if (currentChildren == null) {
                        newChildren = new ReactArboristNode[1];
                    } else {
                        newChildren = Arrays.copyOf(currentChildren, currentChildren.length + 1);
                    }
                    newChildren[newChildren.length - 1] = dirNode;
                    parentNode.setChildren(newChildren);
                }
            }
        }

        return root;
    }

    @Transactional
    public void softDeleteDir(Long id) {
        var dir = directoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Directory not found"));
        recursiveSoftDelete(dir);
    }

    @Transactional
    public void softDeleteDir(NvcDirectory dir) {
        recursiveSoftDelete(dir);
    }

    private void recursiveSoftDelete(NvcDirectory dir) {

        List<NvcFile> files = fileRepository.findByDirectory_IdAndIsDeletedFalseAndIsPrFileFalse(dir.getId());
        for (NvcFile file : files) {
            file.setIsDeleted(true);
            fileRepository.save(file);
        }

        List<NvcDirectory> subDirs = directoryRepository
                .findByParent_IdAndParent_IsDeletedFalseAndIsPrDirFalse(dir.getId());
        for (NvcDirectory subDir : subDirs) {
            recursiveSoftDelete(subDir);
        }

        dir.setIsDeleted(true);
        directoryRepository.save(dir);
    }

    public void renameDir(NvcDirectory directory, String newName) {
        directory.setName(newName);
        directoryRepository.save(directory);
    }

    public ByteArrayResource exportProjectAsZip(Long projectId) {
        try {
            DirectoryNode projectTree = getDirectoryTreeByProject(projectId);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            try (ZipOutputStream zos = new ZipOutputStream(baos)) {
                addDirectoryToZip(zos, projectTree, "");
            }

            return new ByteArrayResource(baos.toByteArray());

        } catch (IOException e) {
            throw new FileProcessingException("Failed to create ZIP file", e);
        }
    }

    private void addDirectoryToZip(ZipOutputStream zos, DirectoryNode dirNode, String parentPath)
            throws IOException {

        String currentPath = parentPath.isEmpty() ? dirNode.getName() : parentPath + "/" + dirNode.getName();

        if (!parentPath.isEmpty()) {
            ZipEntry dirEntry = new ZipEntry(currentPath + "/");
            zos.putNextEntry(dirEntry);
            zos.closeEntry();
        }

        for (FileNode fileNode : dirNode.getFiles()) {
            String filePath = currentPath + "/" + fileNode.getName();
            ZipEntry fileEntry = new ZipEntry(filePath);
            zos.putNextEntry(fileEntry);

            byte[] fileContent = getFileContentById(fileNode.getId());
            zos.write(fileContent);
            zos.closeEntry();
        }

        for (DirectoryNode subDir : dirNode.getSubdirectories()) {
            addDirectoryToZip(zos, subDir, currentPath);
        }
    }

    private byte[] getFileContentById(Long fileId) {
        NvcFile file = fileRepository.findById(fileId)
                .orElseThrow(() -> new NvcFileNotFoundException("File not found with ID: " + fileId));

        return fm.loadFileFromStorage(file.getHash());
    }

    private NvcDirectory createRootDirectory(NvcProject project) {
        NvcDirectory rootDir = NvcDirectory.builder()
                .name(project.getName())
                .project(project)
                .name(project.getName())
                .parent(null)
                .build();

        return directoryRepository.save(rootDir);
    }
}
