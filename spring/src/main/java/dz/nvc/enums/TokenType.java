package dz.nvc.enums;

public enum TokenType {
    ACCOUNT_VERIFICATION,
    PASSWORD_RESET,
    ROLE_UPGRADE,
    JWT_REFRESH;

    public static TokenType fromString(String typeString) {
        for (TokenType type : TokenType.values()) {
            if (type.name().equalsIgnoreCase(typeString)) {
                return type;
            }
        }
        return null;
    }
}