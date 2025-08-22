package dz.nvc.models;

import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "nvc_comments")
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
@Setter
public class NvcComments {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_comments_seq")
    @SequenceGenerator(name = "nvc_comments_seq", sequenceName = "nvc_comments_seq", allocationSize = 1)
    private Long id;
    @Column(nullable = false)
    private String text;
    @Column(nullable = false)
    @Builder.Default
    private Boolean isDeleted = false;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issue_id", referencedColumnName = "id", nullable = false)
    @JsonIgnore
    private NvcIssue issue;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_matricule", referencedColumnName = "matricule", nullable = false)
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private NvcUser user;
    @CreatedDate
    @Column(updatable = false, nullable = false)
    private LocalDateTime createdAt;
    @LastModifiedDate
    private LocalDateTime updatedAt;
}
