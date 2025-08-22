package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import dz.nvc.enums.Role;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.sql.Timestamp;

@Entity
@Table(name = "nvc_users")
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcUser {
        @Id
        @Column(length = 12)
        private String matricule;

        @Column(unique = true, nullable = false, length = 60)
        private String email;

        @Column(name = "username")
        private String username;

        @Column(nullable = false, name = "password_hash")
        @JsonIgnore
        private String passwordHash;

        @Enumerated(EnumType.STRING)
        @Column(nullable = false, length = 20)
        private Role role;

        @CreatedDate
        @Column(updatable = false)
        private Timestamp createdAt;

        @LastModifiedDate
        private Timestamp updatedAt;

        @Column(nullable = false)
        @Builder.Default
        @JsonIgnore
        private Boolean isDeleted = false;
}
