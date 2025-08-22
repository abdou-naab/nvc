package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import dz.nvc.enums.PrStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "nvc_pull_requests", uniqueConstraints = {
        @UniqueConstraint(name = "uk_pr_title_project", columnNames = { "title", "project_id" }) })
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcPullRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_pull_requests_seq")
    @SequenceGenerator(name = "nvc_pull_requests_seq", sequenceName = "nvc_pull_requests_seq", allocationSize = 1)
    private Long id;

    @OneToMany(mappedBy = "pullRequest", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference
    @Builder.Default
    private List<NvcPrChanges> prChanges = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false, referencedColumnName = "id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIncludeProperties({ "id" })
    private NvcProject project;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_matricule", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private NvcUser creator;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PrStatus status = PrStatus.OPEN;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    // TO BE omitted
    @LastModifiedDate
    private Timestamp updatedAt;

    public void addPrChange(NvcPrChanges change) {
        if (this.prChanges == null) {
            this.prChanges = new ArrayList<>();
        }
        if (!this.prChanges.contains(change)) {
            this.prChanges.add(0, change);
            if (change.getPullRequest() != this) {
                change.setPullRequest(this);
            }
        }
    }

    public void removePrChange(NvcPrChanges change) {
        if (this.prChanges == null) {
            return;
        }
        if (this.prChanges.remove(change)) {
            if (change.getPullRequest() == this) {
                change.setPullRequest(null);
            }
        }
    }

    // merged by ?? currently letting only the owner.
}
