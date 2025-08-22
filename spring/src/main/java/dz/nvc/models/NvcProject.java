package dz.nvc.models;

import java.sql.Timestamp;
import java.util.List;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "nvc_projects")
@EntityListeners(AuditingEntityListener.class)
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class NvcProject {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "nvc_projects_seq")
    @SequenceGenerator(name = "nvc_projects_seq", sequenceName = "nvc_projects_seq", allocationSize = 1)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String name;

    @Column(length = 1000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_matricule")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private NvcUser creator;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_version")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIgnore
    private NvcProjectVersions projectVersion;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "root_dir")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIncludeProperties({ "id", "name", "createdAt", "updatedAt", "isDeleted" })
    @Builder.Default
    private NvcDirectory rootDir = null;

    @CreatedDate
    @Column(updatable = false)
    private Timestamp createdAt;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "nvc_project_members", joinColumns = @JoinColumn(name = "project_id", referencedColumnName = "id"), inverseJoinColumns = @JoinColumn(name = "user_matricule", referencedColumnName = "matricule"))
    @JsonIncludeProperties({ "matricule", "username", "email", "role", "createdAt" })
    private List<NvcUser> members;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    @JsonIgnore
    private List<NvcIssue> issues;

    @Column(nullable = false)
    @Builder.Default
    @JsonIgnore
    private Boolean isDeleted = false;
}