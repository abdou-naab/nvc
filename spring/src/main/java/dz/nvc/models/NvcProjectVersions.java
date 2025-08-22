package dz.nvc.models;

import java.sql.Timestamp;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "nvc_project_versions")
@EntityListeners(AuditingEntityListener.class)

@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcProjectVersions {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_project_versions_seq")
    @SequenceGenerator(name = "nvc_project_versions_seq", sequenceName = "nvc_project_versions_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIgnore
    private NvcProject project;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_matricule")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcUser creator = null;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pull_request_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @Builder.Default
    private NvcPullRequest pullRequest = null;
}