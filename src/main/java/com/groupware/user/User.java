package com.groupware.user;


import java.time.LocalDateTime;

import org.springframework.data.annotation.CreatedDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "MEMBER")
// MEMBER 테이블의 한 행을 나타냅니다. Lombok이 getter와 setter를 생성합니다.
public class User {

	//이름, 이메일, 사번, 부서, 직책, 계정 상태
	// 사번은 업무 규칙에 따라 직접 발급하는 기본 키입니다.
	@Id
	private String sabun;
	
	private String name;
	
	@Column(unique = true)
	private String email;
	
	@Column
	private String buseo;
	
	@Column
	private String job;
	
	@Column
	// 로그인 서비스는 ACTIVE 상태인 회원만 인증합니다.
	private String status;
	
	@Column
	private String manager;
	
	@CreatedDate
	private LocalDateTime updateDate; 
	
	// 로그인 시 Spring Security가 입력 비밀번호와 비교할 BCrypt 해시를 저장합니다.
	private String password;
}
