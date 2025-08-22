package dz.nvc.services;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import dz.nvc.models.NvcUser;
import dz.nvc.repositories.UserRepository;

import java.util.List;
import java.util.Optional;

@Service
public class UserAuthDetails implements UserDetailsService {

    private final UserRepository userRepository;

    public UserAuthDetails(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private boolean isNumeric(String str) {
        try {
            Double.parseDouble(str);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {

        Optional<NvcUser> userOptional = Optional.empty();

        if (isNumeric(identifier)) {
            userOptional = userRepository.findByMatricule(identifier);
        }
        if (userOptional.isEmpty()) {
            userOptional = userRepository.findByEmailIgnoreCaseAndIsDeletedFalse(identifier);
        }

        var user = userOptional.orElseThrow(
                () -> new UsernameNotFoundException("User not found with identifier: " + identifier));
        return new User(
                user.getEmail(),
                user.getPasswordHash(),
                List.of(user.getRole()));
    }
}
