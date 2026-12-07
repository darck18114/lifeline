package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.PagoRequest;
import com.utp.Citasmedicas.entity.*;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.PacienteRepository;
import com.utp.Citasmedicas.repository.PagoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class PagoService {

    private final PagoRepository pagoRepository;
    private final CitaRepository citaRepository;
    private final PacienteRepository pacienteRepository;

    public PagoService(PagoRepository pagoRepository,
                       CitaRepository citaRepository,
                       PacienteRepository pacienteRepository) {
        this.pagoRepository = pagoRepository;
        this.citaRepository = citaRepository;
        this.pacienteRepository = pacienteRepository;
    }


    public List<Pago> listar(String periodo) {
        LocalDateTime[] rango = rango(periodo);
        if (rango == null) {
            return pagoRepository.findAll();
        }
        return pagoRepository.findByFechaPagoGreaterThanEqualAndFechaPagoLessThanOrderByFechaPagoDesc(
                rango[0], rango[1]);
    }


    public List<Pago> deCita(String codigo) {
        return pagoRepository.findByCitaCodigo(codigo);
    }


    public List<Pago> misPagos(String correo) {
        Paciente paciente = pacienteRepository.findByUsuarioCorreo(correo)
                .orElseThrow(() -> new RuntimeException("Tu cuenta no tiene un paciente asociado"));
        return pagoRepository.findByCitaPacienteDniOrderByFechaPagoDesc(paciente.getDni());
    }


    public Map<String, BigDecimal> resumen(String periodo) {
        LocalDateTime[] rango = rango(periodo);
        if (rango == null) {
            return Map.of(
                    "cobrado", pagoRepository.totalPorEstado(EstadoPago.COMPLETADO),
                    "porCobrar", pagoRepository.totalPorEstado(EstadoPago.PENDIENTE));
        }
        return Map.of(
                "cobrado", pagoRepository.totalPorEstadoEntre(EstadoPago.COMPLETADO, rango[0], rango[1]),
                "porCobrar", pagoRepository.totalPorEstadoEntre(EstadoPago.PENDIENTE, rango[0], rango[1]));
    }

    private LocalDateTime[] rango(String periodo) {
        if (periodo == null || periodo.isBlank() || periodo.equalsIgnoreCase("TODOS")) {
            return null;
        }
        LocalDate hoy = LocalDate.now();
        switch (periodo.toUpperCase()) {
            case "HOY":
                return new LocalDateTime[]{hoy.atStartOfDay(), hoy.plusDays(1).atStartOfDay()};
            case "MES":
                LocalDate primerDia = hoy.withDayOfMonth(1);
                return new LocalDateTime[]{primerDia.atStartOfDay(), primerDia.plusMonths(1).atStartOfDay()};
            case "ANIO":
                LocalDate primerEnero = hoy.withDayOfYear(1);
                return new LocalDateTime[]{primerEnero.atStartOfDay(), primerEnero.plusYears(1).atStartOfDay()};
            default:
                throw new IllegalArgumentException("Periodo no valido: usa HOY, MES, ANIO o TODOS");
        }
    }


    @Transactional
    public Pago pagar(PagoRequest request, String correo, String rol) {
        Cita cita = citaRepository.findById(request.getCodigoCita())
                .orElseThrow(() -> new RuntimeException("No existe la cita " + request.getCodigoCita()));


        if (rol.equals("PACIENTE") && !correo.equals(cita.getPaciente().getCorreo())) {
            throw new SecurityException("Esa cita no es tuya");
        }


        if (cita.getEstado() == EstadoCita.CANCELADA || cita.getEstado() == EstadoCita.RECHAZADA) {
            throw new RuntimeException("No se puede pagar una cita " + cita.getEstado());
        }


        if (pagoRepository.existsByCitaCodigoAndEstadoIn(cita.getCodigo(),
                List.of(EstadoPago.PENDIENTE, EstadoPago.COMPLETADO))) {
            throw new RuntimeException("La cita " + cita.getCodigo() + " ya tiene un pago registrado");
        }


        BigDecimal monto = cita.getCosto() != null ? cita.getCosto() : cita.getDoctor().getCosto();
        Pago pago = new Pago(cita, monto, request.getMetodo());


        if (request.getMetodo() == MetodoPago.EFECTIVO) {
            pago.setEstado(EstadoPago.PENDIENTE);
        } else {
            pago.setEstado(EstadoPago.COMPLETADO);
            pago.setNumeroOperacion(generarOperacion());
        }
        return pagoRepository.save(pago);
    }

    @Transactional
    public Pago cambiarEstado(Long idPago, EstadoPago nuevo) {
        Pago pago = pagoRepository.findById(idPago)
                .orElseThrow(() -> new RuntimeException("No existe el pago " + idPago));

        if (pago.getEstado() != EstadoPago.PENDIENTE) {
            throw new RuntimeException("Solo se cambia un pago PENDIENTE (este esta " + pago.getEstado() + ")");
        }
        if (nuevo == EstadoPago.PENDIENTE) {
            throw new RuntimeException("El nuevo estado debe ser COMPLETADO o RECHAZADO");
        }

        pago.setEstado(nuevo);
        if (nuevo == EstadoPago.COMPLETADO) {
            pago.setNumeroOperacion(generarOperacion());
        }
        return pagoRepository.save(pago);
    }

    private String generarOperacion() {
        return "OP-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    }
}