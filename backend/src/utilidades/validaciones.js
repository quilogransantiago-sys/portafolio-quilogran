// validaciones: reglas de validación reutilizables.
// La contraseña debe cumplir todos los requisitos (se muestran todos juntos al usuario).

// Devuelve la lista de requisitos con su estado (para mostrar todos de una vez).
export function requisitosContrasena(contrasena) {
    const c = String(contrasena ?? "");
    return [
        { texto: "Mínimo 8 caracteres", cumple: c.length >= 8 },
        { texto: "Una letra minúscula", cumple: /[a-z]/.test(c) },
        { texto: "Una letra mayúscula", cumple: /[A-Z]/.test(c) },
        { texto: "Un número", cumple: /\d/.test(c) },
        { texto: "Un carácter especial", cumple: /[^\w\s]/.test(c) },
    ];
}

// True solo si la contraseña cumple todos los requisitos.
export function contrasenaValida(contrasena) {
    return requisitosContrasena(contrasena).every((r) => r.cumple);
}
