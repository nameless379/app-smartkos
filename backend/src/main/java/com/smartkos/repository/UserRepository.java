package com.smartkos.repository;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartkos.entity.User;
public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByUsername(String username);
}
