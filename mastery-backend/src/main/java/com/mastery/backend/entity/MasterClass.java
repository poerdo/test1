package com.mastery.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class MasterClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String instructor;
    private String category;
    private String imageUrl;

    public MasterClass() {}

    public MasterClass(String title, String instructor, String category, String imageUrl) {
        this.title = title;
        this.instructor = instructor;
        this.category = category;
        this.imageUrl = imageUrl;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getInstructor() { return instructor; }
    public String getCategory() { return category; }
    public String getImageUrl() { return imageUrl; }
}
