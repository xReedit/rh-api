// Self-check del sueldo base por mes.
//
//   npx ts-node src/services/boleta.sueldo.test.ts
//
// La parte con BD corre dentro de una transaccion que se deshace al final:
// crea un colaborador de prueba y no deja nada guardado.
import * as assert from 'assert';
import { PrismaClient } from '@prisma/client';
import { planSueldoBase, guardarSueldoBase } from './boleta.sueldo';

// ---- logica pura ----
assert.deepStrictEqual(planSueldoBase(null, '2026-03-01'), { tipo: 'crear', estado: '0', f_remove: null });
assert.deepStrictEqual(
    planSueldoBase({ idcolaborador_boleta: 7, periodo: '2026-03-01', estado: '0', f_remove: null }, '2026-03-01'),
    { tipo: 'actualizar', id: 7 });
assert.deepStrictEqual(
    planSueldoBase({ idcolaborador_boleta: 7, periodo: '2026-01-01', estado: '0', f_remove: null }, '2026-03-01'),
    { tipo: 'partir', cerrarId: 7, estado: '0', f_remove: null });
// Si la vieja ya tenia final (la quitaron mas adelante), la nueva hereda ese final.
assert.deepStrictEqual(
    planSueldoBase({ idcolaborador_boleta: 7, periodo: '2026-01-01', estado: '1', f_remove: '2026-06-01' }, '2026-03-01'),
    { tipo: 'partir', cerrarId: 7, estado: '1', f_remove: '2026-06-01' });

// ---- contra la BD (se deshace) ----
const prisma = new PrismaClient();
const DESHACER = new Error('deshacer');

async function sueldoEn(tx: any, id: number, periodo: string): Promise<string[]> {
    const filas: any[] = await tx.$queryRawUnsafe('call procedure_get_datos_boleta(?, ?)', id, periodo);
    return filas.filter((f) => Number(f.f6) === 42).map((f) => String(f.f3));
}

(async () => {
    try {
        await prisma.$transaction(async (tx: any) => {
            const sede = await tx.sede.findFirst({ where: { idsede: { gt: 0 } } });
            const c = await tx.colaborador.create({
                data: {
                    idorg: sede.idorg, idsede: sede.idsede, nombres: 'PRUEBA SUELDO', dni: '0', sexo: 'M',
                    correo: '', direccion: '', telefono: '', f_nac: '2000-01-01', f_ingreso: '2026-01-01'
                }
            });
            const base = { idcolaborador: c.idcolaborador, idorg: sede.idorg, hoy: '2026-12-15' };

            await guardarSueldoBase(tx, { ...base, periodo: '2026-01-01', importe: '1000' });
            await guardarSueldoBase(tx, { ...base, periodo: '2026-03-01', importe: '1200' });
            assert.deepStrictEqual(await sueldoEn(tx, c.idcolaborador, '2026-02-01'), ['1,000.00'], 'febrero conserva el viejo');
            assert.deepStrictEqual(await sueldoEn(tx, c.idcolaborador, '2026-03-01'), ['1,200.00'], 'marzo tiene el nuevo');
            assert.deepStrictEqual(await sueldoEn(tx, c.idcolaborador, '2026-07-01'), ['1,200.00'], 'y los meses siguientes, una sola fila');

            // Otro cambio en el mismo mes: se corrige esa fila, no se crea otra.
            const p = await guardarSueldoBase(tx, { ...base, periodo: '2026-03-01', importe: '1300' });
            assert.strictEqual(p.tipo, 'actualizar');
            assert.deepStrictEqual(await sueldoEn(tx, c.idcolaborador, '2026-02-01'), ['1,000.00']);
            assert.deepStrictEqual(await sueldoEn(tx, c.idcolaborador, '2026-03-01'), ['1,300.00']);
            throw DESHACER;
        });
    } catch (e) {
        if (e !== DESHACER) throw e;
    } finally {
        await prisma.$disconnect();
    }
    console.log('boleta.sueldo OK');
})().catch((e) => { console.error(e); process.exit(1); });
