package com.groupware.config;

import java.io.IOException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;
import org.springframework.web.filter.OncePerRequestFilter;

// 로그인한 사용자의 30일 만료 시각을 요청마다 확인합니다.
class LoginExpiryFilter extends OncePerRequestFilter {
    static final int LOGIN_DAYS = 30;
    static final String EXPIRES_AT = "groupware.loginExpiresAt";
    private final TokenBasedRememberMeServices remember;

    LoginExpiryFilter(TokenBasedRememberMeServices remember) {
        this.remember = remember;
    }

    // 일반 로그인에 성공한 시점부터 30일 뒤의 시간을 구합니다.
    static long newExpiration() {
        return Instant.now().plus(LOGIN_DAYS, ChronoUnit.DAYS).toEpochMilli();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
            FilterChain chain) throws ServletException, IOException {
        Authentication user = SecurityContextHolder.getContext().getAuthentication();
        if (user != null && user.isAuthenticated() && !(user instanceof AnonymousAuthenticationToken)) {
            HttpSession session = request.getSession(false);
            Long expiresAt = session == null ? null : (Long) session.getAttribute(EXPIRES_AT);

            // 만료됐거나 만료 시각이 없으면 로그인을 종료합니다.
            if (expiresAt == null || System.currentTimeMillis() >= expiresAt) {
                if (session != null) session.invalidate();
                SecurityContextHolder.clearContext();
                remember.logout(request, response, user);
                if (request.getRequestURI().startsWith("/api/")) response.setStatus(401);
                else response.sendRedirect(request.getContextPath() + "/");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
