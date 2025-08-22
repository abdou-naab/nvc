package dz.nvc.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import dz.nvc.dtos.DirDTO;
import dz.nvc.dtos.FileDTO;
import dz.nvc.dtos.FileVersionDTO;
import dz.nvc.dtos.PrChangeDTO;
import dz.nvc.dtos.PrChangeMoreDTO;
import dz.nvc.enums.PrChangeAction;
import dz.nvc.models.NvcDirectory;
import dz.nvc.models.NvcFile;
import dz.nvc.models.NvcFileVersion;
import dz.nvc.models.NvcPrChanges;
import dz.nvc.models.NvcPullRequest;
import dz.nvc.repositories.PrChangesRepository;

@Service
public class PrChangesService {
    @Autowired
    PrChangesRepository repo;

    public NvcPullRequest createAndLinkDirPrChange(
            NvcPullRequest pr,
            PrChangeAction changeType,
            NvcDirectory dir) {
        NvcPrChanges prChange = NvcPrChanges.builder()
                .pullRequest(pr)
                .changeType(changeType)
                .directory(dir)
                .build();
        prChange = repo.save(prChange);
        if (pr != null) {
            pr.addPrChange(prChange);
        }

        return pr;
    }

    public NvcPullRequest createAndLinkFilePrChange(
            NvcPullRequest pr,
            PrChangeAction changeType,
            NvcFile file,
            NvcFileVersion newFileVersion) {
        NvcPrChanges prChange = NvcPrChanges.builder()
                .pullRequest(pr)
                .changeType(changeType)
                .file(file)
                .newFileVersion(newFileVersion)
                .build();
        prChange = repo.save(prChange);
        if (pr != null) {
            pr.addPrChange(prChange);
        }

        return pr;
    }

    public NvcPullRequest createAndLinkPrChange(
            NvcPullRequest pr,
            PrChangeAction changeType,
            NvcFile file,
            NvcDirectory dir,
            String newName) {
        NvcPrChanges prChange = NvcPrChanges.builder()
                .pullRequest(pr)
                .changeType(changeType)
                .newName(newName)
                .directory(dir)
                .file(file)
                .build();
        prChange = repo.save(prChange);
        if (pr != null) {
            pr.addPrChange(prChange);
        }

        return pr;
    }

    public NvcPullRequest createDirAddPrChange(NvcPullRequest pr, NvcDirectory dir) {
        pr = createAndLinkDirPrChange(pr, PrChangeAction.ADD_DIR, dir);
        return pr;
    }

    public NvcPullRequest createFileAddPrChange(NvcPullRequest pr, NvcFile file, NvcFileVersion fileVersion) {
        pr = createAndLinkFilePrChange(pr, PrChangeAction.ADD_FILE, file, fileVersion);
        return pr;
    }

    public NvcPullRequest createFileUpdatePrChange(NvcPullRequest pr, NvcFile file, NvcFileVersion fileVersion) {
        pr = createAndLinkFilePrChange(pr, PrChangeAction.FILE_UPDATE, file, fileVersion);
        return pr;
    }

    public NvcPullRequest createDirUpdatePrChange(NvcPullRequest pr, NvcDirectory dir) {
        pr = createAndLinkDirPrChange(pr, PrChangeAction.DIR_UPDATE, dir);
        return pr;
    }

    public NvcPullRequest createFileDeletePrChange(NvcPullRequest pr, NvcFile file) {
        pr = createAndLinkPrChange(pr, PrChangeAction.FILE_DELETE, file, null, null);
        return pr;
    }

    public NvcPullRequest createDirDeletePrChange(NvcPullRequest pr, NvcDirectory dir) {
        pr = createAndLinkPrChange(pr, PrChangeAction.DIR_DELETE, null, dir, null);
        return pr;
    }

    public NvcPullRequest createFileRenamePrChange(NvcPullRequest pr, NvcFile file, String name) {
        pr = createAndLinkPrChange(pr, PrChangeAction.FILE_RENAME, file, null, name);
        return pr;
    }

    public NvcPullRequest createDirRenamePrChange(NvcPullRequest pr, NvcDirectory dir, String name) {
        pr = createAndLinkPrChange(pr, PrChangeAction.DIR_RENAME, null, dir, name);
        return pr;
    }

    public PrChangeDTO toDTO(NvcPrChanges entity) {
        if (entity == null) {
            return null;
        }
        var _id = entity.getId();
        var _pullRequestId = entity.getPullRequest() != null ? entity.getPullRequest().getId() : null;
        var _changeType = entity.getChangeType() != null ? entity.getChangeType().name() : null;
        var _createdAt = entity.getCreatedAt();
        var _newName = entity.getNewName();
        var _fileId = entity.getFile() != null ? entity.getFile().getId() : null;
        var _directoryId = entity.getDirectory() != null ? entity.getDirectory().getId() : null;
        var _newFileVersionId = entity.getNewFileVersion() != null ? entity.getNewFileVersion().getId() : null;

        return PrChangeDTO.builder()
                .id(_id)
                .pullRequestId(_pullRequestId)
                .changeType(_changeType)
                .createdAt(_createdAt)
                .newName(_newName)
                .fileId(_fileId)
                .directoryId(_directoryId)
                .newFileVersionId(_newFileVersionId)
                .build();
    }

    public PrChangeMoreDTO toMoreDTO(NvcPrChanges entity) {
        if (entity == null) {
            return null;
        }
        var _id = entity.getId();
        var _pullRequestId = entity.getPullRequest() != null ? entity.getPullRequest().getId() : null;
        var _changeType = entity.getChangeType() != null ? entity.getChangeType() : null;
        var _createdAt = entity.getCreatedAt();
        var _newName = entity.getNewName();
        var _file = entity.getFile() != null ? FileDTO.fromNvcFile(entity.getFile()) : null;
        var _dir = entity.getDirectory() != null ? DirDTO.fromNvcDirectory(entity.getDirectory()) : null;
        var _newFileVersion = entity.getNewFileVersion() != null
                ? FileVersionDTO.fromFileVersion(entity.getNewFileVersion())
                : null;

        return PrChangeMoreDTO.builder()
                .id(_id)
                .pullRequestId(_pullRequestId)
                .changeType(_changeType)
                .file(_file)
                .directory(_dir)
                .newName(_newName)
                .newFileVersion(_newFileVersion)
                .createdAt(_createdAt)
                .build();
    }

    public List<PrChangeMoreDTO> findByProjectIdAndDate(Long id, LocalDate localDate) {
        LocalDateTime start = localDate.atStartOfDay();
        LocalDateTime end = localDate.plusDays(1).atStartOfDay();

        return repo.findByProjectIdAndDate(id, start, end).stream().map(PrChangeMoreDTO::fromPrChange).toList();
    }
}
