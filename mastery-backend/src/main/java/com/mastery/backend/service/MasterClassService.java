package com.mastery.backend.service;

import com.mastery.backend.dto.MasterClassDto;
import com.mastery.backend.entity.MasterClass;
import com.mastery.backend.repository.MasterClassRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MasterClassService {

    private final MasterClassRepository repository;

    public MasterClassService(MasterClassRepository repository) {
        this.repository = repository;
    }

    // 초기 데이터베이스 세팅 (개발 환경용)
    @PostConstruct
    public void initData() {
        if (repository.count() == 0) {
            repository.save(new MasterClass("Modern French Techniques", "Thomas Keller", "Cooking", "https://example.com/img1.jpg"));
            repository.save(new MasterClass("Creative Writing", "Margaret Atwood", "Writing", "https://example.com/img2.jpg"));
            repository.save(new MasterClass("Business Strategy", "Bob Iger", "Business", "https://example.com/img3.jpg"));
            repository.save(new MasterClass("Graphic Design", "David Carson", "Design", "https://example.com/img4.jpg"));
        }
    }

    @Transactional(readOnly = true)
    public List<MasterClassDto> getAllClasses() {
        return repository.findAll().stream()
                .map(MasterClassDto::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MasterClassDto> getClassesByCategory(String category) {
        return repository.findByCategory(category).stream()
                .map(MasterClassDto::new)
                .collect(Collectors.toList());
    }
}
