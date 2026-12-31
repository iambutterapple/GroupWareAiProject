package com.groupware.user;

import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.groupware.user.UserService.MemberResponse;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
public class LoginController {
	
	private final UserService userService;
	public record MeResponse(
			String sabun,
			String name,
			String buseo,
			String job,
			String manager
			) {};
    // 로그인과 로그아웃 POST 요청에 필요한 CSRF 토큰을 화면에 전달합니다.
    // 화면은 응답의 headerName을 헤더 이름으로, token을 헤더 값으로 사용합니다.
    @GetMapping("/api/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }
    
    
    @GetMapping("/api/me")
    public MeResponse me(Authentication authentication) {
    	String sabun = authentication.getName();
    	
    	User member = userService.findMember(sabun);
    	
    	return new MeResponse(
    			member.getSabun()
    			,member.getName()
    			,member.getBuseo()
    			,member.getJob()
    			,member.getManager()
    			);
    }
    @GetMapping("/api/members")
    public List<MemberResponse> members(){
    	return userService.members();
    }
    @PostMapping("/api/members")
    public String enterUser(@RequestBody User user) {

    	User savedUser = userService.enterUser(user);

    	return "직원 등록이 완료되었습니다.";
    }
    @PutMapping("/api/members/{id}")
    public String updateUser(
            @PathVariable("id") String id,
            @RequestBody User user) {

    	userService.updateUser(id, user);
    	
    	return "직원 수정이 완료되었습니다.";
    }
    @PutMapping("/api/members/{id}/role")
    public String updateRole(
    		@PathVariable("id") String id,
    		@RequestBody User user) {
    	
    	userService.updateRole(id, user);
    	
    	return "권한이 변경 되었습니다.";
    }
}
