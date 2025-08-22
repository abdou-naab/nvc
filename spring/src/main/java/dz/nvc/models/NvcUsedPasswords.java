package dz.nvc.models;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Table(name = "nvc_used_passwords")
@Entity
@EntityListeners(AuditingEntityListener.class)
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class NvcUsedPasswords {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "used_passwords_seq")
    @SequenceGenerator(name = "used_passwords_seq", sequenceName = "used_passwords_seq", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(referencedColumnName = "matricule")
    @OnDelete(action = OnDeleteAction.CASCADE)
    private NvcUser user;

    private String password;

    @CreatedDate
    @Column(updatable = false, nullable = false)
    private LocalDateTime createdAt;

    public NvcUsedPasswords(NvcUser user, String password) {
        this.user = user;
        this.password = password;
    }

}
