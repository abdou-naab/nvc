package dz.nvc.erros;

public class NvcFileNotFoundException extends RuntimeException {
    public NvcFileNotFoundException(String message) {
        super(message);
    }
}
