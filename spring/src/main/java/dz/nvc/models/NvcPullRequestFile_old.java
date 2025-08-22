package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

//@Entity
//@Table(name = "nvc_pull_request_file")
@EntityListeners(AuditingEntityListener.class)
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcPullRequestFile_old {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_pull_request_file_seq")
    @SequenceGenerator(name = "nvc_pull_request_file_seq", sequenceName = "nvc_pull_request_file_seq", allocationSize = 1)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pull_request_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcPullRequest pullRequest;

    @ManyToOne
    @JoinColumn(name = "file_version_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcFileVersion fileVersion;
}