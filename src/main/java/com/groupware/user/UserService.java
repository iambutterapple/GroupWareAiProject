package com.groupware.user;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.security.core.userdetails.User.UserBuilder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.stereotype.Service;

import com.groupware.config.SecurityConfig;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
// Spring Security가 사번으로 계정을 찾을 때 사용하는 서비스입니다.
public class UserService implements UserDetailsService {
    // Lombok이 생성한 생성자를 통해 Repository가 주입됩니다.
    private final UserRepository userRepository;
    private final SecurityConfig securityConfig;
    private final PasswordEncoder passwordEncoder;
    
    public record MemberResponse(
    	    String sabun,
    	    String name,
    	    String buseo,
    	    String job,
            String email,
            String manager
    	) {}
    
    @Override
    public UserDetails loadUserByUsername(String sabun) {
        // 사번은 MEMBER 테이블의 기본 키입니다. 없는 계정은 인증 실패로 처리됩니다.
        User member = userRepository.findById(sabun)
                .orElseThrow(() -> new UsernameNotFoundException("회원을 찾을 수 없습니다."));
        // DB 회원 정보를 Spring Security가 이해하는 UserDetails로 변환합니다.
        // 비밀번호는 BCrypt 해시여야 하며 ACTIVE가 아닌 계정은 로그인할 수 없습니다.
        // 현재 권한은 ROLE_USER로 고정되어 있어 향후 회원 역할과 연결할 수 있습니다.
        
        UserBuilder role = org.springframework.security.core.userdetails.User.withUsername(member.getSabun())
                		.password(member.getPassword())
                		.disabled(!"ACTIVE".equals(member.getStatus()));
        
        if("03".equals(member.getManager()))
        {
            return role.authorities("ROLE_ADMIN")
                    .build();
        }else if("02".equals(member.getManager()))
        {
            return role.authorities("ROLE_MANAGER")
                    .build();
        	
        }else if("01".equals(member.getManager()))
        {
            return role.authorities("ROLE_EMPLOYEE")
                    .build();
        }
        throw new UsernameNotFoundException("등록되지 않은 권한입니다.");

        /*
        return org.springframework.security.core.userdetails.User.withUsername(member.getSabun())
                .password(member.getPassword())
                .authorities("ROLE_USER")
                .disabled(!"ACTIVE".equals(member.getStatus()))
                .build();
    	*/
    }
    public User findMember(String sabun) {
  	
    	return userRepository.findById(sabun)
    			.orElseThrow(() -> new IllegalArgumentException("회원을 찾을 수 없습니다."));
    }
    public List<MemberResponse> members(){
        List<User> users = userRepository.findAll();

        List<MemberResponse> result = new ArrayList<>();

        for (User user : users) {
            MemberResponse member = new MemberResponse(
                    user.getSabun(),
                    user.getName(),
                    user.getBuseo(),
                    user.getJob(),
                    user.getEmail(),
                    user.getManager()
            );

            result.add(member);
        }

        return result;
    }
    public User enterUser(User user) {
        // 등록 화면에서 사용하는 부서 코드와 직책을 서버에서도 확인합니다.
        if (user.getName() == null || user.getName().isBlank()
                || user.getEmail() == null || !user.getEmail().contains("@")
                || user.getBuseo() == null || !Set.of("MGT", "MKT", "DEV", "SALES", "HR").contains(user.getBuseo())
                || user.getJob() == null || !Set.of("STAFF", "ASSOCIATE", "MANAGER", "DEPUTY_MANAGER",
                        "GENERAL_MANAGER", "TEAM_LEAD", "CEO").contains(user.getJob())
                || user.getPassword() == null || user.getPassword().length() < 8
                || user.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "등록 정보를 확인해 주세요.");
        }
        if (userRepository.existsByEmail(user.getEmail().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 등록된 이메일입니다.");
        }
        user.setEmail(user.getEmail().trim());
        // 일반 직원 등록에서는 요청에 포함된 권한을 사용하지 않습니다.
        user.setManager("01");
        user.setStatus("ACTIVE");
    	LocalDateTime today = LocalDateTime.now();
    	String sabun = today.format(DateTimeFormatter.BASIC_ISO_DATE);
    	String zerosabun = null;
    	long countsabun = userRepository.countBySabunStartingWith(sabun) + 1;
    	
    	if(countsabun < 10)
    		zerosabun =  "0"+ countsabun;
    	else 
    		zerosabun = String.valueOf(countsabun);
    	
    	sabun = sabun + zerosabun;
    	
    	user.setSabun(sabun);
        if (userRepository.existsById(sabun)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 발급된 사번입니다.");
        }
    	
    	String pass = user.getPassword();
		pass = passwordEncoder.encode(pass);
		user.setPassword(pass);
    	
        try {
            return userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "등록 정보가 기존 데이터와 충돌합니다.", exception);
        }
    }
    public  User updateUser(String sabun,User user) {
    	
    	
    	User findsabun = userRepository.findById(sabun).orElseThrow(()->new IllegalArgumentException("데이터가 없습니다."));
    	
    	Map<String, Integer> map = new HashMap<String, Integer>();
    	
    	map.put("STAFF", 1);
    	map.put("ASSOCIATE", 2);
    	map.put("MANAGER", 3);
    	map.put("DEPUTY_MANAGER", 4);
    	map.put("GENERAL_MANAGER", 5);
    	if (!map.containsKey(findsabun.getJob()) || !map.containsKey(user.getJob())) {
    	    throw new IllegalArgumentException("직급을 확인해 주세요.");
    	}

    	int oldJob = map.get(findsabun.getJob()); // 기존 직급
    	int newJob = map.get(user.getJob());     // 변경 직급

    	if (newJob < oldJob) 
    	    throw new IllegalArgumentException("기존보다 낮은 직급으로 변경할 수 없습니다.");
    	
    	LocalDateTime today = LocalDateTime.now();
    	String todaydate = today.format(DateTimeFormatter.BASIC_ISO_DATE);
    	
    	findsabun.setBuseo(user.getBuseo());
    	findsabun.setEmail(user.getEmail());
    	findsabun.setJob(user.getJob());
    	findsabun.setName(user.getName());
    	findsabun.setUpdateDate(LocalDateTime.now());
    	
    	return userRepository.save(findsabun);
    }
    public void updateRole(String sabun,User user) {
    	
    	User findsabun = userRepository.findById(sabun).orElseThrow(()->new IllegalArgumentException("데이터가 없습니다."));
    	
       	Set<String> allowedRoles = Set.of("01","02");

        if ("03".equals(findsabun.getManager())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "프로그램 관리자 권한은 별도로 관리합니다.");
        }
    	
       	if(user.getManager() == null || !allowedRoles.contains(user.getManager()))
    		throw new IllegalArgumentException("유효하지 않는 코드입니다.");
    	
    	findsabun.setManager(user.getManager());
    	
    	userRepository.save(findsabun);
    	
    }
}
