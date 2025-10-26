package net.springboot.studio3_photo.mappers.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
public class UserWithReceiptDTO {
    private Long id;
    private String reference;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private String profilePictureUrl;
    private Date createdAt;

    private Double totalPrice;
    private Double advance;
    private Double rest;
}
