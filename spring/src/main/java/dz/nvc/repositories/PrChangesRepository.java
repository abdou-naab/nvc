package dz.nvc.repositories;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.models.NvcPrChanges;

@Repository
public interface PrChangesRepository extends JpaRepository<NvcPrChanges, Long>, JpaSpecificationExecutor<NvcPrChanges> {

    @Query("SELECT p FROM NvcPrChanges p WHERE p.pullRequest.project.id = :projectId AND p.createdAt >= :date AND p.createdAt < :nextDay")
    List<NvcPrChanges> findByProjectIdAndDate(@Param("projectId") Long projectId, @Param("date") LocalDateTime date,
            @Param("nextDay") LocalDateTime nextDay);
};