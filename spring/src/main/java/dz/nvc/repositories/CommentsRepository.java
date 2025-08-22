package dz.nvc.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import dz.nvc.models.NvcComments;

import java.util.List;

public interface CommentsRepository extends JpaRepository<NvcComments, Long> {
        @Query("select n from NvcComments n where n.issue.id = :id and n.isDeleted = false")
        List<NvcComments> findByIssue_IdAndIsDeletedFalse(@Param("id") Long id);

        @Query("SELECT COUNT(c) FROM NvcComments c " +
                        "WHERE EXTRACT(YEAR FROM c.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM c.createdAt) = :month " +
                        "AND c.isDeleted = false")
        Integer countCommentsByMonth(@Param("year") Integer year, @Param("month") Integer month);

        @Query("SELECT COUNT(c) FROM NvcComments c " +
                        "WHERE c.user.matricule = :matricule " +
                        "AND EXTRACT(YEAR FROM c.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM c.createdAt) = :month " +
                        "AND c.isDeleted = false")
        Integer countByUserAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

        @Query("SELECT COUNT(c) FROM NvcComments c " +
                        "WHERE c.user.matricule = :matricule " +
                        "AND EXTRACT(YEAR FROM c.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM c.createdAt) = :month " +
                        "AND c.isDeleted = false")
        Integer countByUserAndIssueCommentsAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);

        @Query(" SELECT COUNT(c) FROM NvcComments c " +
                        "WHERE c.user.matricule = :matricule " +
                        "AND c.issue.reporter.matricule != :matricule " +
                        "AND EXTRACT(YEAR FROM c.createdAt) = :year " +
                        "AND EXTRACT(MONTH FROM c.createdAt) = :month " +
                        "AND c.isDeleted = false")
        Integer countCollaborationByUserAndMonth(@Param("matricule") String matricule,
                        @Param("year") Integer year,
                        @Param("month") Integer month);
}