package dz.nvc.tokens;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import dz.nvc.services.UserAuthDetails;

import java.io.IOException;

@Component
@SuppressWarnings("SpringProxy")
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final UserAuthDetails userAuthDetails;

    public JwtAuthFilter(@Lazy JwtUtils jwtUtils, @Lazy UserAuthDetails userAuthDetails) {
        this.jwtUtils = jwtUtils;
        this.userAuthDetails = userAuthDetails;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        String path = req.getServletPath();
        return path.startsWith("/api/auth") ||
                path.equals("/index.html") ||
                path.startsWith("/error");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        try {
            String authHeader = req.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                chain.doFilter(req, res);
                return;
            }

            String token = authHeader.substring(7);
            String userEmail = jwtUtils.extractUsername(token);

            // user is not already authenticated
            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = userAuthDetails.loadUserByUsername(userEmail);

                try {
                    if (jwtUtils.isTokenValid(token, userDetails)) {
                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                userDetails, null, userDetails.getAuthorities());

                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
                        SecurityContextHolder.getContext().setAuthentication(authToken);
                    } else {
                        setJwtError(res);
                        return;
                    }
                } catch (ExpiredJwtException e) {
                    setJwtError(res);
                    return;
                }
            }
            chain.doFilter(req, res);
        } catch (ExpiredJwtException e) {
            setJwtError(res);
        }
    }

    private static void setJwtError(HttpServletResponse res) throws IOException {
        res.setHeader("x-token-expired", "true");
        res.sendError(HttpServletResponse.SC_UNAUTHORIZED);
    }
}
