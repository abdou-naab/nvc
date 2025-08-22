package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcFileLock;
import dz.nvc.models.NvcUser;

import java.util.Optional;

@Repository
public interface FileLockRepository
        extends JpaRepository<NvcFileLock, Long>, JpaSpecificationExecutor<NvcFileLock> {
    Optional<NvcFileLock> findByFile_Id(Long id);

    @Query("select n from NvcFileLock n where n.file.id = ?1 and n.locker = ?2")
    Optional<NvcFileLock> findByFile_IdAndLocker(Long id, NvcUser locker);

    boolean existsByFile_Directory_IdAndFile_IsDeletedFalse(Long id);

};
