package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.ConsultaRequest;
import com.utp.Citasmedicas.dto.DoctorActualizarRequest;
import com.utp.Citasmedicas.dto.DoctorRequest;
import com.utp.Citasmedicas.entity.Doctor;
import com.utp.Citasmedicas.entity.Especialidad;
import com.utp.Citasmedicas.entity.EstadoCita;
import com.utp.Citasmedicas.entity.Usuario;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.DoctorRepository;
import com.utp.Citasmedicas.repository.EspecialidadRepository;
import com.utp.Citasmedicas.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final EspecialidadRepository especialidadRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final CitaRepository citaRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         EspecialidadRepository especialidadRepository,
                         UsuarioRepository usuarioRepository,
                         PasswordEncoder passwordEncoder,
                         CitaRepository citaRepository) {
        this.doctorRepository = doctorRepository;
        this.especialidadRepository = especialidadRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.citaRepository = citaRepository;
    }

    public List<Doctor> listar() {
        return doctorRepository.findAll();
    }

    public Doctor buscarPorColegiatura(String colegiatura) {
        return doctorRepository.findById(colegiatura).orElse(null);
    }

    public List<Doctor> buscarPorEspecialidad(String especialidad) {
        return doctorRepository.findByEspecialidadNombreIgnoreCase(especialidad);
    }

    public Doctor miPerfil(String correo) {
        return doctorRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un doctor asociado"));
    }

    @Transactional
    public Doctor registrar(DoctorRequest request) {
        String correo = request.getCorreo().trim().toLowerCase();

        if (doctorRepository.existsById(request.getColegiatura())) {
            throw new RuntimeException("Ya existe un doctor con la colegiatura " + request.getColegiatura());
        }
        if (usuarioRepository.existsByCorreo(correo)) {
            throw new RuntimeException("El correo ya esta registrado");
        }
        Especialidad especialidad = buscarEspecialidadActiva(request.getIdEspecialidad());

        Usuario usuario = new Usuario(correo, passwordEncoder.encode(request.getPassword()), "MEDICO");
        usuarioRepository.save(usuario);

        Doctor doctor = new Doctor(request.getColegiatura(), request.getNombres(), request.getApellidos(),
                request.getTelefono(), especialidad, usuario);
        doctor.setDuracionMinutos(request.getDuracionMinutos());
        doctor.setCosto(request.getCosto());
        return doctorRepository.save(doctor);
    }

    @Transactional
    public Doctor actualizar(String colegiatura, DoctorActualizarRequest request) {
        Doctor doctor = doctorRepository.findById(colegiatura)
                .orElseThrow(() -> new RuntimeException("No existe un doctor con la colegiatura " + colegiatura));

        doctor.setNombres(request.getNombres());
        doctor.setApellidos(request.getApellidos());
        doctor.setTelefono(request.getTelefono());
        doctor.setEspecialidad(buscarEspecialidadActiva(request.getIdEspecialidad()));
        return doctorRepository.save(doctor);
    }

    @Transactional
    public Doctor actualizarConsulta(String colegiatura, ConsultaRequest request, String correo, String rol) {
        Doctor doctor = doctorRepository.findById(colegiatura)
                .orElseThrow(() -> new RuntimeException("No existe un doctor con la colegiatura " + colegiatura));

        if (rol.equals("MEDICO") && !correo.equals(doctor.getCorreo())) {
            throw new SecurityException("Solo puedes cambiar tu propia consulta");
        }

        boolean cambiaDuracion = !request.getDuracionMinutos().equals(doctor.getDuracionMinutos());
        if (cambiaDuracion) {
            boolean hayVivas = !citaRepository.activasDelDoctor(colegiatura, LocalDate.now(),
                    List.of(EstadoCita.PENDIENTE, EstadoCita.CONFIRMADA)).isEmpty();
            if (hayVivas) {
                throw new RuntimeException("No puedes cambiar la duración mientras haya citas pendientes o confirmadas. "
                        + "Espera a que se atiendan o se cancelen.");
            }
        }

        doctor.setDuracionMinutos(request.getDuracionMinutos());
        doctor.setCosto(request.getCosto());
        return doctorRepository.save(doctor);
    }

    private Especialidad buscarEspecialidadActiva(Long idEspecialidad) {
        Especialidad especialidad = especialidadRepository.findById(idEspecialidad)
                .orElseThrow(() -> new RuntimeException("No existe la especialidad " + idEspecialidad));
        if (!especialidad.isActivo()) {
            throw new RuntimeException("La especialidad " + especialidad.getNombre() + " esta desactivada");
        }
        return especialidad;
    }
}