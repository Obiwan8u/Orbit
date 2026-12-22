package com.example.OrbitSchoolManagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.OrbitSchoolManagement.model.UserAccount;

public interface UserAccountRepository extends JpaRepository<UserAccount, Integer> {
    Optional<UserAccount> findByUsernameIgnoreCase(String username);

    boolean existsByEmailIgnoreCase(String email);

    List<UserAccount> findByTeacherId(Integer teacherId);

    List<UserAccount> findByStudentId(Integer studentId);
}
