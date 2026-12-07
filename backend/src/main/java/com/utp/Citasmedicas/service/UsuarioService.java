package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.RegistroRequest;
import com.utp.Citasmedicas.entity.EstadoCita;
import com.utp.Citasmedicas.entity.Paciente;
import com.utp.Citasmedicas.entity.Usuario;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.DoctorRepository;
import com.utp.Citasmedicas.repository.HorarioMedicoRepository;
import com.utp.Citasmedicas.repository.PacienteRepository;
import com.utp.Citasmedicas.repository.UsuarioRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class UsuarioService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;
    private final PacienteRepository pacienteRepository;
    private final DoctorRepository doctorRepository;
    private final CitaRepository citaRepository;
    private final HorarioMedicoRepository horarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          PacienteRepository pacienteRepository,
                          DoctorRepository doctorRepository,
                          CitaRepository citaRepository,
                          HorarioMedicoRepository horarioRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.pacienteRepository = pacienteRepository;
        this.doctorRepository = doctorRepository;
        this.citaRepository = citaRepository;
        this.horarioRepository = horarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDetails loadUserByUsername(String correo) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));

        return User.builder()
                .username(usuario.getCorreo())
                .password(usuario.getPassword())
                .roles(usuario.getRol())
                .disabled(!usuario.isActivo())   // cuenta desactivada = no entra
                .build();
    }

    @Transactional
    public Paciente registrarPaciente(RegistroRequest request) {
        String correo = request.getCorreo().trim().toLowerCase();

        if (usuarioRepository.existsByCorreo(correo)) {
            throw new RuntimeException("El correo ya esta registrado");
        }
        if (pacienteRepository.existsById(request.getDni())) {
            throw new RuntimeException("El DNI ya esta registrado");
        }

        Usuario usuario = new Usuario(correo, passwordEncoder.encode(request.getPassword()), "PACIENTE");
        usuarioRepository.save(usuario);

        Paciente paciente = new Paciente(request.getDni(), request.getNombres(), request.getApellidos(),
                request.getFechaNacimiento(), request.getTelefono(), usuario);
        return pacienteRepository.save(paciente);
    }

    @Transactional
    public Usuario cambiarEstado(Long idUsuario, boolean activo, String correoAdmin) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("No existe el usuario " + idUsuario));

        if (!activo && usuario.getRol().equals("ADMIN") && usuario.isActivo()
                && usuarioRepository.countByRolAndActivoTrue("ADMIN") <= 1) {
            throw new IllegalStateException("No se puede desactivar al unico administrador activo");
        }

        if (!activo) {
            int vivas = citasVivasDe(usuario);
            if (vivas > 0) {
                throw new IllegalStateException("No se puede desactivar: la cuenta tiene " + vivas
                        + " cita(s) PENDIENTE o CONFIRMADA. Cancelalas o atiendelas primero.");
            }
        }
        usuario.setActivo(activo);
        return usuarioRepository.save(usuario);
    }

    @Transactional
    public void eliminar(Long idUsuario, String correoAdmin) {
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RuntimeException("No existe el usuario " + idUsuario));

        if (usuario.getCorreo().equals(correoAdmin)) {
            throw new IllegalStateException("No puedes eliminar tu propia cuenta");
        }

        if (usuario.getRol().equals("MEDICO")) {
            doctorRepository.findByUsuarioCorreo(usuario.getCorreo()).ifPresent(d -> {
                int citas = citaRepository.findByDoctorColegiaturaOrderByFechaDescHoraDesc(d.getColegiatura()).size();
                if (citas > 0) {
                    throw new IllegalStateException(mensajeConHistorial(citas));
                }

                horarioRepository.deleteAll(horarioRepository.findByDoctorColegiatura(d.getColegiatura()));
                doctorRepository.delete(d);
            });
        } else if (usuario.getRol().equals("PACIENTE")) {
            pacienteRepository.findByUsuarioCorreo(usuario.getCorreo()).ifPresent(p -> {
                int citas = citaRepository.findByPacienteDniOrderByFechaDescHoraDesc(p.getDni()).size();
                if (citas > 0) {
                    throw new IllegalStateException(mensajeConHistorial(citas));
                }
                pacienteRepository.delete(p);
            });
        }

        usuarioRepository.delete(usuario);
    }

    private String mensajeConHistorial(int citas) {
        return "No se puede eliminar: la cuenta tiene " + citas
                + " cita(s) en su historial. Desactivala en vez de eliminarla para conservar citas y pagos.";
    }

    private int citasVivasDe(Usuario usuario) {
        List<EstadoCita> vivas = List.of(EstadoCita.PENDIENTE, EstadoCita.CONFIRMADA);
        LocalDate hoy = LocalDate.now();

        if (usuario.getRol().equals("MEDICO")) {
            return doctorRepository.findByUsuarioCorreo(usuario.getCorreo())
                    .map(d -> citaRepository.activasDelDoctor(d.getColegiatura(), hoy, vivas).size())
                    .orElse(0);
        }
        if (usuario.getRol().equals("PACIENTE")) {
            return pacienteRepository.findByUsuarioCorreo(usuario.getCorreo())
                    .map(p -> citaRepository.activasDelPaciente(p.getDni(), hoy, vivas).size())
                    .orElse(0);
        }
        return 0;
    }

    public List<Usuario> listar() {
        return usuarioRepository.findAll();
    }
}