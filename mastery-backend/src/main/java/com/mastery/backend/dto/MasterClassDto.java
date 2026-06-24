package com.mastery.backend.dto;

import com.mastery.backend.entity.MasterClass;

public class MasterClassDto {
    private Long id;
    private String title;
    private String instructor;
    private String category;
    private String imageUrl;

    public MasterClassDto(MasterClass masterClass) {
        this.id = masterClass.getId();
        this.title = masterClass.getTitle();
        this.instructor = masterClass.getInstructor();
        this.category = masterClass.getCategory();
        this.imageUrl = masterClass.getImageUrl();
    }

    // Getters
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getInstructor() { return instructor; }
    public String getCategory() { return category; }
    public String getImageUrl() { return imageUrl; }
}
