package com.mastery.backend.controller;

import com.mastery.backend.common.ApiResponse;
import com.mastery.backend.dto.MasterClassDto;
import com.mastery.backend.service.MasterClassService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = "*")
public class ClassController {

    private final MasterClassService service;

    public ClassController(MasterClassService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<MasterClassDto>> getAllClasses() {
        List<MasterClassDto> classes = service.getAllClasses();
        return ApiResponse.success(classes);
    }

    @GetMapping("/category/{category}")
    public ApiResponse<List<MasterClassDto>> getByCategory(@PathVariable String category) {
        List<MasterClassDto> classes = service.getClassesByCategory(category);
        return ApiResponse.success(classes);
    }
}
