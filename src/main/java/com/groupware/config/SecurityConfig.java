package com.groupware.config;

import com.groupware.user.User;
import com.groupware.user.UserRepository;
import com.groupware.user.UserService;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.rememberme.TokenBasedRememberMeServices;
import org.springframework.security.web.authentication.rememberme.RememberMeAuthenticationFilter;

@RequiredArgsConstructor
@Configuration
public class SecurityConfig {
    // 입력한 비밀번호를 저장된 BCrypt 해시와 비교할 때 사용하는 객체입니다.
    // BCrypt는 같은 비밀번호도 매번 다른 해시를 만들 수 있어 문자열 직접 비교를 하지 않습니다.
	private final UserRepository userRepository;

	/*
	public User enterUser(User user) {
		String pass = user.getPassword();
		pass = passwordEncoder().encode(pass);
		user.setPassword(pass);
		return userRepository.save(user);
	}*/
	
	
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 자동 로그인 쿠키의 서명과 검증을 담당합니다. 비밀번호를 쿠키에 저장하지 않습니다.
    // key가 바뀌면 기존 쿠키가 무효화됩니다. 운영에서는 환경변수로 긴 비밀값을 설정하세요.
    @Bean
    TokenBasedRememberMeServices rememberMeServices(UserService users,
            @Value("${groupware.security.remember-key}") String key) {
        return new GroupwareRememberMeService(key, users);
    }

    // 요청이 컨트롤러에 도달하기 전에 로그인 여부, CSRF, 로그아웃을 처리하는 규칙입니다.
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, TokenBasedRememberMeServices remember) throws Exception {
        // 로그인 화면과 화면에 필요한 정적 파일, CSRF 조회 주소는 로그인 전에도 접근합니다.
        // 그 밖의 주소는 인증이 필요합니다. FORWARD는 컨트롤러가 HTML로 전달할 때 사용합니다.
        http.authorizeHttpRequests(auth -> auth
                .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.FORWARD).permitAll()
                .requestMatchers("/", "/login.html", "/login/**", "/css/**", "/js/**", "/api/csrf", "/error", "/h2-console/**").permitAll()
                .requestMatchers("/api/members/{id}/role").hasRole("ADMIN")
                .requestMatchers("/api/members/**").hasAnyRole("MANAGER","ADMIN")
                .anyRequest().authenticated())
            // POST 요청은 CSRF 토큰을 검사합니다. H2 콘솔 예외는 로컬 개발용입니다.
            .csrf(csrf -> csrf.ignoringRequestMatchers("/h2-console/**"))
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
            // 화면이 보내는 sabun/password 폼을 Spring Security가 /api/login에서 받습니다.
            .formLogin(form -> form.loginPage("/").loginProcessingUrl("/api/login")
                .usernameParameter("sabun").passwordParameter("password")
                .successHandler((request, response, authentication) -> {
                    // 활동이 계속되더라도 최초 로그인 후 30일이 지나면 만료되도록 시각을 기록합니다.
                    request.getSession().setAttribute(LoginExpiryFilter.EXPIRES_AT,
                            LoginExpiryFilter.newExpiration());
                    response.setStatus(200);
                })
                // 실패 원인을 구분해서 노출하지 않고 화면에 401을 전달합니다.
                .failureHandler((request, response, exception) -> response.setStatus(401))
                .permitAll())
            // remember-me 값이 선택된 로그인에 자동 로그인 쿠키를 발급합니다.
            .rememberMe(config -> config.rememberMeServices(remember))
            // 자동 로그인 검증 이후 세션의 절대 만료 시각을 확인합니다.
            .addFilterAfter(new LoginExpiryFilter(remember), RememberMeAuthenticationFilter.class)
            // 로그아웃 시 세션과 자동 로그인 쿠키를 정리하고 화면에 200을 돌려줍니다.
            .logout(logout -> logout.logoutUrl("/api/logout")
                .logoutSuccessHandler((request, response, authentication) -> response.setStatus(200)));
        return http.build();
    }
    
}
