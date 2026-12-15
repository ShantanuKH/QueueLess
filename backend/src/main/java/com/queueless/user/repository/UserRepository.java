package com.queueless.user.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import com.queueless.user.entity.User;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

//    Spring Data JPA derived query methods.

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}