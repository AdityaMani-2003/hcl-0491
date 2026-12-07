package com.abes.hrmsdatabase.service;

import com.abes.hrmsdatabase.model.Employee;
import com.abes.hrmsdatabase.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    public Employee createNewEmployee(Employee employee) {
        if (employee.getEmpId() < 1 || employee.getEmpName() == null || employee.getEmpName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid employee ID and name are required.");
        }
        if (employeeRepository.existsById(employee.getEmpId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This employee ID is already in use.");
        }
        return employeeRepository.save(employee);
    }

    public Employee getEmployeeById(long id) {
        return employeeRepository.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found."));
    }
}
