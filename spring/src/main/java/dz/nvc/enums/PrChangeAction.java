package dz.nvc.enums;

import lombok.Getter;

@Getter
public enum PrChangeAction {
    DIR_UPDATE("Directory updated"),
    DIR_DELETE("Directory deleted"),
    DIR_RENAME("Directory renamed"),
    ADD_FILE("File added"),
    ADD_DIR("Directory added"),
    FILE_RENAME("File renamed"),
    FILE_UPDATE("File updated"),
    FILE_DELETE("File deleted"),
    PROJECT_UPDATE("Project updated");

    private final String description;

    PrChangeAction(String description) {
        this.description = description;
    }
}
