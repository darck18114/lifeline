package com.utp.Citasmedicas.controller;

import com.utp.Citasmedicas.dto.CambioEstadoRequest;
import com.utp.Citasmedicas.dto.CitaRequest;
import com.utp.Citasmedicas.entity.Cita;
import com.utp.Citasmedicas.service.CitaService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/citas")
public class CitaController {

    private final CitaService citaService;

    public CitaController(CitaService citaService) {
        this.citaService = citaService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Cita>> listar() {
        return ResponseEntity.ok(citaService.listar());
    }

    @GetMapping("/mis-citas")
    @PreAuthorize("hasAnyRole('PACIENTE', 'MEDICO')")
    public ResponseEntity<?> misCitas(Authentication auth) {
        try {
            return ResponseEntity.ok(citaService.misCitas(auth.getName(), rol(auth)));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @GetMapping("/disponibilidad")
    public ResponseEntity<?> disponibilidad(@RequestParam String colegiatura,
                                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        try {
            return ResponseEntity.ok(citaService.disponibilidad(colegiatura, fecha));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PACIENTE')")
    public ResponseEntity<?> registrar(@Valid @RequestBody CitaRequest request, Authentication auth) {
        try {
            Cita cita = citaService.registrar(request, auth.getName(), rol(auth));
            return ResponseEntity.status(HttpStatus.CREATED).body(cita);                  // 201
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));  // 400
        }
    }

    @PutMapping("/{codigo}/estado")
    public ResponseEntity<?> cambiarEstado(@PathVariable String codigo,
                                           @Valid @RequestBody CambioEstadoRequest request,
                                           Authentication auth) {
        try {
            return ResponseEntity.ok(citaService.cambiarEstado(codigo, request, auth.getName(), rol(auth)));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("mensaje", e.getMessage()));   // 403
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));                    // 400
        }
    }

    private String rol(Authentication auth) {
        return auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
    }
}