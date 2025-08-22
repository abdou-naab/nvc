package dz.nvc.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import dz.nvc.erros.ResourceNotFoundException;
import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileLock;
import dz.nvc.models.NvcUser;
import dz.nvc.repositories.FileLockRepository;
import dz.nvc.repositories.FileRepository;

import java.util.Optional;

@Service
public class FileLockService {

    @Autowired
    private FileLockRepository fileLockRepository;
    @Autowired
    private FileRepository fileRepository;

    /**
     * Locks the file with the given ID.
     *
     * @param fileId the ID of the file to lock.
     * @param user   the user who locks the file.
     * @return true if the file was successfully locked, false otherwise.
     */
    public boolean lockFile(Long fileId, NvcUser user) {
        Optional<NvcFile> fileOptional = fileRepository.findById(fileId);
        if (fileOptional.isEmpty()) {
            throw new ResourceNotFoundException("File not found with ID: " + fileId);
        }
        if (isFileLocked(fileId)) {
            return false;
        }
        NvcFileLock fileLock = new NvcFileLock();
        fileLock.setFile(fileOptional.get());
        fileLock.setLocker(user);

        fileLockRepository.save(fileLock);
        return true;
    }

    public boolean lockFile(NvcFile file, NvcUser user) {
        if (isFileLocked(file.getId())) {
            return false;
        }
        NvcFileLock fileLock = new NvcFileLock();
        fileLock.setFile(file);
        fileLock.setLocker(user);
        fileLockRepository.save(fileLock);
        return true;
    }

    /**
     * Unlocks the file with the given ID.
     *
     * @param fileId the ID of the file to unlock.
     * @return true if the file lock was removed, false otherwise.
     */
    public boolean unlockFile(Long fileId, NvcUser user) {
        Optional<NvcFileLock> fileLockOptional = fileLockRepository.findByFile_IdAndLocker(fileId, user);
        if (fileLockOptional.isPresent()) {
            fileLockRepository.delete(fileLockOptional.get());
            return true;
        }
        return false;
    }

    /**
     * Checks if the file is currently locked.
     *
     * @param fileId the ID of the file to check.
     * @return true if the file is locked, false otherwise. (a file is locked if it
     *         exists in the FileLock table)
     */
    public boolean isFileLocked(Long fileId) {
        Optional<NvcFileLock> fileLockOptional = fileLockRepository.findByFile_Id(fileId);
        return fileLockOptional.isPresent();
    }
}
