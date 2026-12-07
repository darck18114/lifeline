package com.utp.Citasmedicas.config;

import com.utp.Citasmedicas.entity.Especialidad;
import com.utp.Citasmedicas.entity.Usuario;
import com.utp.Citasmedicas.repository.EspecialidadRepository;
import com.utp.Citasmedicas.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatosIniciales implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final EspecialidadRepository especialidades;
    private final PasswordEncoder encoder;

    public DatosIniciales(UsuarioRepository usuarios, EspecialidadRepository especialidades, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.especialidades = especialidades;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (usuarios.count() == 0) {
            usuarios.save(new Usuario("admin@clinica.pe", encoder.encode("admin123"), "ADMIN"));
        }
        if (especialidades.count() == 0) {
            especialidades.save(new Especialidad("Medicina General", "Atención general"));
            especialidades.save(new Especialidad("Pediatría", "Atención de niños"));
            especialidades.save(new Especialidad("Cardiología", "Corazón y circulación"));
        }
    }
}