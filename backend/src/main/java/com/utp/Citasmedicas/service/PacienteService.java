package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.PacienteActualizarRequest;
import com.utp.Citasmedicas.entity.Paciente;
import com.utp.Citasmedicas.repository.PacienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PacienteService {

    private final PacienteRepository pacienteRepository;

    public PacienteService(PacienteRepository pacienteRepository) {
        this.pacienteRepository = pacienteRepository;
    }

    public List<Paciente> listar() {
        return pacienteRepository.findAll();
    }

    public Paciente buscarPorDni(String dni) {
        return pacienteRepository.findById(dni)
                .orElseThrow(() -> new RuntimeException("No existe un paciente con DNI " + dni));
    }

    public Paciente miPerfil(String correo) {
        return pacienteRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un paciente asociado"));
    }

    @Transactional
    public Paciente actualizarMiPerfil(String correo, PacienteActualizarRequest request) {
        return actualizar(miPerfil(correo), request);
    }

    @Transactional
    public Paciente actualizarPorDni(String dni, PacienteActualizarRequest request) {
        return actualizar(buscarPorDni(dni), request);
    }

    private Paciente actualizar(Paciente paciente, PacienteActualizarRequest request) {
        paciente.setNombres(request.getNombres());
        paciente.setApellidos(request.getApellidos());
        paciente.setFechaNacimiento(request.getFechaNacimiento());
        paciente.setTelefono(request.getTelefono());
        return pacienteRepository.save(paciente);
    }
}
