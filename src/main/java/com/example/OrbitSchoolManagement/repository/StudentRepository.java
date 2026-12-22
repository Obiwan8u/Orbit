package com.example.OrbitSchoolManagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.example.OrbitSchoolManagement.model.Student;

public interface StudentRepository extends JpaRepository<Student, Integer>, JpaSpecificationExecutor<Student> {
    List<Student> findByCourse_Id(Integer courseId);

    List<Student> findByBatch_Id(Integer batchId);
}
