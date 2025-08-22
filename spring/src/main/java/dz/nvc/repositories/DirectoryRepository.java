package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcDirectory;

import java.util.List;
import java.util.Optional;

@Repository
public interface DirectoryRepository extends JpaRepository<NvcDirectory, Long>, JpaSpecificationExecutor<NvcDirectory> {

        Optional<NvcDirectory> findByIdAndIsDeletedFalseAndIsPrDirFalse(Long id);

        Optional<NvcDirectory> findByIdAndIsPrDirFalse(Long id);

        List<NvcDirectory> findByProject_IdAndIsDeletedFalseAndIsPrDirFalse(Long id);

        List<NvcDirectory> findByParent_IdAndParent_IsDeletedFalseAndIsPrDirFalse(Long id);

        List<NvcDirectory> findByProject_IdAndIsDeletedFalse(Long id);

        boolean existsByNameIgnoreCaseAndParent_IdAndIsDeletedFalseAndIsPrDirFalse(String name, @Nullable Long id);

        @Query("SELECT d.id FROM NvcDirectory d WHERE d.project.id = :projectId AND d.isDeleted = false and d.isPrDir = false")
        List<Long> findDirectoryIdsByProjectIdAndIsDeletedFalse(@Param("projectId") Long projectId);

};
