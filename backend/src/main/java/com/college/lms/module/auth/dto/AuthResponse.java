package com.college.lms.module.auth.dto;

public class AuthResponse {
    private String message;
    private UserDto user;
    private String accessToken;

    public AuthResponse() {}

    public AuthResponse(String message, UserDto user) {
        this.message = message;
        this.user = user;
    }

    public AuthResponse(String message, UserDto user, String accessToken) {
        this.message = message;
        this.user = user;
        this.accessToken = accessToken;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
}
