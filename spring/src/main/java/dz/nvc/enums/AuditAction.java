package dz.nvc.enums;

import lombok.Getter;

@Getter
public enum AuditAction {
    PROJECT_CREATE("Project created"),
    COMMENT_CREATE("Comment Added"),
    COMMENT_UPDATE("Comment Modified"),
    COMMENT_DELETE("Comment DELETED"),
    ISSUE_CREATE("Issue created"),
    ISSUE_UPDATE("Issue updated"),
    ISSUE_RESOLVE("Issue resolved"),
    ISSUE_CLOSED("Issue closed"),
    ISSUE_DELETE("Issue deleted"),
    PR_CREATED("Pull request created"),
    PR_ACCEPT("Pull request accepted"),
    PR_REJECT("Pull request rejected"),
    PR_DELETE("Pull request deleted");

    private final String description;

    AuditAction(String description) {
        this.description = description;
    }
}
