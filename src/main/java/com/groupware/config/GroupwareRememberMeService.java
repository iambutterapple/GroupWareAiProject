package com.groupware.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;

// 자동 로그인 쿠키는 Spring Security가 검증하고, 이 클래스는 기존 만료 시각을 세션에 옮깁니다.
class GroupwareRememberMeService extends TokenBasedRememberMeServices {
    GroupwareRememberMeService(String key, UserDetailsService users) {
        super(key, users);
        setTokenValiditySeconds(LoginExpiryFilter.LOGIN_DAYS * 24 * 60 * 60);
    }

    @Override
    protected UserDetails processAutoLoginCookie(String[] tokens, HttpServletRequest request,
            HttpServletResponse response) {
        // 서명과 만료 검증이 성공해야 아래 코드로 진행합니다.
        UserDetails user = super.processAutoLoginCookie(tokens, request, response);
        // tokens[1]은 쿠키에 들어 있는 최초 만료 시각입니다. 재로그인해도 연장하지 않습니다.
        long expiresAt = Long.parseLong(tokens[1]);
        request.getSession().setAttribute(LoginExpiryFilter.EXPIRES_AT, expiresAt);
        return user;
    }
}
