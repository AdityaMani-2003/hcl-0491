package com.abes.hrmsdatabase.controller;

import com.abes.hrmsdatabase.model.Employee;
import com.abes.hrmsdatabase.service.EmployeeService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/user/api")
public class EmployeeController {
    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping("/")
    public String health() {
        return "Attendance service is available.";
    }

    @PostMapping("/addemp")
    @ResponseStatus(HttpStatus.CREATED)
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeService.createNewEmployee(employee);
    }

    @GetMapping("/findbyid/{empId}")
    public Employee getEmployee(@PathVariable long empId) {
        return employeeService.getEmployeeById(empId);
    }
}
