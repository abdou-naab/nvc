package dz.nvc.enums;

public enum IssueStatus {
    Ouvert("#f87171"),
    En_cours("#3b82f6"),
    Résolu("#22c55e"),
    Fermé("#9333ea");

    private final String color;

    IssueStatus(String color) {
        this.color = color;
    }

    public String getColor() {
        return color;
    }
}
