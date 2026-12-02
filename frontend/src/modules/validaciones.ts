// validaciones: reglas de contraseña para mostrar todos los requisitos juntos.
export interface Requisito {
    texto: string;
    cumple: boolean;
}

export function requisitosContrasena(contrasena: string): Requisito[] {
    const c = contrasena ?? "";
    return [
        { texto: "Mínimo 8 caracteres", cumple: c.length >= 8 },
        { texto: "Una letra minúscula", cumple: /[a-z]/.test(c) },
        { texto: "Una letra mayúscula", cumple: /[A-Z]/.test(c) },
        { texto: "Un número", cumple: /\d/.test(c) },
        { texto: "Un carácter especial", cumple: /[^\w\s]/.test(c) },
    ];
}
