package com.groupware.user;

import java.util.Optional;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
// Spring Security가 사번으로 계정을 찾을 때 사용하는 서비스입니다.
public class UserService implements UserDetailsService {
    // Lombok이 생성한 생성자를 통해 Repository가 주입됩니다.
    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String sabun) {
        // 사번은 MEMBER 테이블의 기본 키입니다. 없는 계정은 인증 실패로 처리됩니다.
        User member = userRepository.findById(sabun)
                .orElseThrow(() -> new UsernameNotFoundException("회원을 찾을 수 없습니다."));
        // DB 회원 정보를 Spring Security가 이해하는 UserDetails로 변환합니다.
        // 비밀번호는 BCrypt 해시여야 하며 ACTIVE가 아닌 계정은 로그인할 수 없습니다.
        // 현재 권한은 ROLE_USER로 고정되어 있어 향후 회원 역할과 연결할 수 있습니다.
        return org.springframework.security.core.userdetails.User.withUsername(member.getSabun())
                .password(member.getPassword())
                .authorities("ROLE_USER")
                .disabled(!"ACTIVE".equals(member.getStatus()))
                .build();
    }
    public User findMember(String sabun) {
  	
    	return userRepository.findById(sabun)
    			.orElseThrow(() -> new IllegalArgumentException("회원을 찾을 수 없습니다."));
    }
}
