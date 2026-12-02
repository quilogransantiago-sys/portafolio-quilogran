// seed.mjs: crea la base de datos, las tablas, el admin y datos de ejemplo.
// Ejecutar con: node database/seed.mjs
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const conexion = await mysql.createConnection({
    host: "localhost",
    port: 3306,
    user: "root",
    password: "",
});

await conexion.query(
    "CREATE DATABASE IF NOT EXISTS portfolio_r4 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
);
await conexion.query("USE portfolio_r4");

const tablas = [
    `CREATE TABLE IF NOT EXISTS datos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        profesion VARCHAR(150) NOT NULL,
        bio TEXT,
        email VARCHAR(150),
        foto VARCHAR(255),
        linkedin VARCHAR(255),
        github VARCHAR(255)
    )`,
    `CREATE TABLE IF NOT EXISTS habilidades (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        nivel INT DEFAULT 50,
        imagen VARCHAR(255)
    )`,
    `CREATE TABLE IF NOT EXISTS experiencias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        cargo VARCHAR(150) NOT NULL,
        lugar VARCHAR(150),
        fecha VARCHAR(100),
        descripcion TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS proyectos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        descripcion TEXT,
        imagen VARCHAR(255),
        link VARCHAR(255)
    )`,
    `CREATE TABLE IF NOT EXISTS logros (
        id INT AUTO_INCREMENT PRIMARY KEY,
        titulo VARCHAR(150) NOT NULL,
        descripcion TEXT,
        fecha VARCHAR(100)
    )`,
    `CREATE TABLE IF NOT EXISTS cvs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(150) NOT NULL,
        proposito VARCHAR(100) DEFAULT 'General',
        archivo VARCHAR(255) NOT NULL,
        fecha_subida DATETIME DEFAULT CURRENT_TIMESTAMP,
        activo BOOLEAN NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS admin (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(150) NOT NULL UNIQUE,
        contrasena VARCHAR(255) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS enlaces (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        url VARCHAR(255) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS educacion (
        id INT AUTO_INCREMENT PRIMARY KEY,
        institucion VARCHAR(150) NOT NULL,
        titulo VARCHAR(150),
        periodo VARCHAR(100),
        descripcion TEXT,
        link VARCHAR(255)
    )`,
];

for (const tabla of tablas) {
    await conexion.query(tabla);
}

// Crea el admin si no existe.
const hash = await bcrypt.hash("admin123", 10);
await conexion.query(
    "INSERT IGNORE INTO admin (email, contrasena) VALUES (?, ?)",
    ["admin@admin.com", hash]
);

// Helper: inserta datos de ejemplo solo si la tabla está vacía (idempotente).
async function sembrarSiVacia(tabla, columnas, filas) {
    const [existentes] = await conexion.query(`SELECT COUNT(*) AS n FROM ${tabla}`);
    if (existentes[0].n > 0) return;
    const placeholders = columnas.map(() => "?").join(", ");
    for (const fila of filas) {
        await conexion.query(
            `INSERT INTO ${tabla} (${columnas.join(", ")}) VALUES (${placeholders})`,
            fila
        );
    }
}

// Datos de ejemplo (se pueden reemplazar desde el panel admin).
await sembrarSiVacia(
    "datos",
    ["nombre", "profesion", "bio", "email", "foto", "linkedin", "github"],
    [[
        "Santiago Quilogran",
        "Desarrollador Web Full-Stack",
        "Estudiante de programación apasionado por el desarrollo web. Me gusta crear aplicaciones limpias, funcionales y con buena experiencia de usuario.",
        "santiago.quilogran@ejemplo.com",
        "",
        "https://linkedin.com/in/santiago-quilogran",
        "https://github.com/santiago-quilogran",
    ]]
);

await sembrarSiVacia(
    "habilidades",
    ["nombre", "nivel", "imagen"],
    [
        ["React + TypeScript", 90, ""],
        ["Node.js + Express", 85, ""],
        ["MySQL / Bases de datos", 80, ""],
        ["HTML + CSS", 95, ""],
        ["Tailwind CSS", 75, ""],
        ["Git + GitHub", 70, ""],
    ]
);

await sembrarSiVacia(
    "experiencias",
    ["cargo", "lugar", "fecha", "descripcion"],
    [
        ["Desarrollo de proyectos académicos", "Escuela Técnica (7mo 2da)", "2024 – Actualidad", "Desarrollo de aplicaciones web como parte de la formación técnica en programación."],
        ["Proyectos personales", "Independiente", "2023 – 2024", "Creación de sitios y sistemas de usuarios con React, Node.js y MySQL."],
    ]
);

await sembrarSiVacia(
    "proyectos",
    ["nombre", "descripcion", "imagen", "link"],
    [
        ["Sistema de Usuarios", "CRUD completo con roles, JWT y MySQL.", "", "https://github.com/santiago-quilogran"],
        ["Login Social", "Ingreso con Google, GitHub y Discord usando Auth0.", "", "https://github.com/santiago-quilogran"],
        ["Portfolio Personal", "Este mismo sitio, con panel de administración.", "", "https://github.com/santiago-quilogran"],
    ]
);

await sembrarSiVacia(
    "logros",
    ["titulo", "descripcion", "fecha"],
    [
        ["React + TypeScript", "Curso completado.", "2024"],
        ["Proyecto integrador", "Aprobado con buena calificación.", "2025"],
    ]
);

await sembrarSiVacia(
    "enlaces",
    ["nombre", "url"],
    [
        ["GitHub", "https://github.com/santiago-quilogran"],
        ["LinkedIn", "https://linkedin.com/in/santiago-quilogran"],
    ]
);

await sembrarSiVacia(
    "educacion",
    ["institucion", "titulo", "periodo", "descripcion", "link"],
    [
        ["Escuela de Educación Técnica N°1", "Técnico en Programación", "2022 – 2025", "Formación en desarrollo web, bases de datos y sistemas.", ""],
        ["Curso de Desarrollo Web Full-Stack", "React + Node.js", "2024", "Curso de especialización en desarrollo web moderno.", ""],
    ]
);

console.log("Base de datos 'portfolio_r4' lista con datos de ejemplo.");
console.log("Admin: admin@admin.com / admin123");
console.log("El CV se sube desde el panel (pestaña CV).");

await conexion.end();
