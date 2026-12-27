package com.groupware.main;

import org.springframework.stereotype.Controller;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class GrouWareMainController {

    @GetMapping("/")
    public String login(Authentication authentication) {
        // 이미 로그인한 사용자는 대시보드로 이동합니다. 익명 사용자는 로그인 화면을 봅니다.
        if (authentication != null && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken)) {
            return "redirect:/dashboard";
        }
        return "forward:/login/login.html"; // 주소는 /를 유지하고 HTML을 서버 내부에서 전달합니다.
    }
    @GetMapping("/login.html")
    public String redirectLogin() {
        // 예전 로그인 주소로 들어오면 브라우저 주소를 /로 통일합니다.
        return "redirect:/";
    }

    @GetMapping("/dashboard")
    public String dashboard() {
        // 인증을 통과한 요청에 대시보드 HTML을 전달합니다.
        return "forward:/index.html";
    }
    
}
