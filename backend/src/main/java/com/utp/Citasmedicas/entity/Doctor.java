package com.utp.Citasmedicas.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "doctor")
public class Doctor {

    @Id
    @Column(length = 10)
    private String colegiatura;

    @Column(nullable = false, length = 60)
    private String nombres;

    @Column(nullable = false, length = 60)
    private String apellidos;

    @Column(length = 15)
    private String telefono;

    @ManyToOne
    @JoinColumn(name = "id_especialidad")
    private Especialidad especialidad;

    @Column
    private Integer duracionMinutos = 30;

    @Column(precision = 10, scale = 2)
    private BigDecimal costo = new BigDecimal("80.00");

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "id_usuario", unique = true)
    private Usuario usuario;

    public Doctor() {
    }

    public Doctor(String colegiatura, String nombres, String apellidos, String telefono,
                  Especialidad especialidad, Usuario usuario) {
        this.colegiatura = colegiatura;
        this.nombres = nombres;
        this.apellidos = apellidos;
        this.telefono = telefono;
        this.especialidad = especialidad;
        this.usuario = usuario;
    }

    public String getCorreo() {
        return usuario != null ? usuario.getCorreo() : null;
    }

    public String getColegiatura() {
        return colegiatura;
    }

    public void setColegiatura(String colegiatura) {
        this.colegiatura = colegiatura;
    }

    public String getNombres() {
        return nombres;
    }

    public void setNombres(String nombres) {
        this.nombres = nombres;
    }

    public String getApellidos() {
        return apellidos;
    }

    public void setApellidos(String apellidos) {
        this.apellidos = apellidos;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public Especialidad getEspecialidad() {
        return especialidad;
    }

    public void setEspecialidad(Especialidad especialidad) {
        this.especialidad = especialidad;
    }

    public Integer getDuracionMinutos() {
        return duracionMinutos != null ? duracionMinutos : 30;
    }

    public void setDuracionMinutos(Integer duracionMinutos) {
        this.duracionMinutos = duracionMinutos;
    }

    public BigDecimal getCosto() {
        return costo != null ? costo : new BigDecimal("80.00");
    }

    public void setCosto(BigDecimal costo) {
        this.costo = costo;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public boolean isActivo() {
        return usuario == null || usuario.isActivo();
    }
}