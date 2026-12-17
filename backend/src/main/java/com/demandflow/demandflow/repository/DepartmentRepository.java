package com.demandflow.demandflow.repository;

import com.demandflow.demandflow.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends  JpaRepository<Department, Long>{

}
