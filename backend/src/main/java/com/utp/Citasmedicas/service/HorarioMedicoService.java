package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.HorarioRequest;
import com.utp.Citasmedicas.entity.Cita;
import com.utp.Citasmedicas.entity.DiaSemana;
import com.utp.Citasmedicas.entity.Doctor;
import com.utp.Citasmedicas.entity.EstadoCita;
import com.utp.Citasmedicas.entity.HorarioMedico;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.DoctorRepository;
import com.utp.Citasmedicas.repository.HorarioMedicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class HorarioMedicoService {

    private final HorarioMedicoRepository horarioRepository;
    private final DoctorRepository doctorRepository;
    private final CitaRepository citaRepository;

    public HorarioMedicoService(HorarioMedicoRepository horarioRepository,
                                DoctorRepository doctorRepository,
                                CitaRepository citaRepository) {
        this.horarioRepository = horarioRepository;
        this.doctorRepository = doctorRepository;
        this.citaRepository = citaRepository;
    }

    public List<HorarioMedico> listarActivosDeDoctor(String colegiatura) {
        return horarioRepository.findByDoctorColegiaturaAndActivoTrue(colegiatura);
    }

    public List<HorarioMedico> misHorarios(String correo) {
        return horarioRepository.findByDoctorColegiatura(doctorDelCorreo(correo).getColegiatura());
    }

    @Transactional
    public HorarioMedico registrarMio(String correo, HorarioRequest request) {
        return registrar(doctorDelCorreo(correo), request);
    }

    @Transactional
    public HorarioMedico registrarPorAdmin(HorarioRequest request) {
        if (request.getColegiatura() == null || request.getColegiatura().isBlank()) {
            throw new RuntimeException("La colegiatura es obligatoria");
        }
        Doctor doctor = doctorRepository.findById(request.getColegiatura())
                .orElseThrow(() -> new RuntimeException("No existe un doctor con la colegiatura " + request.getColegiatura()));
        return registrar(doctor, request);
    }


    @Transactional
    public HorarioMedico cambiarEstado(Long idHorario, boolean activo, String correo, boolean esAdmin) {
        HorarioMedico horario = horarioRepository.findById(idHorario)
                .orElseThrow(() -> new RuntimeException("No existe el horario " + idHorario));

        if (!esAdmin && !correo.equals(horario.getDoctor().getCorreo())) {
            throw new SecurityException("Ese horario no es tuyo");
        }


        if (activo && !horario.isActivo()) {
            long cruces = horarioRepository.contarCruces(horario.getDoctor().getColegiatura(),
                    horario.getDiaSemana(), horario.getHoraInicio(), horario.getHoraFin());
            if (cruces > 0) {
                throw new IllegalStateException("No se puede activar: se cruza con otro horario del " + horario.getDiaSemana());
            }
        }

        horario.setActivo(activo);
        return horarioRepository.save(horario);
    }


    @Transactional
    public void eliminar(Long idHorario, String correo, boolean esAdmin) {
        HorarioMedico horario = horarioRepository.findById(idHorario)
                .orElseThrow(() -> new RuntimeException("No existe el horario " + idHorario));

        if (!esAdmin && !correo.equals(horario.getDoctor().getCorreo())) {
            throw new SecurityException("Ese horario no es tuyo");
        }


        List<Cita> vivas = citaRepository.activasDelDoctor(horario.getDoctor().getColegiatura(),
                LocalDate.now(), List.of(EstadoCita.PENDIENTE, EstadoCita.CONFIRMADA));
        long dentro = vivas.stream()
                .filter(c -> DiaSemana.de(c.getFecha().getDayOfWeek()) == horario.getDiaSemana()
                        && !c.getHora().isBefore(horario.getHoraInicio())
                        && !c.getHoraFin().isAfter(horario.getHoraFin()))
                .count();
        if (dentro > 0) {
            throw new IllegalStateException("No se puede eliminar: tiene " + dentro
                    + " cita(s) PENDIENTE o CONFIRMADA en este horario. Cancelalas o desactiva el horario.");
        }

        horarioRepository.delete(horario);
    }

    private HorarioMedico registrar(Doctor doctor, HorarioRequest request) {

        if (!request.getHoraInicio().isBefore(request.getHoraFin())) {
            throw new RuntimeException("La hora de inicio debe ser antes que la hora de fin");
        }


        long cruces = horarioRepository.contarCruces(doctor.getColegiatura(), request.getDiaSemana(),
                request.getHoraInicio(), request.getHoraFin());
        if (cruces > 0) {
            throw new RuntimeException("Ese horario se cruza con otro del " + request.getDiaSemana());
        }

        HorarioMedico horario = new HorarioMedico(doctor, request.getDiaSemana(),
                request.getHoraInicio(), request.getHoraFin());
        return horarioRepository.save(horario);
    }

    private Doctor doctorDelCorreo(String correo) {
        return doctorRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un doctor asociado"));
    }
}