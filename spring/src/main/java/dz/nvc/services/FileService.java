package dz.nvc.services;

import com.github.difflib.patch.PatchFailedException;
import com.github.luben.zstd.Zstd;
import com.github.luben.zstd.ZstdInputStream;

import dz.nvc.dtos.FileDTO;
import dz.nvc.erros.*;
import dz.nvc.models.*;
import dz.nvc.repositories.FileRepository;
import dz.nvc.repositories.FileVersionRepository;
import dz.nvc.utils.FileAndVersion;
import dz.nvc.utils.FilesManager;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.Charset;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.*;

@Service
public class FileService {

    @Autowired
    private FileRepository fileRepo;
    @Autowired
    private FileLockService fileLockService;
    @Autowired
    private FilesManager fm;
    @Autowired
    private FileVersionRepository fileVersionRepository;
    @Autowired
    private FileVersionService fileVersionService;
    @Autowired
    private PrChangesService prChangesService;

    @Value("${app.storage.path}")
    private String baseStoragePath;
    @Value("${diff_chain_threshold}")
    private Integer diff_chain_threshold;

    public void acceptAddFile(NvcPrChanges change) {
        var file = change.getFile();
        file.setIsPrFile(false);
        file.setLastVersion(change.getNewFileVersion());
        fileRepo.save(file);
    }

    public void acceptUpdateSingleFile(NvcPrChanges change) {
        var file = change.getFile();
        var version = change.getNewFileVersion();
        file.setLastVersion(version);
        if (version.getIsBase()) {
            // todo: re-"whats" that
            cleanOldDiffs(file, version);
        }
        file = fileRepo.save(file);
    }

    public boolean isTextFile(NvcFile file) {

        String mimetype = file.getMimeType();
        return mimetype != null && mimetype.startsWith("text");
    }

    public boolean shouldReturnFullContent(NvcFile file) {
        return isTextFile(file) && file.getFileSize() < 3 * 1024 * 1024;
    }

    public String getFileContentAsText(NvcFile file) {
        try {
            Path filePath = fm.getFilePath(file.getHash());

            byte[] compressedBytes = Files.readAllBytes(filePath);
            byte[] decompressedBytes = Zstd.decompress(compressedBytes, (int) Zstd.decompressedSize(compressedBytes));

            Charset charset = fm.detectCharset(decompressedBytes);
            return new String(decompressedBytes, charset);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to read file content for file: " + file.getName(), e);
        }
    }

    public InputStreamResource getFileContentAsStream(NvcFile file) {
        try {
            Path filePath = fm.getFilePath(file.getHash());

            InputStream fileStream = Files.newInputStream(filePath, StandardOpenOption.READ);
            ZstdInputStream zstdInputStream = new ZstdInputStream(fileStream);

            return new InputStreamResource(zstdInputStream);
        } catch (IOException e) {
            throw new FileProcessingException("Failed to read file content for file: " + file.getName(), e);
        }
    }

    public List<FileDTO> getFilesByProject(Long id) {
        return fileRepo.findByDirectory_Project_IdAndIsDeletedFalse(id).stream().map(FileDTO::fromNvcFile).toList();
    }

    public List<FileDTO> getAllFilesByProject(Long id) {
        return fileRepo.findByDirectory_Project_Id(id).stream().map(FileDTO::fromNvcFile).toList();
    }

    @Transactional
    public boolean isFileNameUsed(NvcFile file, String newFileName) {
        return fileRepo.fileExistsInDirectory(newFileName, file.getDirectory().getId());
    }

    public Optional<NvcFile> findFileById(Long id, boolean includeDeleted) {
        if (includeDeleted) {
            return fileRepo.findById(id);
        } else {
            return fileRepo.findByIdAndIsDeletedFalseAndIsPrFileFalse(id);
        }
    }

    public FileAndVersion saveFileAndVersion(
            String name,
            NvcFile file,
            String hash,
            long size,
            boolean isDelta,
            int versionNumber,
            Boolean isBase,
            NvcUser user) {
        var version = saveVersion(file, hash, size, isDelta, versionNumber, isBase, user);
        file.setName(name);
        file.setLastVersion(version);
        file.setHash(hash);
        file.setFileSize(size);
        file = fileRepo.save(file);
        return new FileAndVersion(file, version);
    }

