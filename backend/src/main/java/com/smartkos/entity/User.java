package com.smartkos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
@Inheritance(strategy = InheritanceType.JOINED)
@DiscriminatorColumn(name = "role", discriminatorType = DiscriminatorType.STRING, length = 20)
public abstract class User {
    @Id
    @Column(name = "id_user", length = 40)
    private String idUser;

    @Column(nullable = false, length = 120)
    private String nama;

    @Column(name = "no_hp", nullable = false, length = 30)
    private String noHp;

    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @JsonIgnore
    @Column(nullable = false, length = 100)
    private String password;

    protected User() {
    }

    protected User(String idUser, String nama, String noHp, String username, String password) {
        setIDUser(idUser);
        setNama(nama);
        setNoHp(noHp);
        setUsername(username);
        setPassword(password);
    }

    public boolean login(String user, String pass) {
        return username != null && password != null
                && username.equals(user) && password.equals(pass);
    }

    public String getIDUser() {
        return idUser;
    }

    public String getNama() {
        return nama;
    }

    public String getNoHp() {
        return noHp;
    }

    public String getUsername() {
        return username;
    }

    @JsonIgnore
    public String getPassword() {
        return password;
    }

    public String getRole() {
        return this instanceof PemilikKos ? "PEMILIK" : "PENGHUNI";
    }

    public void setIDUser(String idUser) {
        if (idUser == null || idUser.isBlank()) {
            throw new IllegalArgumentException("ID pengguna tidak boleh kosong.");
        }
        this.idUser = idUser;
    }

    public void setNama(String nama) {
        if (nama == null || nama.isBlank()) {
            throw new IllegalArgumentException("Nama tidak boleh kosong.");
        }
        this.nama = nama;
    }

    public void setNoHp(String noHp) {
        if (noHp == null || noHp.isBlank()) {
            throw new IllegalArgumentException("Nomor telepon tidak boleh kosong.");
        }
        this.noHp = noHp;
    }

    public void setUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username tidak boleh kosong.");
        }
        this.username = username;
    }

    public void setPassword(String password) {
        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException("Password tidak boleh kosong.");
        }
        this.password = password;
    }

    public String getInfoProfil() {
        return "ID User: " + idUser + "\nNama: " + nama
                + "\nNo. HP: " + noHp + "\nUsername: " + username;
    }

    public abstract void tampilkanMenu();
}
