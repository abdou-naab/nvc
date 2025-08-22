package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcDirectory;
import dz.nvc.models.NvcFile;

import java.util.List;
import java.util.Optional;

@Repository
public interface FileRepository extends JpaRepository<NvcFile, Long>, JpaSpecificationExecutor<NvcFile> {

    @Query("select n from NvcFile n where n.hash = :hash")
    Optional<NvcFile> findByHash(@Param("hash") String hash);

    Optional<NvcFile> findByIdAndIsDeletedFalseAndIsPrFileFalse(Long id);

    @Query("SELECT f FROM NvcFile f WHERE f.isDeleted = false and f.directory.id IN :dirIds")
    List<NvcFile> findByDirectoryIdIn(@Param("dirIds") List<Long> dirIds);

    List<NvcFile> findByDirectory_IdAndIsDeletedFalseAndIsPrFileFalse(Long id);

    List<NvcFile> findByDirectory_Project_IdAndIsDeletedFalse(Long id);

    List<NvcFile> findByDirectory_Project_Id(Long id);

    boolean existsByNameIgnoreCaseAndDirectory(String name, NvcDirectory directory);

    boolean existsByHashIgnoreCaseAndDirectory(String hash, NvcDirectory directory);

    @Query("SELECT f, fl FROM NvcFile f " +
            "LEFT JOIN NvcFileLock fl ON fl.file.id = f.id " +
            "WHERE f.directory.project.id = :projectId " +
            "AND f.isDeleted = false " +
            "AND f.isPrFile = false " +
            "ORDER BY f.name")
    List<Object[]> findFilesWithLocksByProjectId(@Param("projectId") Long projectId);

    @Query("select (count(n) > 0) from NvcFile n where upper(n.name) = upper(:name) and n.directory.id = :dirId and n.isDeleted = false")
    boolean fileExistsInDirectory(@Param("name") String name, @Param("dirId") Long dirId);
};
