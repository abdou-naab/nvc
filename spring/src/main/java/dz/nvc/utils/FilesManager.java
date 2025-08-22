package dz.nvc.utils;

import java.io.IOException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.List;

import org.mozilla.universalchardet.UniversalDetector;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.github.difflib.DiffUtils;
import com.github.difflib.UnifiedDiffUtils;
import com.github.difflib.patch.Patch;
import com.github.difflib.patch.PatchFailedException;
import com.github.luben.zstd.Zstd;

import dz.nvc.erros.FileProcessingException;
import dz.nvc.erros.FileStorageException;
import dz.nvc.erros.NvcFileNotFoundException;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;

@Service
@AllArgsConstructor
@RequiredArgsConstructor
public class FilesManager {

    @Value("${app.storage.path}")
    private String baseStoragePath;

    @Transactional
    public Path getFilePath(String hash) {
        return Paths.get(baseStoragePath, hash.substring(0, 2), hash);
    }

    @Transactional
    public byte[] loadFileFromStorage(String hash) {
        try {
            Path filePath = getFilePath(hash);
            if (!Files.exists(filePath)) {
                throw new NvcFileNotFoundException("File with hash " + hash + " not found in storage");
            }
            byte[] compressedBytes = Files.readAllBytes(filePath);
            return Zstd.decompress(compressedBytes, (int) Zstd.decompressedSize(compressedBytes));
        } catch (IOException e) {
            throw new FileProcessingException("Failed to read file data", e);
        }
    }

    @Transactional
    public Charset detectCharset(byte[] bytes) {
        UniversalDetector detector = new UniversalDetector(null);
        detector.handleData(bytes, 0, bytes.length);
        detector.dataEnd();
        String encoding = detector.getDetectedCharset();
        detector.reset();
        return (encoding != null) ? Charset.forName(encoding) : StandardCharsets.UTF_8;
    }

    @Transactional
    public String computeHash(byte[] data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(data);
            StringBuilder sb = new StringBuilder();
            for (byte b : hashBytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new FileProcessingException("Failed to hash file", e);
        }
    }

    @Transactional
    public void storeFile(String hash, byte[] fileData) {
        Path filePath = getFilePath(hash);

        try {
            Path parentDir = filePath.getParent();
            if (parentDir != null) {
                Files.createDirectories(parentDir);
            }
        } catch (IOException e) {
            throw new FileStorageException("Failed to create directories for file: " + hash, e);
        }
        byte[] compressedData = Zstd.compress(fileData);
        try {
            Files.write(filePath, compressedData, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
        } catch (IOException e) {
            throw new FileStorageException("Failed to store file: " + hash, e);
        }
    }

    @Transactional
    public byte[] computeDiff(byte[] oldFileBytes, byte[] newFileBytes) {
        Charset charset = detectCharset(oldFileBytes);
        List<String> oldLines = Arrays.asList(new String(oldFileBytes, charset).split("\n"));
        List<String> newLines = Arrays.asList(new String(newFileBytes, charset).split("\n"));
        Patch<String> patch = DiffUtils.diff(oldLines, newLines);
        return patch.toString().getBytes(charset);
    }

    public byte[] applyDiff(byte[] originalFile, byte[] diffBytes) throws PatchFailedException {
        Charset charset = detectCharset(originalFile);
        List<String> originalLines = Arrays.asList(new String(originalFile, charset).split("\n"));
        List<String> diffLines = Arrays.asList(new String(diffBytes, charset).split("\n"));

        Patch<String> patch = UnifiedDiffUtils.parseUnifiedDiff(diffLines);
        List<String> patchedLines = patch.applyTo(originalLines);

        String patchedContent = String.join("\n", patchedLines);

        return patchedContent.getBytes(charset);
    }

}
