package dz.nvc.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import dz.nvc.enums.PrStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.sql.Timestamp;

//@Entity
//@Table(name = "nvc_reviews")
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcPullRequestReview_old {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_reviews_seq")
    @SequenceGenerator(name = "nvc_reviews_seq", sequenceName = "nvc_reviews_seq", allocationSize = 1)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pull_request_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcPullRequest pullRequest;

    @ManyToOne
    @JoinColumn(name = "reviewer_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcUser reviewer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrStatus status;

    private String comment;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @LastModifiedDate
    private Timestamp updatedAt;
}