    public NvcFileVersion saveVersion(
            NvcFile file,
            String hash,
            long size,
            boolean isDelta,
            int versionNumber,
            Boolean isBase,
            NvcUser user) {
        var version = NvcFileVersion.builder()
                .file(file)
                .hash(hash)
                .fileSize(size)
                .isDelta(isDelta)
                .versionNumber(versionNumber)
                .creator(user)
                .isBase(versionNumber == 1 || isBase)
                .build();
        version = fileVersionService.createFileVersion(version);
        return version;
    }

    @Transactional
    public void softDeleteFile(Long id) {
        NvcFile file = fileRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("File not found"));
        file.setIsDeleted(true);
        fileRepo.save(file);
    }

    @Transactional
    public void softDeleteFile(NvcFile file) {
        file.setIsDeleted(true);
        fileRepo.save(file);
    }

    @Transactional
    public NvcFileVersion mergeDiffChain(NvcFile file, NvcFileVersion lastBase, List<NvcFileVersion> diffChain) {
        byte[] baseContent = fm.loadFileFromStorage(lastBase.getHash());
        byte[] reconstructedContent = baseContent;
        for (var diffVersion : diffChain) {
            byte[] diffBytes = fm.loadFileFromStorage(diffVersion.getHash());
            try {
                reconstructedContent = fm.applyDiff(reconstructedContent, diffBytes);
            } catch (PatchFailedException e) {
                throw new FileProcessingException(
                        "Failed reconstruct file version(id:" + diffVersion.getId() + ") from diffs: " + file.getName(),
                        e);
            }
        }
        byte[] mergedDiff = fm.computeDiff(baseContent, reconstructedContent);
        String mergedDiffHash = fm.computeHash(mergedDiff);
        fm.storeFile(mergedDiffHash, mergedDiff);

        // Use the version number of the last diff in the chain.
        int newVersionNumber = diffChain.get(diffChain.size() - 1).getVersionNumber();
        NvcFileVersion mergedVersion = NvcFileVersion.builder()
                .file(file)
                .versionNumber(newVersionNumber)
                .hash(mergedDiffHash)
                .fileSize((long) mergedDiff.length)
                .isDelta(true)
                .isBase(false)
                .build();
        fileVersionService.createFileVersion(mergedVersion);

        for (NvcFileVersion diffVersion : diffChain) {
            fileVersionRepository.delete(diffVersion);
        }

        return mergedVersion;
    }

    @Transactional
    public void cleanOldDiffs(NvcFile file, NvcFileVersion newBaseVersion) {

        List<NvcFileVersion> versions = fileVersionRepository
                .findByFile_IdAndIsDeletedFalseOrderByVersionNumberAsc(file.getId());

        NvcFileVersion lastBase = null;
        for (NvcFileVersion version : versions) {
            if (version.getVersionNumber() < newBaseVersion.getVersionNumber() && version.getIsBase()) {
                if (lastBase == null || version.getVersionNumber() > lastBase.getVersionNumber()) {
                    lastBase = version;
                }
            }
        }
        if (lastBase == null) {
            return;
        }

        // Collect all diff versions between lastBase and newBaseVersion.
        List<NvcFileVersion> diffChain = new ArrayList<>();
        for (NvcFileVersion version : versions) {
            if (version.getVersionNumber() < newBaseVersion.getVersionNumber() &&
                    version.getIsDelta() &&
                    version.getVersionNumber() > lastBase.getVersionNumber()) {
                diffChain.add(version);
            }
        }

        if (!diffChain.isEmpty() && diffChain.size() > 1) {
            mergeDiffChain(file, lastBase, diffChain);
        }
    }

    public void renameFile(NvcFile file, String newName) {
        file.setName(newName);
        fileRepo.save(file);
    }

    public NvcPullRequest fileUpdatePrChange(
            NvcPullRequest pr,
            Long fileId,
            String newFileName,
            byte[] fileBytes,
            NvcUser user,
            boolean isBase) {
        var file = fileRepo.findById(fileId).orElseThrow(
                () -> new NvcFileNotFoundException("file not found"));
        boolean namesChanged = newFileName != null && !newFileName.equals(file.getName());

        try {
            String newContentHash = fm.computeHash(fileBytes);
            if (namesChanged) {
                boolean nameUsed = isFileNameUsed(file, newFileName);
                if (nameUsed) {
                    throw new BadRequestException(
                            file.getDirectory().getName() + " already have a file named '" + newFileName + "'");
                }
                pr = prChangesService.createFileRenamePrChange(pr, file, newFileName);
            }
            /*
             * this was removed because update dir uses this function and i dont want
             * takssar rass, for now at least.
             * if (!Objects.equals(file.getMimeType(),
             * AdvancedMimeTypeDetector.detectMimeType(newFileName, fileBytes))){
             * throw new BadRequestException("Files "+ file.getName() + "and " + newFileName
             * + " don't have the same mimetype" );
             * }
             */

            long newFileSize = fileBytes.length;
            var latestVersion = file.getLastVersion();

            if (latestVersion == null) {
                fm.storeFile(newContentHash, fileBytes);
                var version = saveVersion(file, newContentHash, newFileSize, false, 1, isBase, user);
                return prChangesService.createFileAddPrChange(pr, file, version);
            }
            var newVersionNumber = latestVersion.getVersionNumber() + 1;

            if (isBase) {
                fm.storeFile(newContentHash, fileBytes);
                var version = saveVersion(file, newContentHash, newFileSize, false, newVersionNumber, true, user);
                return prChangesService.createFileUpdatePrChange(pr, file, version);
            }

            if (isTextFile(file)) {

                if (file.getDiffChainLength() >= diff_chain_threshold) {
                    var versions = fileVersionRepository
                            .findByFile_IdAndIsDeletedFalseOrderByVersionNumberAsc(file.getId());
                    NvcFileVersion lastBase = null;
                    for (NvcFileVersion version : versions) {
                        if (version.getIsBase()) {
                            lastBase = version;
                        }
                    }
                    List<NvcFileVersion> diffChain = new ArrayList<>();
                    for (NvcFileVersion version : versions) {
                        if (version.getIsDelta() && lastBase != null
                                && version.getVersionNumber() > lastBase.getVersionNumber()) {
                            diffChain.add(version);
                        }
                    }
                    if (diffChain.size() > 1) {
                        mergeDiffChain(file, lastBase, diffChain);
                        file.setDiffChainLength(0);
                        file = fileRepo.save(file);
                    }
                }

                byte[] latestFileBytes = fm.loadFileFromStorage(latestVersion.getHash());
                byte[] diffBytes = fm.computeDiff(latestFileBytes, fileBytes);

                long diffSize = diffBytes.length;
                long fullSize = fileBytes.length;

                boolean isSmallFile = fullSize < 8 * 1024; // < 8 KB

                if (isSmallFile || diffSize >= fullSize * 0.5) {
                    fm.storeFile(newContentHash, fileBytes);
                    var version = saveVersion(file, newContentHash, newFileSize, false, newVersionNumber, false, user);
                    return prChangesService.createFileUpdatePrChange(pr, file, version);
                } else {
                    String diffHash = fm.computeHash(diffBytes);
                    fm.storeFile(diffHash, diffBytes);
                    // Store diff if < 50%
                    var version = saveVersion(file, diffHash, diffSize, true, newVersionNumber, false, user);
                    return prChangesService.createFileUpdatePrChange(pr, file, version);

                }
            } else {
                fm.storeFile(newContentHash, fileBytes);
                var version = saveVersion(file, newContentHash, newFileSize, false, newVersionNumber, false, user);
                return prChangesService.createFileUpdatePrChange(pr, file, version);
            }
        } finally {
            fileLockService.unlockFile(file.getId(), user);
        }
    }

}
