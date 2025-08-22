package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import dz.nvc.enums.PrChangeAction;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.sql.Timestamp;

@Entity
@Table(name = "nvc_pr_changes")
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcPrChanges {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_pr_changes_seq")
    @SequenceGenerator(name = "nvc_pr_changes_seq", sequenceName = "nvc_pr_changes_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pull_request_id")
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonBackReference
    @Builder.Default
    private NvcPullRequest pullRequest = null;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, name = "change_type")
    private PrChangeAction changeType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "file_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcFile file = null;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "directory_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcDirectory directory = null;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "original_file_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcFile originalFile = null;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "original_dir_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcDirectory originalDir = null;

    @Column(name = "new_name")
    private String newName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "new_file_version_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcFileVersion newFileVersion = null;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    public void setPullRequest(NvcPullRequest pullRequest) {
        if (this.pullRequest != null && this.pullRequest != pullRequest) {
            this.pullRequest.getPrChanges().remove(this);
        }
        this.pullRequest = pullRequest;
        if (pullRequest != null && !pullRequest.getPrChanges().contains(this)) {
            pullRequest.getPrChanges().add(this);
        }
    }
}