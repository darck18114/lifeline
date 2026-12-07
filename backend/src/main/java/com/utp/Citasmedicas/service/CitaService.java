package com.utp.Citasmedicas.service;
import com.utp.Citasmedicas.dto.CambioEstadoRequest;
import com.utp.Citasmedicas.dto.CitaRequest;
import com.utp.Citasmedicas.dto.TurnoDisponible;
import com.utp.Citasmedicas.entity.*;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.DoctorRepository;
import com.utp.Citasmedicas.repository.HorarioMedicoRepository;
import com.utp.Citasmedicas.repository.PacienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class CitaService {

    private static final List<EstadoCita> OCUPAN = List.of(
            EstadoCita.PENDIENTE, EstadoCita.CONFIRMADA, EstadoCita.COMPLETADA);

    private final CitaRepository citaRepository;
    private final DoctorRepository doctorRepository;
    private final PacienteRepository pacienteRepository;
    private final HorarioMedicoRepository horarioRepository;

    public CitaService(CitaRepository citaRepository,
                       DoctorRepository doctorRepository,
                       PacienteRepository pacienteRepository,
                       HorarioMedicoRepository horarioRepository) {
        this.citaRepository = citaRepository;
        this.doctorRepository = doctorRepository;
        this.pacienteRepository = pacienteRepository;
        this.horarioRepository = horarioRepository;
    }


    public List<Cita> listar() {
        return citaRepository.findAll();
    }


    public List<Cita> misCitas(String correo, String rol) {
        if (rol.equals("PACIENTE")) {
            return citaRepository.findByPacienteDniOrderByFechaDescHoraDesc(pacienteDelCorreo(correo).getDni());
        }
        return citaRepository.findByDoctorColegiaturaOrderByFechaDescHoraDesc(doctorDelCorreo(correo).getColegiatura());
    }


    @Transactional
    public Cita registrar(CitaRequest request, String correo, String rol) {


        Paciente paciente;
        if (rol.equals("PACIENTE")) {
            paciente = pacienteDelCorreo(correo);
        } else {
            if (request.getDniPaciente() == null || request.getDniPaciente().isBlank()) {
                throw new RuntimeException("El DNI del paciente es obligatorio");
            }
            paciente = pacienteRepository.findById(request.getDniPaciente())
                    .orElseThrow(() -> new RuntimeException("No existe un paciente con DNI " + request.getDniPaciente()));
        }


        Doctor doctor = doctorRepository.buscarBloqueando(request.getColegiaturaDoctor())
                .orElseThrow(() -> new RuntimeException(
                        "No existe un doctor con colegiatura " + request.getColegiaturaDoctor()));


        if (doctor.getUsuario() != null && !doctor.getUsuario().isActivo()) {
            throw new RuntimeException("El doctor no esta disponible");
        }
        if (doctor.getEspecialidad() == null) {
            throw new RuntimeException("El doctor no tiene una especialidad asignada, por ahora no recibe citas");
        }

        if (!doctor.getEspecialidad().isActivo()) {
            throw new RuntimeException("La especialidad " + doctor.getEspecialidad().getNombre()
                    + " esta desactivada, por ahora no recibe citas nuevas");
        }

        LocalDate fecha = request.getFecha();
        LocalTime inicio = request.getHora();

        int duracion = doctor.getDuracionMinutos();
        LocalTime fin = inicio.plusMinutes(duracion);


        if (fecha.isBefore(LocalDate.now())) {
            throw new RuntimeException("No se puede sacar cita en una fecha pasada");
        }
        if (fecha.equals(LocalDate.now()) && !inicio.isAfter(LocalTime.now())) {
            throw new RuntimeException("Esa hora ya paso");
        }
        if (!fin.isAfter(inicio)) {
            throw new RuntimeException("La cita no puede pasar de la medianoche");
        }


        DiaSemana dia = DiaSemana.de(fecha.getDayOfWeek());
        List<HorarioMedico> horarios = horarioRepository
                .findByDoctorColegiaturaAndDiaSemanaAndActivoTrue(doctor.getColegiatura(), dia);
        boolean dentroDelHorario = horarios.stream().anyMatch(h ->
                !inicio.isBefore(h.getHoraInicio()) && !fin.isAfter(h.getHoraFin()));
        if (!dentroDelHorario) {
            throw new RuntimeException("El doctor no atiende el " + dia + " de " + inicio + " a " + fin);
        }

        List<Cita> delDia = citaRepository.citasDelDia(doctor.getColegiatura(), fecha, OCUPAN);
        boolean cruce = delDia.stream().anyMatch(c ->
                c.getHora().isBefore(fin) && c.getHoraFin().isAfter(inicio));
        if (cruce) {
            throw new RuntimeException("El doctor ya tiene una cita en ese horario");
        }

        List<Cita> delPaciente = citaRepository.citasDelPaciente(paciente.getDni(), fecha, OCUPAN);
        boolean pacienteOcupado = delPaciente.stream().anyMatch(c ->
                c.getHora().isBefore(fin) && c.getHoraFin().isAfter(inicio));
        if (pacienteOcupado) {
            throw new RuntimeException("El paciente ya tiene otra cita en ese horario");
        }

        boolean esTurno = horarios.stream().anyMatch(h -> {
            long min = java.time.Duration.between(h.getHoraInicio(), inicio).toMinutes();
            return min >= 0 && min % duracion == 0;
        });
        if (!esTurno) {
            throw new RuntimeException("Esa hora no es un turno valido del doctor");
        }

        Cita cita = new Cita(generarCodigo(), doctor, paciente, fecha, inicio, duracion, request.getMotivo());
        cita.setCosto(doctor.getCosto());   // el precio lo pone el doctor
        return citaRepository.save(cita);
    }

    @Transactional
    public Cita cambiarEstado(String codigo, CambioEstadoRequest request, String correo, String rol) {
        Cita cita = citaRepository.findById(codigo)
                .orElseThrow(() -> new RuntimeException("No existe la cita " + codigo));
        EstadoCita nuevo = request.getEstado();

        if (rol.equals("PACIENTE")) {
            if (!correo.equals(cita.getPaciente().getCorreo())) {
                throw new SecurityException("Esa cita no es tuya");
            }
            if (nuevo != EstadoCita.CANCELADA) {
                throw new SecurityException("El paciente solo puede CANCELAR su cita");
            }
        }
        if (rol.equals("MEDICO")) {
            if (!correo.equals(cita.getDoctor().getCorreo())) {
                throw new SecurityException("Esa cita no es de tu agenda");
            }
            if (nuevo == EstadoCita.CANCELADA) {
                throw new SecurityException("El medico no cancela: CONFIRMA, RECHAZA o COMPLETA");
            }
        }

        boolean permitido = switch (cita.getEstado()) {
            case PENDIENTE -> nuevo == EstadoCita.CONFIRMADA || nuevo == EstadoCita.RECHAZADA
                    || nuevo == EstadoCita.CANCELADA;
            case CONFIRMADA -> nuevo == EstadoCita.COMPLETADA || nuevo == EstadoCita.CANCELADA;
            case RECHAZADA, CANCELADA, COMPLETADA -> false;   // ya terminaron
        };
        if (!permitido) {
            throw new RuntimeException("No se puede pasar de " + cita.getEstado() + " a " + nuevo);
        }

        boolean sinMotivo = request.getObservacion() == null || request.getObservacion().isBlank();
        if ((nuevo == EstadoCita.CANCELADA || nuevo == EstadoCita.RECHAZADA) && sinMotivo) {
            throw new RuntimeException("Indica el motivo de la " + (nuevo == EstadoCita.CANCELADA ? "cancelacion" : "rechazo"));
        }

        if (rol.equals("PACIENTE") && nuevo == EstadoCita.CANCELADA && !cita.isPuedeCancelar()) {
            throw new RuntimeException("Solo puedes cancelar hasta " + Cita.HORAS_PARA_CANCELAR
                    + " horas antes de la cita. Comunicate con la clinica.");
        }

        if (nuevo == EstadoCita.CANCELADA || nuevo == EstadoCita.RECHAZADA) {
            cita.setCanceladaPor(rol);
        }
        cita.setEstado(nuevo);
        if (request.getObservacion() != null && !request.getObservacion().isBlank()) {
            cita.setObservacion(request.getObservacion());
        }
        return citaRepository.save(cita);
    }

    public List<TurnoDisponible> disponibilidad(String colegiatura, LocalDate fecha) {
        Doctor doctor = doctorRepository.findById(colegiatura)
                .orElseThrow(() -> new RuntimeException("No existe un doctor con colegiatura " + colegiatura));
        if (doctor.getUsuario() != null && !doctor.getUsuario().isActivo()) {
            throw new RuntimeException("El doctor esta inactivo");
        }
        if (doctor.getEspecialidad() == null) {
            throw new RuntimeException("El doctor no tiene especialidad asignada");
        }
        if (!doctor.getEspecialidad().isActivo()) {
            throw new RuntimeException("La especialidad " + doctor.getEspecialidad().getNombre() + " esta inactiva");
        }

        List<TurnoDisponible> turnos = new ArrayList<>();
        int duracion = doctor.getDuracionMinutos();
        if (duracion <= 0) {
            return turnos;
        }

        List<HorarioMedico> deLaSemana = horarioRepository.findByDoctorColegiaturaAndActivoTrue(colegiatura);
        List<HorarioMedico> deEseDia = horarioRepository.findByDoctorColegiaturaAndDiaSemanaAndActivoTrue(
                colegiatura, DiaSemana.de(fecha.getDayOfWeek()));
        if (deEseDia.isEmpty()) {
            return turnos;
        }

        LocalTime desde = deLaSemana.stream().map(HorarioMedico::getHoraInicio).min(LocalTime::compareTo).get();
        LocalTime hasta = deLaSemana.stream().map(HorarioMedico::getHoraFin).max(LocalTime::compareTo).get();
        desde = desde.isBefore(LocalTime.of(1, 0)) ? LocalTime.MIDNIGHT : desde.minusHours(1);
        hasta = hasta.isAfter(LocalTime.of(22, 59)) ? LocalTime.MAX : hasta.plusHours(1);

        List<Cita> ocupadas = citaRepository.citasDelDia(colegiatura, fecha, OCUPAN);
        LocalDateTime ahora = LocalDateTime.now();

        LocalTime t = desde;
        while (!t.plusMinutes(duracion).isAfter(hasta) && t.plusMinutes(duracion).isAfter(t)) {
            final LocalTime ini = t;
            final LocalTime fin = t.plusMinutes(duracion);
            boolean dentro = deEseDia.stream().anyMatch(h ->
                    !ini.isBefore(h.getHoraInicio()) && !fin.isAfter(h.getHoraFin()));
            boolean ocupado = ocupadas.stream().anyMatch(c ->
                    c.getHora().isBefore(fin) && c.getHoraFin().isAfter(ini));
            boolean pasado = LocalDateTime.of(fecha, ini).isBefore(ahora);

            String estado;
            if (!dentro) {
                estado = "FUERA_HORARIO";
            } else if (pasado) {
                estado = "PASADO";
            } else if (ocupado) {
                estado = "OCUPADO";
            } else {
                estado = "LIBRE";
            }
            turnos.add(new TurnoDisponible(ini, fin, estado.equals("LIBRE"), estado));
            t = fin;
        }
        return turnos;
    }

    private String generarCodigo() {
        String ultimo = citaRepository.ultimoCodigo();
        int siguiente = (ultimo == null) ? 1 : Integer.parseInt(ultimo.substring(4)) + 1;
        return String.format("CIT-%05d", siguiente);
    }

    private Paciente pacienteDelCorreo(String correo) {
        return pacienteRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un paciente asociado"));
    }

    private Doctor doctorDelCorreo(String correo) {
        return doctorRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un doctor asociado"));
    }
}