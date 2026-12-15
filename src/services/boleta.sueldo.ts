// Sueldo base de la boleta (variable 42) por mes.
//
// La fila es PERMANENTE: vale desde su `periodo` hacia adelante y la leen todos
// los meses siguientes (procedure_get_datos_boleta). Si el sueldo del contrato
// cambia, pisar su importe cambiaria tambien las boletas de meses pasados.
// Por eso el cambio se guarda "desde este mes": la fila vieja se corta aqui
// (estado '1' + f_remove = este mes, asi solo la ven los meses anteriores) y
// nace una nueva desde este mes, que hereda el final que tenia la vieja.

export const ID_SUELDO_BASE = 42;

export interface Vigente {
    idcolaborador_boleta: number;
    periodo: string | null;
    estado: string;
    f_remove: string | null;
}

export type Plan =
    | { tipo: 'crear'; estado: string; f_remove: string | null }
    | { tipo: 'actualizar'; id: number }
    | { tipo: 'partir'; cerrarId: number; estado: string; f_remove: string | null };

const dia = (v: string | null | undefined) => String(v ?? '').slice(0, 10);

/** Que hacer para que el mes `periodo` (AAAA-MM-01) tenga el sueldo nuevo sin tocar los meses anteriores. */
export function planSueldoBase(vigente: Vigente | null, periodo: string): Plan {
    if (!vigente) return { tipo: 'crear', estado: '0', f_remove: null };
    // Empezo este mismo mes: ningun mes anterior la lee.
    if (dia(vigente.periodo) === dia(periodo)) return { tipo: 'actualizar', id: vigente.idcolaborador_boleta };
    const seguiaCortada = vigente.estado === '1';
    return {
        tipo: 'partir',
        cerrarId: vigente.idcolaborador_boleta,
        estado: seguiaCortada ? '1' : '0',
        f_remove: seguiaCortada ? vigente.f_remove : null
    };
}

/** La fila de sueldo base que hoy ve ese mes (la misma regla que procedure_get_datos_boleta). */
export async function vigenteDe(db: any, idcolaborador: number, periodo: string): Promise<Vigente | null> {
    const filas: any[] = await db.$queryRawUnsafe(
        `SELECT idcolaborador_boleta, periodo, estado, f_remove
           FROM colaborador_boleta
          WHERE idcolaborador = ? AND idvariables = ? AND permanente = '1'
            AND cast(periodo as date) <= cast(? as date)
            AND (estado <> '1' OR cast(? as date) < cast(f_remove as date))
          ORDER BY cast(periodo as date) DESC, idcolaborador_boleta DESC
          LIMIT 1`,
        idcolaborador, ID_SUELDO_BASE, periodo, periodo);
    return filas.length ? { ...filas[0], idcolaborador_boleta: Number(filas[0].idcolaborador_boleta) } : null;
}

/** Guarda el sueldo `importe` desde `periodo`. `db` es un cliente de transaccion. */
export async function guardarSueldoBase(db: any, d: { idcolaborador: number; idorg: number; periodo: string; importe: string; hoy: string }) {
    const plan = planSueldoBase(await vigenteDe(db, d.idcolaborador, d.periodo), d.periodo);
    if (plan.tipo === 'actualizar') {
        await db.colaborador_boleta.update({ where: { idcolaborador_boleta: plan.id }, data: { importe: d.importe } });
        return plan;
    }
    if (plan.tipo === 'partir') {
        await db.colaborador_boleta.update({ where: { idcolaborador_boleta: plan.cerrarId }, data: { estado: '1', f_remove: dia(d.periodo) } });
    }
    await db.colaborador_boleta.create({
        data: {
            idcolaborador: d.idcolaborador, idorg: d.idorg, idvariables: ID_SUELDO_BASE,
            f_add: d.hoy, periodo: d.periodo, importe: d.importe, permanente: '1',
            estado: plan.estado, f_remove: plan.f_remove
        }
    });
    return plan;
}
