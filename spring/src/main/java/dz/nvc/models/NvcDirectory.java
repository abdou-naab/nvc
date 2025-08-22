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
@Table(name = "nvc_directories")
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcDirectory {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_directories_seq")
    @SequenceGenerator(name = "nvc_directories_seq", sequenceName = "nvc_directories_seq", allocationSize = 1)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIncludeProperties({ "id" })
    private NvcProject project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id", nullable = true)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcDirectory parent;

    // pr requests that are not yet responded to have isPrDir: true.
    @Builder.Default
    private Boolean isPrDir = false;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @LastModifiedDate
    private Timestamp updatedAt;

    @Builder.Default
    private Boolean isDeleted = false;

}
