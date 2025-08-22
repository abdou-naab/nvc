package dz.nvc.enums;

public enum IssuePriority {
    Urgent("#ef4444"), // significant & now
    Prioritaire("#f97316"), // significant but not now
    Secondaire("#fde047"), // not significantt & can be done now
    Facultatif("#a3e635"); // zyada 3alayha;

    private final String color;

    IssuePriority(String color) {
        this.color = color;
    }

    public String getColor() {
        return color;
    }

}
