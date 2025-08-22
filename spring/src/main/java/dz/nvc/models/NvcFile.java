package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.sql.Timestamp;

@Entity
@Table(name = "nvc_files")
@EntityListeners(AuditingEntityListener.class)
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcFile {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_files_seq")
    @SequenceGenerator(name = "nvc_files_seq", sequenceName = "nvc_files_seq", allocationSize = 1)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 90, nullable = false)
    private String hash;

    @Column(nullable = false, name = "file_size")
    private Long fileSize;

    @Column(nullable = false, name = "mime_type")
    private String mimeType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private NvcUser uploader;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "last_version")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    @JsonIncludeProperties({ "id", "versionNumber" })
    private NvcFileVersion lastVersion = null;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "directory_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIncludeProperties({ "id" })
    private NvcDirectory directory;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @LastModifiedDate
    private Timestamp updatedAt;

    @Builder.Default
    private Boolean isPrFile = false;

    @Column(nullable = false, name = "diff_chain_length")
    @Builder.Default
    private Integer diffChainLength = 0;

    @Builder.Default
    private Boolean isDeleted = false;
}