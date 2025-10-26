package net.springboot.studio3_photo.mappers.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserCreateDTO {
    private String reference;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private String profilePictureUrl;
    private Double totalPrice;
    private Double advance;
}
