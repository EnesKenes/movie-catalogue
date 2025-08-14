// Uygulama çalışmadan önce çalışır (run)

package com.example.finalproject.config;


import com.example.finalproject.service.RoleService;
import com.example.finalproject.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Configuration;

@RequiredArgsConstructor // autowired şekilde constructor ekler
@Configuration
public class DataLoader implements ApplicationRunner {

    private final UserService userService;
    private final RoleService roleService;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        roleService.checkAndCreateRoles();
        userService.checkAndCreateAdmin();
    }
}
