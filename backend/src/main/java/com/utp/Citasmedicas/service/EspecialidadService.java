package com.utp.Citasmedicas.service;

import com.utp.Citasmedicas.dto.EspecialidadRequest;
import com.utp.Citasmedicas.entity.Especialidad;
import com.utp.Citasmedicas.repository.DoctorRepository;
import com.utp.Citasmedicas.repository.EspecialidadRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EspecialidadService {

    private final EspecialidadRepository especialidadRepository;
    private final DoctorRepository doctorRepository;

    public EspecialidadService(EspecialidadRepository especialidadRepository,
                               DoctorRepository doctorRepository) {
        this.especialidadRepository = especialidadRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Especialidad> listar() {
        return especialidadRepository.findAll();
    }

    public List<Especialidad> listarActivas() {
        return especialidadRepository.findByActivoTrue();
    }

    public Especialidad buscar(Long id) {
        return especialidadRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe la especialidad " + id));
    }

    @Transactional
    public Especialidad registrar(EspecialidadRequest request) {
        String nombre = request.getNombre().trim();

        if (especialidadRepository.existsByNombreIgnoreCase(nombre)) {
            throw new RuntimeException("Ya existe la especialidad " + nombre);
        }

        return especialidadRepository.save(new Especialidad(nombre, request.getDescripcion()));
    }

    @Transactional
    public Especialidad actualizar(Long id, EspecialidadRequest request) {
        Especialidad especialidad = buscar(id);
        String nombre = request.getNombre().trim();

        if (especialidadRepository.existsByNombreIgnoreCaseAndIdEspecialidadNot(nombre, id)) {
            throw new RuntimeException("Ya existe otra especialidad llamada " + nombre);
        }

        especialidad.setNombre(nombre);
        especialidad.setDescripcion(request.getDescripcion());
        return especialidadRepository.save(especialidad);
    }

    @Transactional
    public void eliminar(Long id) {
        Especialidad especialidad = buscar(id);
        int medicos = doctorRepository.findByEspecialidadIdEspecialidad(id).size();
        if (medicos > 0) {
            throw new IllegalStateException("No se puede eliminar: la especialidad " + especialidad.getNombre()
                    + " tiene " + medicos + " medico(s) asociados. Desactivala en vez de eliminarla para conservar el historial.");
        }
        especialidadRepository.delete(especialidad);
    }

    @Transactional
    public Especialidad cambiarEstado(Long id, boolean activo) {
        Especialidad especialidad = buscar(id);
        especialidad.setActivo(activo);
        return especialidadRepository.save(especialidad);
    }
}