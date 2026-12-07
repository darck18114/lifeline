package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.ItemReporte;
import com.utp.Citasmedicas.entity.Cita;
import com.utp.Citasmedicas.entity.EstadoPago;
import com.utp.Citasmedicas.entity.Pago;
import com.utp.Citasmedicas.repository.CitaRepository;
import com.utp.Citasmedicas.repository.PagoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ReporteService {

    private final CitaRepository citaRepository;
    private final PagoRepository pagoRepository;

    public ReporteService(CitaRepository citaRepository, PagoRepository pagoRepository) {
        this.citaRepository = citaRepository;
        this.pagoRepository = pagoRepository;
    }

    public Map<String, Object> generar(String periodo) {
        LocalDate[] rango = Periodos.rango(periodo);   // null = todo
        List<Cita> citas = citaRepository.findAll().stream()
                .filter(c -> rango == null || (!c.getFecha().isBefore(rango[0]) && c.getFecha().isBefore(rango[1])))
                .toList();
        List<Pago> pagos = rango == null ? pagoRepository.findAll()
                : pagoRepository.findByFechaPagoGreaterThanEqualAndFechaPagoLessThanOrderByFechaPagoDesc(
                rango[0].atStartOfDay(), rango[1].atStartOfDay());

        Map<String, Object> r = new LinkedHashMap<>();
        r.put("periodo", periodo == null || periodo.isBlank() ? "TODOS" : periodo.toUpperCase());
        r.put("totalCitas", citas.size());
        r.put("porEstado", agrupar(citas, c -> c.getEstado().name(), false));
        r.put("porEspecialidad", agrupar(citas, c -> c.getDoctor().getEspecialidad() != null
                ? c.getDoctor().getEspecialidad().getNombre() : "Sin especialidad", true));
        r.put("porMedico", agrupar(citas, c -> "Dr. " + c.getDoctor().getNombres() + " " + c.getDoctor().getApellidos(), true));

        Map<String, List<Pago>> porMetodo = pagos.stream()
                .filter(p -> p.getEstado() == EstadoPago.COMPLETADO)
                .collect(Collectors.groupingBy(p -> p.getMetodo().name(), TreeMap::new, Collectors.toList()));
        List<ItemReporte> metodos = new ArrayList<>();
        porMetodo.forEach((k, v) -> metodos.add(new ItemReporte(k, v.size(), suma(v))));
        r.put("porMetodo", metodos);

        r.put("cobrado", suma(pagos.stream().filter(p -> p.getEstado() == EstadoPago.COMPLETADO).toList()));
        r.put("porCobrar", suma(pagos.stream().filter(p -> p.getEstado() == EstadoPago.PENDIENTE).toList()));
        return r;
    }

    private List<ItemReporte> agrupar(List<Cita> citas, Function<Cita, String> clave, boolean conMonto) {
        Map<String, List<Cita>> g = citas.stream()
                .collect(Collectors.groupingBy(clave, TreeMap::new, Collectors.toList()));
        List<ItemReporte> out = new ArrayList<>();
        g.forEach((k, v) -> out.add(new ItemReporte(k, v.size(), conMonto
                ? v.stream().filter(c -> c.getEstado().name().equals("COMPLETADA"))
                .map(c -> c.getCosto() != null ? c.getCosto() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                : BigDecimal.ZERO)));
        out.sort((a, b) -> Long.compare(b.cantidad(), a.cantidad()));
        return out;
    }

    private BigDecimal suma(List<Pago> pagos) {
        return pagos.stream().map(Pago::getMonto).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}