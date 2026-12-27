package com.groupware.user;

import org.springframework.data.jpa.repository.JpaRepository;

// User 엔티티와 String 타입의 사번으로 회원을 조회하는 JPA 저장소입니다.
// Spring Data JPA가 findById, save 등의 구현을 생성합니다.
public interface UserRepository extends JpaRepository<User, String>{

	
}
