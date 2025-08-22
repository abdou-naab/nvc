package dz.nvc.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dz.nvc.enums.Role;
import dz.nvc.models.NvcUser;

@Repository
public interface UserRepository extends JpaRepository<NvcUser, String>, JpaSpecificationExecutor<NvcUser> {

    boolean existsByEmail(String email);

    Optional<NvcUser> findByEmailIgnoreCaseAndIsDeletedFalse(String email);

    Optional<NvcUser> findByMatriculeAndIsDeletedFalse(String matricule);

    boolean existsByMatriculeAndIsDeletedFalse(String matricule);

    boolean existsByEmailIgnoreCaseAndIsDeletedFalse(String email);

    Optional<NvcUser> findByMatricule(String matricule);

    Optional<NvcUser> findByEmailIgnoreCase(String email);

    List<NvcUser> findAllByIsDeletedFalse();

    List<NvcUser> findByIsDeletedFalseAndRoleIn(List<Role> roles);

    @Query("""
            SELECT u FROM NvcUser u
            WHERE
            (LOWER(u.matricule) LIKE LOWER(CONCAT('%', :query, '%'))
                OR
            LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%')))
            AND
            u.matricule NOT IN :excluded
            AND
            u.isDeleted = false
            """)
    List<NvcUser> searchUsers(@Param("query") String query, @Param("excluded") List<String> excluded);

    @Query(value = """
            SELECT * FROM (
                SELECT u.* FROM nvc_users u
                WHERE
                (LOWER(u.matricule) LIKE LOWER('%' || :query || '%')
                    OR
                LOWER(u.email) LIKE LOWER('%' || :query || '%'))
                AND
                u.matricule NOT IN (:excluded)
                AND
                u.is_deleted = 0
            )
            WHERE ROWNUM <= 6
            """, nativeQuery = true)
    List<NvcUser> searchSixUsers(@Param("query") String query, @Param("excluded") List<String> excluded);

    @Query("SELECT u FROM NvcUser u WHERE u.role != 'USER' AND isDeleted=false")
    List<NvcUser> findAllDevelopers();

}
