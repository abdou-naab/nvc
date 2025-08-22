package dz.nvc.services;

import java.io.IOException;
import java.nio.charset.Charset;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.github.luben.zstd.Zstd;

import dz.nvc.erros.FileProcessingException;
import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileVersion;
import dz.nvc.repositories.FileRepository;
import dz.nvc.repositories.FileVersionRepository;
import dz.nvc.utils.FilesManager;

@Service
public class FileVersionService {

    @Autowired
    private FilesManager fm;

    private final FileVersionRepository fileVersionRepository;
    private final FileRepository fileRepository;

    public FileVersionService(FileVersionRepository fileVersionRepository, FileRepository fileRepository) {
        this.fileVersionRepository = fileVersionRepository;
        this.fileRepository = fileRepository;
    }

    @Transactional
    public NvcFileVersion createFileVersion(NvcFileVersion fileVersion) {
        NvcFile file = fileVersion.getFile();

        if (fileVersion.getIsDelta()) {
            file.setDiffChainLength(file.getDiffChainLength() + 1);
        } else {
            file.setDiffChainLength(0);
        }
        fileRepository.save(file);
        return fileVersionRepository.save(fileVersion);
    }

    public Optional<NvcFileVersion> getFileVersion(Long id) {
        return fileVersionRepository.findById(id);
    }

    public List<NvcFileVersion> getFileVersions(Long id) {
        return fileVersionRepository.findByFile_IdAndIsDeletedFalseOrderByVersionNumberAsc(id);
    }

    public List<NvcFileVersion> getFileVersionsPlusDeleted(Long id) {
        return fileVersionRepository.findByFile_IdOrderByVersionNumberAsc(id);
    }

    public String getFileContentAsText(NvcFileVersion file) {
        try {
            Path filePath = fm.getFilePath(file.getHash());

            byte[] compressedBytes = Files.readAllBytes(filePath);
            byte[] decompressedBytes = Zstd.decompress(compressedBytes, (int) Zstd.decompressedSize(compressedBytes));

            Charset charset = fm.detectCharset(decompressedBytes);
            return new String(decompressedBytes, charset);
        } catch (IOException e) {
            throw new FileProcessingException(
                    "Failed to read file content for file version: " + file.getVersionNumber(), e);
        }
    }

    @Transactional
    public void deleteFileVersion(Long id) {
        fileVersionRepository.deleteById(id);
    }
}
