package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.sql.Timestamp;

@Entity
@Table(name = "nvc_file_versions")
@EntityListeners({ AuditingEntityListener.class })
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcFileVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_file_versions_seq")
    @SequenceGenerator(name = "nvc_file_versions_seq", sequenceName = "nvc_file_versions_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcFile file;

    @Column(nullable = false, name = "version_number")
    private Integer versionNumber;

    @Column(nullable = false, length = 90)
    private String hash;

    @Column(nullable = false, name = "is_delta")
    private Boolean isDelta;

    @Column(nullable = false, name = "file_size")
    private Long fileSize;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @Column(nullable = false, name = "is_base")
    @Builder.Default
    private Boolean isBase = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_matricule")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private NvcUser creator;

    @Column(nullable = false)
    @Builder.Default
    @JsonIgnore
    private Boolean isDeleted = false;
}
