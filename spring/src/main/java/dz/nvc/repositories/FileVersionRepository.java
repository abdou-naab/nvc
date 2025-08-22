package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcFileVersion;

import java.util.List;

@Repository
public interface FileVersionRepository
        extends JpaRepository<NvcFileVersion, Long>, JpaSpecificationExecutor<NvcFileVersion> {

    List<NvcFileVersion> findByFile_IdAndIsDeletedFalseOrderByVersionNumberAsc(Long id);

    List<NvcFileVersion> findByFile_IdOrderByVersionNumberAsc(Long id);

    /*
     * BROKEN: LIMIT not supported
     * 
     * @Query("SELECT v FROM NvcFileVersion v WHERE v.file.id = :fileId ORDER BY v.versionNumber DESC LIMIT 1"
     * )
     * Optional<NvcFileVersion> findLatestVersionByFileId(@Param("fileId") Long
     * fileId);
     * 
     */

};
